// API endpoint for subscription management

import { NextApiRequest, NextApiResponse } from 'next'
import { DatabasePremiumManager } from '../../../lib/database-premium-manager'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const premiumManager = DatabasePremiumManager.getInstance()

  // For this demo, we'll use a simple user ID from headers or session
  // In production, this would come from your authentication system
  const userId = parseInt(req.headers['user-id'] as string) || 1

  // Initialize premium manager with user
  await premiumManager.initialize(userId)

  switch (req.method) {
    case 'GET':
      return handleGetSubscription(req, res, premiumManager)
    case 'POST':
      return handleUpdateSubscription(req, res, premiumManager)
    case 'DELETE':
      return handleCancelSubscription(req, res, premiumManager)
    default:
      res.setHeader('Allow', ['GET', 'POST', 'DELETE'])
      return res.status(405).json({ error: 'Method not allowed' })
  }
}

async function handleGetSubscription(
  req: NextApiRequest,
  res: NextApiResponse,
  premiumManager: DatabasePremiumManager
) {
  try {
    const user = premiumManager.getCurrentUser()
    if (!user) {
      return res.status(401).json({ error: 'User not authenticated' })
    }

    const usageStats = await premiumManager.getUsageStats()
    
    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username
      },
      subscription: user.subscription,
      plan: premiumManager.getCurrentPlan(),
      limits: premiumManager.getPlanLimits(),
      usage: usageStats.usage,
      remaining: usageStats.remaining,
      isPremium: premiumManager.isPremium(),
      isPro: premiumManager.isPro()
    })
  } catch (error) {
    console.error('Error getting subscription:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

async function handleUpdateSubscription(
  req: NextApiRequest,
  res: NextApiResponse,
  premiumManager: DatabasePremiumManager
) {
  try {
    const { planId, stripeSubscriptionId, stripeCustomerId } = req.body

    if (!planId) {
      return res.status(400).json({ error: 'Plan ID is required' })
    }

    const subscription = await premiumManager.updateSubscription(
      planId,
      stripeSubscriptionId,
      stripeCustomerId
    )

    if (!subscription) {
      return res.status(400).json({ error: 'Failed to update subscription' })
    }

    // If upgrading to Pro, automatically create first API key
    if (planId === 'pro') {
      await premiumManager.createApiKey(
        'Default Pro API Key',
        ['simulations:read', 'simulations:write', 'traits:read', 'analytics:read'],
        365 // expires in 1 year
      )
    }

    return res.status(200).json({
      success: true,
      subscription,
      plan: premiumManager.getCurrentPlan(),
      limits: premiumManager.getPlanLimits(),
      message: `Successfully upgraded to ${planId} plan!`
    })
  } catch (error) {
    console.error('Error updating subscription:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

async function handleCancelSubscription(
  req: NextApiRequest,
  res: NextApiResponse,
  premiumManager: DatabasePremiumManager
) {
  try {
    // In production, this would also cancel the Stripe subscription
    const subscription = await premiumManager.updateSubscription('basic')

    return res.status(200).json({
      success: true,
      subscription,
      message: 'Subscription canceled successfully'
    })
  } catch (error) {
    console.error('Error canceling subscription:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
