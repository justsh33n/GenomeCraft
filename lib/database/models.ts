// Database models and connection for Genomecraft Premium System

import { Pool } from 'pg'

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/genomecraft',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
})

// Types
export interface User {
  id: number
  email: string
  username?: string
  created_at: Date
  updated_at: Date
  last_login?: Date
  is_active: boolean
}

export interface SubscriptionPlan {
  id: number
  plan_id: string
  name: string
  price_monthly: number
  stripe_price_id?: string
  features: PremiumLimits
  is_active: boolean
  created_at: Date
}

export interface UserSubscription {
  id: number
  user_id: number
  plan_id: string
  stripe_subscription_id?: string
  stripe_customer_id?: string
  status: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing'
  current_period_start?: Date
  current_period_end?: Date
  trial_start?: Date
  trial_end?: Date
  canceled_at?: Date
  created_at: Date
  updated_at: Date
}

export interface ApiKey {
  id: number
  user_id: number
  key_hash: string
  key_prefix: string
  name?: string
  scopes: string[]
  usage_count: number
  monthly_usage: number
  usage_limit: number
  last_used?: Date
  expires_at?: Date
  is_active: boolean
  created_at: Date
  updated_at: Date
}

export interface PremiumLimits {
  dailySimulations: number
  templates: number
  traits: number
  saveSlots: number
  exportFormats: string[]
  premiumTraits: boolean
  customNames: boolean
  analytics: boolean
  prioritySupport: boolean
  apiAccess: boolean
  aiQuestions?: boolean
  characterEdit?: boolean
  bulkGeneration?: boolean
  customTraits?: boolean
  scientificMode?: boolean
  whiteLabel?: boolean
  betaAccess?: boolean
  apiCallLimit?: number
}

export interface SavedSimulation {
  id: number
  user_id: number
  name: string
  simulation_data: any
  character_data?: any
  tags: string[]
  is_favorite: boolean
  created_at: Date
  updated_at: Date
}

export interface CustomTrait {
  id: number
  user_id: number
  trait_id: string
  name: string
  description?: string
  category: 'genetic' | 'environment' | 'psychological'
  trait_data: any
  is_public: boolean
  usage_count: number
  created_at: Date
  updated_at: Date
}

// Database operations
export class DatabaseManager {
  static async query(text: string, params: any[] = []): Promise<any> {
    try {
      const result = await pool.query(text, params)
      return result
    } catch (error) {
      console.error('Database query error:', error)
      throw error
    }
  }

  // User operations
  static async createUser(email: string, username?: string): Promise<User> {
    const query = `
      INSERT INTO users (email, username) 
      VALUES ($1, $2) 
      RETURNING *
    `
    const result = await this.query(query, [email, username])
    return result.rows[0]
  }

  static async getUserById(id: number): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1 AND is_active = true'
    const result = await this.query(query, [id])
    return result.rows[0] || null
  }

  static async getUserByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1 AND is_active = true'
    const result = await this.query(query, [email])
    return result.rows[0] || null
  }

  // Subscription operations
  static async getUserSubscription(userId: number): Promise<UserSubscription | null> {
    const query = `
      SELECT * FROM user_subscriptions 
      WHERE user_id = $1 AND status = 'active' 
      ORDER BY created_at DESC 
      LIMIT 1
    `
    const result = await this.query(query, [userId])
    return result.rows[0] || null
  }

  static async createOrUpdateSubscription(
    userId: number,
    planId: string,
    subscriptionData: Partial<UserSubscription>
  ): Promise<UserSubscription> {
    // First, mark any existing active subscriptions as canceled
    await this.query(
      'UPDATE user_subscriptions SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND status = $3',
      ['canceled', userId, 'active']
    )

    // Create new subscription
    const query = `
      INSERT INTO user_subscriptions 
      (user_id, plan_id, stripe_subscription_id, stripe_customer_id, status, 
       current_period_start, current_period_end, trial_start, trial_end)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `
    const result = await this.query(query, [
      userId,
      planId,
      subscriptionData.stripe_subscription_id,
      subscriptionData.stripe_customer_id,
      subscriptionData.status || 'active',
      subscriptionData.current_period_start,
      subscriptionData.current_period_end,
      subscriptionData.trial_start,
      subscriptionData.trial_end
    ])
    return result.rows[0]
  }

  static async getSubscriptionPlan(planId: string): Promise<SubscriptionPlan | null> {
    const query = 'SELECT * FROM subscription_plans WHERE plan_id = $1 AND is_active = true'
    const result = await this.query(query, [planId])
    return result.rows[0] || null
  }

  static async getAllSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    const query = 'SELECT * FROM subscription_plans WHERE is_active = true ORDER BY price_monthly'
    const result = await this.query(query)
    return result.rows
  }

  // API Key operations
  static async createApiKey(
    userId: number,
    keyHash: string,
    keyPrefix: string,
    name?: string,
    scopes: string[] = [],
    usageLimit: number = 10000
  ): Promise<ApiKey> {
    const query = `
      INSERT INTO api_keys (user_id, key_hash, key_prefix, name, scopes, usage_limit)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `
    const result = await this.query(query, [userId, keyHash, keyPrefix, name, JSON.stringify(scopes), usageLimit])
    return result.rows[0]
  }

  static async getUserApiKeys(userId: number): Promise<ApiKey[]> {
    const query = 'SELECT * FROM api_keys WHERE user_id = $1 AND is_active = true ORDER BY created_at DESC'
    const result = await this.query(query, [userId])
    return result.rows
  }

  static async validateApiKey(keyHash: string): Promise<ApiKey | null> {
    const query = `
      UPDATE api_keys 
      SET usage_count = usage_count + 1, last_used = CURRENT_TIMESTAMP 
      WHERE key_hash = $1 AND is_active = true 
      RETURNING *
    `
    const result = await this.query(query, [keyHash])
    return result.rows[0] || null
  }

  static async revokeApiKey(userId: number, keyId: number): Promise<boolean> {
    const query = 'UPDATE api_keys SET is_active = false WHERE id = $1 AND user_id = $2'
    const result = await this.query(query, [keyId, userId])
    return result.rowCount > 0
  }

  // Usage tracking
  static async recordUsage(
    userId: number,
    feature: string,
    count: number = 1,
    metadata?: any
  ): Promise<void> {
    const query = `
      INSERT INTO usage_tracking (user_id, feature, usage_date, count, metadata)
      VALUES ($1, $2, CURRENT_DATE, $3, $4)
      ON CONFLICT (user_id, feature, usage_date) 
      DO UPDATE SET count = usage_tracking.count + $3, metadata = $4
    `
    await this.query(query, [userId, feature, count, metadata ? JSON.stringify(metadata) : null])
  }

  static async getDailyUsage(userId: number, feature: string): Promise<number> {
    const query = `
      SELECT COALESCE(SUM(count), 0) as total 
      FROM usage_tracking 
      WHERE user_id = $1 AND feature = $2 AND usage_date = CURRENT_DATE
    `
    const result = await this.query(query, [userId, feature])
    return parseInt(result.rows[0]?.total || '0')
  }

  static async getMonthlyUsage(userId: number, feature: string): Promise<number> {
    const query = `
      SELECT COALESCE(SUM(count), 0) as total 
      FROM usage_tracking 
      WHERE user_id = $1 AND feature = $2 
      AND usage_date >= DATE_TRUNC('month', CURRENT_DATE)
    `
    const result = await this.query(query, [userId, feature])
    return parseInt(result.rows[0]?.total || '0')
  }

  // Saved simulations
  static async saveSimulation(
    userId: number,
    name: string,
    simulationData: any,
    characterData?: any,
    tags: string[] = []
  ): Promise<SavedSimulation> {
    const query = `
      INSERT INTO saved_simulations (user_id, name, simulation_data, character_data, tags)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `
    const result = await this.query(query, [
      userId,
      name,
      JSON.stringify(simulationData),
      characterData ? JSON.stringify(characterData) : null,
      tags
    ])
    return result.rows[0]
  }

  static async getUserSimulations(userId: number, limit: number = 50): Promise<SavedSimulation[]> {
    const query = `
      SELECT * FROM saved_simulations 
      WHERE user_id = $1 
      ORDER BY updated_at DESC 
      LIMIT $2
    `
    const result = await this.query(query, [userId, limit])
    return result.rows
  }

  static async deleteSimulation(userId: number, simulationId: number): Promise<boolean> {
    const query = 'DELETE FROM saved_simulations WHERE id = $1 AND user_id = $2'
    const result = await this.query(query, [simulationId, userId])
    return result.rowCount > 0
  }

  // Custom traits
  static async createCustomTrait(
    userId: number,
    traitId: string,
    name: string,
    description: string,
    category: string,
    traitData: any,
    isPublic: boolean = false
  ): Promise<CustomTrait> {
    const query = `
      INSERT INTO custom_traits (user_id, trait_id, name, description, category, trait_data, is_public)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `
    const result = await this.query(query, [
      userId,
      traitId,
      name,
      description,
      category,
      JSON.stringify(traitData),
      isPublic
    ])
    return result.rows[0]
  }

  static async getUserCustomTraits(userId: number): Promise<CustomTrait[]> {
    const query = `
      SELECT * FROM custom_traits 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `
    const result = await this.query(query, [userId])
    return result.rows
  }

  static async getPublicCustomTraits(limit: number = 100): Promise<CustomTrait[]> {
    const query = `
      SELECT ct.*, u.username 
      FROM custom_traits ct
      JOIN users u ON ct.user_id = u.id
      WHERE ct.is_public = true 
      ORDER BY ct.usage_count DESC, ct.created_at DESC
      LIMIT $1
    `
    const result = await this.query(query, [limit])
    return result.rows
  }

  // Database initialization
  static async initializeDatabase(): Promise<void> {
    try {
      // This would typically be done via migrations
      // For now, we assume the schema has been applied
      console.log('Database connection established')
    } catch (error) {
      console.error('Failed to initialize database:', error)
      throw error
    }
  }

  // Close pool (for graceful shutdown)
  static async close(): Promise<void> {
    await pool.end()
  }
}

export default DatabaseManager
