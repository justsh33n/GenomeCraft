// API Key generation and management service for Pro users

import crypto from 'crypto'
import { DatabaseManager } from '../database/models'

export interface ApiKeyCreate {
  name: string
  scopes: string[]
  expiresIn?: number // days, optional
}

export interface ApiKeyInfo {
  id: number
  prefix: string
  name: string
  scopes: string[]
  usage_count: number
  monthly_usage: number
  usage_limit: number
  last_used?: Date
  expires_at?: Date
  created_at: Date
  is_active: boolean
}

export class ApiKeyService {
  private static readonly API_KEY_PREFIX = 'geno_'
  private static readonly KEY_LENGTH = 32

  // Generate a secure API key
  static generateApiKey(): { key: string; hash: string; prefix: string } {
    const randomBytes = crypto.randomBytes(this.KEY_LENGTH)
    const key = this.API_KEY_PREFIX + randomBytes.toString('hex')
    const hash = crypto.createHash('sha256').update(key).digest('hex')
    const prefix = key.substring(0, 12) + '...'
    
    return { key, hash, prefix }
  }

  // Hash an API key for validation
  static hashApiKey(key: string): string {
    return crypto.createHash('sha256').update(key).digest('hex')
  }

  // Create a new API key for a user
  static async createApiKey(
    userId: number,
    keyData: ApiKeyCreate
  ): Promise<{ apiKey: string; keyInfo: ApiKeyInfo }> {
    const { key, hash, prefix } = this.generateApiKey()
    
    // Calculate expiration date if specified
    let expiresAt: Date | undefined
    if (keyData.expiresIn && keyData.expiresIn > 0) {
      expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + keyData.expiresIn)
    }

    // Create the API key in the database
    const dbKey = await DatabaseManager.createApiKey(
      userId,
      hash,
      prefix,
      keyData.name,
      keyData.scopes,
      10000 // Default monthly limit for Pro users
    )

    // Update with expiration if provided
    if (expiresAt) {
      await DatabaseManager.query(
        'UPDATE api_keys SET expires_at = $1 WHERE id = $2',
        [expiresAt, dbKey.id]
      )
      dbKey.expires_at = expiresAt
    }

    const keyInfo: ApiKeyInfo = {
      id: dbKey.id,
      prefix,
      name: dbKey.name || '',
      scopes: dbKey.scopes,
      usage_count: dbKey.usage_count,
      monthly_usage: dbKey.monthly_usage,
      usage_limit: dbKey.usage_limit,
      last_used: dbKey.last_used,
      expires_at: dbKey.expires_at,
      created_at: dbKey.created_at,
      is_active: dbKey.is_active
    }

    return { apiKey: key, keyInfo }
  }

  // Get all API keys for a user (without revealing the actual keys)
  static async getUserApiKeys(userId: number): Promise<ApiKeyInfo[]> {
    const keys = await DatabaseManager.getUserApiKeys(userId)
    
    return keys.map(key => ({
      id: key.id,
      prefix: key.key_prefix,
      name: key.name || '',
      scopes: key.scopes,
      usage_count: key.usage_count,
      monthly_usage: key.monthly_usage,
      usage_limit: key.usage_limit,
      last_used: key.last_used,
      expires_at: key.expires_at,
      created_at: key.created_at,
      is_active: key.is_active
    }))
  }

  // Validate an API key and return user info
  static async validateApiKey(apiKey: string): Promise<{
    valid: boolean
    userId?: number
    scopes?: string[]
    rateLimited?: boolean
  }> {
    try {
      const hash = this.hashApiKey(apiKey)
      const keyData = await DatabaseManager.validateApiKey(hash)
      
      if (!keyData) {
        return { valid: false }
      }

      // Check if key is expired
      if (keyData.expires_at && new Date() > keyData.expires_at) {
        return { valid: false }
      }

      // Check monthly usage limit
      const monthlyUsage = await DatabaseManager.getMonthlyUsage(keyData.user_id, 'api_call')
      if (monthlyUsage >= keyData.usage_limit) {
        return { valid: false, rateLimited: true }
      }

      // Record the API call
      await DatabaseManager.recordUsage(keyData.user_id, 'api_call', 1, {
        api_key_id: keyData.id,
        timestamp: new Date()
      })

      return {
        valid: true,
        userId: keyData.user_id,
        scopes: keyData.scopes
      }
    } catch (error) {
      console.error('Error validating API key:', error)
      return { valid: false }
    }
  }

  // Revoke an API key
  static async revokeApiKey(userId: number, keyId: number): Promise<boolean> {
    return await DatabaseManager.revokeApiKey(userId, keyId)
  }

  // Get API key usage statistics
  static async getApiKeyUsage(userId: number, keyId?: number): Promise<{
    dailyUsage: number
    monthlyUsage: number
    totalUsage: number
    limit: number
    remainingCalls: number
  }> {
    const dailyUsage = await DatabaseManager.getDailyUsage(userId, 'api_call')
    const monthlyUsage = await DatabaseManager.getMonthlyUsage(userId, 'api_call')
    
    // Get total usage for specific key if provided
    let totalUsage = 0
    let limit = 10000 // Default Pro limit
    
    if (keyId) {
      const keys = await DatabaseManager.getUserApiKeys(userId)
      const key = keys.find(k => k.id === keyId)
      if (key) {
        totalUsage = key.usage_count
        limit = key.usage_limit
      }
    }

    const remainingCalls = Math.max(0, limit - monthlyUsage)

    return {
      dailyUsage,
      monthlyUsage,
      totalUsage,
      limit,
      remainingCalls
    }
  }

  // Available API scopes for Pro users
  static getAvailableScopes(): Array<{
    scope: string
    description: string
    category: string
  }> {
    return [
      {
        scope: 'simulations:read',
        description: 'Read access to life simulations',
        category: 'Simulations'
      },
      {
        scope: 'simulations:write',
        description: 'Create and modify life simulations',
        category: 'Simulations'
      },
      {
        scope: 'simulations:delete',
        description: 'Delete life simulations',
        category: 'Simulations'
      },
      {
        scope: 'traits:read',
        description: 'Read access to DNA traits and templates',
        category: 'Traits'
      },
      {
        scope: 'traits:write',
        description: 'Create custom traits and templates',
        category: 'Traits'
      },
      {
        scope: 'analytics:read',
        description: 'Access analytics and usage data',
        category: 'Analytics'
      },
      {
        scope: 'bulk:generate',
        description: 'Generate multiple simulations at once',
        category: 'Bulk Operations'
      },
      {
        scope: 'export:advanced',
        description: 'Export data in CSV, XML, and custom formats',
        category: 'Export'
      },
      {
        scope: 'webhooks:manage',
        description: 'Create and manage webhooks',
        category: 'Webhooks'
      }
    ]
  }

  // Generate API documentation URL
  static getApiDocsUrl(): string {
    return '/api/docs' // This would point to your API documentation
  }

  // Get SDK download links
  static getSdkInfo(): Array<{
    language: string
    name: string
    description: string
    downloadUrl: string
    docsUrl: string
  }> {
    return [
      {
        language: 'javascript',
        name: 'Genomecraft JS SDK',
        description: 'Official JavaScript/Node.js SDK for Genomecraft API',
        downloadUrl: '/downloads/genomecraft-js-sdk.zip',
        docsUrl: '/docs/sdk/javascript'
      },
      {
        language: 'python',
        name: 'Genomecraft Python SDK',
        description: 'Official Python SDK for Genomecraft API',
        downloadUrl: '/downloads/genomecraft-python-sdk.zip',
        docsUrl: '/docs/sdk/python'
      },
      {
        language: 'curl',
        name: 'REST API',
        description: 'Direct REST API access with cURL examples',
        downloadUrl: '/api/docs/openapi.json',
        docsUrl: '/docs/api/rest'
      }
    ]
  }
}

export default ApiKeyService
