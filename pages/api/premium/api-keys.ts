// API endpoint for API key management (Pro users only)

import { NextApiRequest, NextApiResponse } from 'next'
import { DatabasePremiumManager } from '../../../lib/database-premium-manager'
import { ApiKeyService } from '../../../lib/services/api-key-service'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const premiumManager = DatabasePremiumManager.getInstance()

  // For this demo, we'll use a simple user ID from headers or session
  // In production, this would come from your authentication system
  const userId = parseInt(req.headers['user-id'] as string) || 1

  // Initialize premium manager with user
  await premiumManager.initialize(userId)

  // Check if user has API access (Pro only)
  if (!premiumManager.canUseApiAccess()) {
    return res.status(403).json({ 
      error: 'API access is only available to Pro subscribers',
      upgrade_required: true,
      current_plan: premiumManager.getCurrentPlan()
    })
  }

  switch (req.method) {
    case 'GET':
      return handleGetApiKeys(req, res, premiumManager)
    case 'POST':
      return handleCreateApiKey(req, res, premiumManager)
    case 'DELETE':
      return handleRevokeApiKey(req, res, premiumManager)
    default:
      res.setHeader('Allow', ['GET', 'POST', 'DELETE'])
      return res.status(405).json({ error: 'Method not allowed' })
  }
}

async function handleGetApiKeys(
  req: NextApiRequest,
  res: NextApiResponse,
  premiumManager: DatabasePremiumManager
) {
  try {
    const apiKeys = await premiumManager.getUserApiKeys()
    const usage = await premiumManager.getApiKeyUsage()
    const availableScopes = ApiKeyService.getAvailableScopes()

    return res.status(200).json({
      apiKeys,
      usage,
      availableScopes,
      sdkInfo: ApiKeyService.getSdkInfo(),
      docsUrl: ApiKeyService.getApiDocsUrl()
    })
  } catch (error) {
    console.error('Error getting API keys:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

async function handleCreateApiKey(
  req: NextApiRequest,
  res: NextApiResponse,
  premiumManager: DatabasePremiumManager
) {
  try {
    const { name, scopes, expiresIn } = req.body

    if (!name || !scopes || !Array.isArray(scopes)) {
      return res.status(400).json({ error: 'Name and scopes are required' })
    }

    // Validate scopes
    const availableScopes = ApiKeyService.getAvailableScopes().map(s => s.scope)
    const invalidScopes = scopes.filter(scope => !availableScopes.includes(scope))
    
    if (invalidScopes.length > 0) {
      return res.status(400).json({ 
        error: 'Invalid scopes', 
        invalidScopes,
        availableScopes
      })
    }

    const result = await premiumManager.createApiKey(name, scopes, expiresIn)

    if (!result.success) {
      return res.status(400).json({ error: result.error })
    }

    return res.status(201).json({
      success: true,
      apiKey: result.apiKey, // Only returned once!
      keyInfo: result.keyInfo,
      message: 'API key created successfully. Save this key securely as it won\'t be shown again.'
    })
  } catch (error) {
    console.error('Error creating API key:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

async function handleRevokeApiKey(
  req: NextApiRequest,
  res: NextApiResponse,
  premiumManager: DatabasePremiumManager
) {
  try {
    const { keyId } = req.body

    if (!keyId) {
      return res.status(400).json({ error: 'Key ID is required' })
    }

    const success = await premiumManager.revokeApiKey(keyId)

    if (!success) {
      return res.status(404).json({ error: 'API key not found or already revoked' })
    }

    return res.status(200).json({
      success: true,
      message: 'API key revoked successfully'
    })
  } catch (error) {
    console.error('Error revoking API key:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
