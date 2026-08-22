// Database-backed premium manager with persistent user subscription storage

import { DatabaseManager, PremiumLimits, UserSubscription, User } from './database/models'
import { ApiKeyService } from './services/api-key-service'

export interface PremiumUser {
  id: number
  email: string
  username?: string
  subscription?: UserSubscription
  planLimits: PremiumLimits
}

export class DatabasePremiumManager {
  private static instance: DatabasePremiumManager
  private currentUser: PremiumUser | null = null

  static getInstance(): DatabasePremiumManager {
    if (!DatabasePremiumManager.instance) {
      DatabasePremiumManager.instance = new DatabasePremiumManager()
    }
    return DatabasePremiumManager.instance
  }

  // Initialize with user session
  async initialize(userId: number): Promise<PremiumUser | null> {
    try {
      // Get user data
      const user = await DatabaseManager.getUserById(userId)
      if (!user) {
        console.error('User not found:', userId)
        return null
      }

      // Get user's active subscription
      const subscription = await DatabaseManager.getUserSubscription(userId)
      
      // Get plan limits (default to basic if no subscription)
      const planId = subscription?.plan_id || 'basic'
      const subscriptionPlan = await DatabaseManager.getSubscriptionPlan(planId)
      const planLimits = subscriptionPlan?.features || this.getBasicPlanLimits()

      this.currentUser = {
        id: user.id,
        email: user.email,
        username: user.username,
        subscription,
        planLimits
      }

      return this.currentUser
    } catch (error) {
      console.error('Failed to initialize premium manager:', error)
      return null
    }
  }

  // Get current user
  getCurrentUser(): PremiumUser | null {
    return this.currentUser
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.currentUser !== null
  }

  // Get user's current plan
  getCurrentPlan(): string {
    return this.currentUser?.subscription?.plan_id || 'basic'
  }

  // Get user's plan limits
  getPlanLimits(): PremiumLimits {
    return this.currentUser?.planLimits || this.getBasicPlanLimits()
  }

  // Check if user is premium (has any paid plan)
  isPremium(): boolean {
    const plan = this.getCurrentPlan()
    return plan !== 'basic'
  }

  // Check if user is Pro
  isPro(): boolean {
    return this.getCurrentPlan() === 'pro'
  }

  // Feature checking methods
  canUseFeature(feature: keyof PremiumLimits): boolean {
    const limits = this.getPlanLimits()
    return limits[feature] === true
  }

  async canGenerateLife(): Promise<boolean> {
    if (!this.currentUser) return false
    
    const limits = this.getPlanLimits()
    if (limits.dailySimulations === -1) return true // unlimited

    const dailyUsage = await DatabaseManager.getDailyUsage(this.currentUser.id, 'simulation')
    return dailyUsage < limits.dailySimulations
  }

  canUseAIQuestions(): boolean {
    return this.canUseFeature('aiQuestions')
  }

  canEditCharacter(): boolean {
    return this.canUseFeature('characterEdit')
  }

  async canSaveLife(): Promise<boolean> {
    if (!this.currentUser) return false
    
    const limits = this.getPlanLimits()
    if (limits.saveSlots === -1) return true // unlimited
    if (limits.saveSlots === 0) return false // no saving allowed

    const savedSimulations = await DatabaseManager.getUserSimulations(this.currentUser.id)
    return savedSimulations.length < limits.saveSlots
  }

  canExportFormat(format: string): boolean {
    const limits = this.getPlanLimits()
    return limits.exportFormats.includes(format)
  }

  canUseBulkGeneration(): boolean {
    return this.canUseFeature('bulkGeneration')
  }

  canCreateCustomTraits(): boolean {
    return this.canUseFeature('customTraits')
  }

  canUseScientificMode(): boolean {
    return this.canUseFeature('scientificMode')
  }

  canUseWhiteLabel(): boolean {
    return this.canUseFeature('whiteLabel')
  }

  canAccessBeta(): boolean {
    return this.canUseFeature('betaAccess')
  }

  canUseApiAccess(): boolean {
    return this.canUseFeature('apiAccess')
  }

  // Usage tracking
  async recordSimulation(): Promise<void> {
    if (!this.currentUser) return
    await DatabaseManager.recordUsage(this.currentUser.id, 'simulation')
  }

  async recordTemplateUsage(templateId: string): Promise<void> {
    if (!this.currentUser) return
    await DatabaseManager.recordUsage(this.currentUser.id, 'template', 1, { templateId })
  }

  async recordExport(format: string): Promise<void> {
    if (!this.currentUser) return
    await DatabaseManager.recordUsage(this.currentUser.id, 'export', 1, { format })
  }

  // Get usage statistics
  async getUsageStats(): Promise<{
    plan: string
    limits: PremiumLimits
    usage: {
      dailySimulations: number
      monthlySimulations: number
      savedSimulations: number
      customTraits: number
      apiCalls: number
    }
    remaining: {
      simulations: number
      saveSlots: number
      apiCalls: number
    }
  }> {
    if (!this.currentUser) {
      throw new Error('User not authenticated')
    }

    const limits = this.getPlanLimits()
    
    // Get usage data
    const dailySimulations = await DatabaseManager.getDailyUsage(this.currentUser.id, 'simulation')
    const monthlySimulations = await DatabaseManager.getMonthlyUsage(this.currentUser.id, 'simulation')
    const savedSimulations = await DatabaseManager.getUserSimulations(this.currentUser.id)
    const customTraits = await DatabaseManager.getUserCustomTraits(this.currentUser.id)
    const apiCalls = await DatabaseManager.getMonthlyUsage(this.currentUser.id, 'api_call')

    return {
      plan: this.getCurrentPlan(),
      limits,
      usage: {
        dailySimulations,
        monthlySimulations,
        savedSimulations: savedSimulations.length,
        customTraits: customTraits.length,
        apiCalls
      },
      remaining: {
        simulations: limits.dailySimulations === -1 ? -1 : Math.max(0, limits.dailySimulations - dailySimulations),
        saveSlots: limits.saveSlots === -1 ? -1 : Math.max(0, limits.saveSlots - savedSimulations.length),
        apiCalls: limits.apiCallLimit ? Math.max(0, limits.apiCallLimit - apiCalls) : 0
      }
    }
  }

  // Subscription management
  async updateSubscription(
    planId: string,
    stripeSubscriptionId?: string,
    stripeCustomerId?: string
  ): Promise<UserSubscription | null> {
    if (!this.currentUser) return null

    try {
      const subscription = await DatabaseManager.createOrUpdateSubscription(
        this.currentUser.id,
        planId,
        {
          stripe_subscription_id: stripeSubscriptionId,
          stripe_customer_id: stripeCustomerId,
          status: 'active',
          current_period_start: new Date(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
        }
      )

      // Refresh user data
      await this.initialize(this.currentUser.id)
      
      return subscription
    } catch (error) {
      console.error('Failed to update subscription:', error)
      return null
    }
  }

  // API Key management for Pro users
  async createApiKey(name: string, scopes: string[], expiresIn?: number): Promise<{
    success: boolean
    apiKey?: string
    keyInfo?: any
    error?: string
  }> {
    if (!this.canUseApiAccess()) {
      return {
        success: false,
        error: 'API access is only available to Pro subscribers'
      }
    }

    if (!this.currentUser) {
      return {
        success: false,
        error: 'User not authenticated'
      }
    }

    try {
      const result = await ApiKeyService.createApiKey(this.currentUser.id, {
        name,
        scopes,
        expiresIn
      })

      return {
        success: true,
        apiKey: result.apiKey,
        keyInfo: result.keyInfo
      }
    } catch (error) {
      console.error('Failed to create API key:', error)
      return {
        success: false,
        error: 'Failed to create API key'
      }
    }
  }

  async getUserApiKeys(): Promise<any[]> {
    if (!this.currentUser) return []
    return await ApiKeyService.getUserApiKeys(this.currentUser.id)
  }

  async revokeApiKey(keyId: number): Promise<boolean> {
    if (!this.currentUser) return false
    return await ApiKeyService.revokeApiKey(this.currentUser.id, keyId)
  }

  async getApiKeyUsage(keyId?: number): Promise<any> {
    if (!this.currentUser) return null
    return await ApiKeyService.getApiKeyUsage(this.currentUser.id, keyId)
  }

  // Saved simulations management
  async saveSimulation(name: string, simulationData: any, characterData?: any, tags: string[] = []): Promise<{
    success: boolean
    simulation?: any
    error?: string
  }> {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' }
    }

    if (!(await this.canSaveLife())) {
      return {
        success: false,
        error: this.getUpgradeMessage('save_limit')
      }
    }

    try {
      const simulation = await DatabaseManager.saveSimulation(
        this.currentUser.id,
        name,
        simulationData,
        characterData,
        tags
      )

      return {
        success: true,
        simulation
      }
    } catch (error) {
      console.error('Failed to save simulation:', error)
      return {
        success: false,
        error: 'Failed to save simulation'
      }
    }
  }

  async getUserSimulations(): Promise<any[]> {
    if (!this.currentUser) return []
    return await DatabaseManager.getUserSimulations(this.currentUser.id)
  }

  async deleteSimulation(simulationId: number): Promise<boolean> {
    if (!this.currentUser) return false
    return await DatabaseManager.deleteSimulation(this.currentUser.id, simulationId)
  }

  // Custom traits management for Pro users
  async createCustomTrait(
    traitId: string,
    name: string,
    description: string,
    category: string,
    traitData: any,
    isPublic: boolean = false
  ): Promise<{
    success: boolean
    trait?: any
    error?: string
  }> {
    if (!this.canCreateCustomTraits()) {
      return {
        success: false,
        error: this.getUpgradeMessage('custom_traits')
      }
    }

    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' }
    }

    try {
      const trait = await DatabaseManager.createCustomTrait(
        this.currentUser.id,
        traitId,
        name,
        description,
        category,
        traitData,
        isPublic
      )

      return {
        success: true,
        trait
      }
    } catch (error) {
      console.error('Failed to create custom trait:', error)
      return {
        success: false,
        error: 'Failed to create custom trait'
      }
    }
  }

  async getUserCustomTraits(): Promise<any[]> {
    if (!this.currentUser) return []
    return await DatabaseManager.getUserCustomTraits(this.currentUser.id)
  }

  // Upgrade messages
  getUpgradeMessage(feature: string): string {
    const messages: Record<string, string> = {
      'simulation_limit': `You've reached your daily limit. Upgrade to Premium for unlimited simulations!`,
      'template_locked': 'This premium template is only available to Premium and Pro subscribers.',
      'save_limit': `You've reached your save limit. Upgrade to save more lives!`,
      'export_format': 'This export format is only available to Premium and Pro subscribers.',
      'character_edit': 'Character customization is a Premium feature. Upgrade to edit names, ages, and more!',
      'ai_questions': 'AI-generated questions are available to Premium and Pro subscribers for endless variety!',
      'analytics': 'Detailed analytics are available to Premium and Pro subscribers.',
      'bulk_generation': 'Bulk life generation is a Pro-exclusive feature.',
      'custom_traits': 'Custom trait creation is available to Pro subscribers.',
      'scientific_mode': 'Scientific mode with research data is available to Pro subscribers.',
      'api_access': 'API access is available to Pro subscribers.',
      'beta_access': 'Early access to beta features is available to Pro subscribers.'
    }
    
    return messages[feature] || 'This feature requires a premium subscription.'
  }

  // Default basic plan limits
  private getBasicPlanLimits(): PremiumLimits {
    return {
      dailySimulations: 5,
      templates: 3,
      traits: 25,
      saveSlots: 0,
      exportFormats: [],
      premiumTraits: false,
      customNames: false,
      analytics: false,
      prioritySupport: false,
      apiAccess: false,
      aiQuestions: false,
      characterEdit: false,
      bulkGeneration: false,
      customTraits: false,
      scientificMode: false,
      whiteLabel: false,
      betaAccess: false
    }
  }

  // Create a demo user for testing
  async createDemoUser(email: string, username: string, planId: string = 'basic'): Promise<PremiumUser | null> {
    try {
      const user = await DatabaseManager.createUser(email, username)
      
      if (planId !== 'basic') {
        await this.updateSubscription(planId)
      }
      
      return await this.initialize(user.id)
    } catch (error) {
      console.error('Failed to create demo user:', error)
      return null
    }
  }
}

export default DatabasePremiumManager
