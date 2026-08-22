// Premium subscription system with comprehensive feature gating

export interface PremiumLimits {
  dailySimulations: number // -1 for unlimited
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
}

export interface PremiumPlan {
  id: string
  name: string
  price: string
  limits: PremiumLimits
}

export const PREMIUM_PLANS: Record<string, PremiumPlan> = {
  basic: {
    id: "basic",
    name: "Basic",
    price: "$0",
    limits: {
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
      characterEdit: false
    }
  },
  premium: {
    id: "premium",
    name: "Premium",
    price: "$9.99",
    limits: {
      dailySimulations: -1, // unlimited
      templates: 15,
      traits: 100,
      saveSlots: 10,
      exportFormats: ['json', 'pdf'],
      premiumTraits: true,
      customNames: true,
      analytics: true,
      prioritySupport: true,
      apiAccess: false,
      aiQuestions: true,
      characterEdit: true
    }
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: "$19.99",
    limits: {
      dailySimulations: -1, // unlimited
      templates: 50,
      traits: -1, // unlimited
      saveSlots: -1, // unlimited
      exportFormats: ['json', 'pdf', 'csv', 'xml'],
      premiumTraits: true,
      customNames: true,
      analytics: true,
      prioritySupport: true,
      apiAccess: true,
      aiQuestions: true,
      characterEdit: true,
      bulkGeneration: true,
      customTraits: true,
      scientificMode: true,
      whiteLabel: true,
      betaAccess: true
    }
  }
}

export class PremiumManager {
  private static instance: PremiumManager
  private userPlan: string = 'basic'
  private usageStats: Record<string, any> = {}
  
  static getInstance(): PremiumManager {
    if (!PremiumManager.instance) {
      PremiumManager.instance = new PremiumManager()
    }
    return PremiumManager.instance
  }

  constructor() {
    // Load user plan from localStorage or API
    this.loadUserPlan()
    this.loadUsageStats()
  }

  private loadUserPlan() {
    try {
      const stored = localStorage.getItem('userPlan')
      if (stored) {
        this.userPlan = stored
      }
    } catch (error) {
      console.error('Error loading user plan:', error)
    }
  }

  private saveUserPlan() {
    try {
      localStorage.setItem('userPlan', this.userPlan)
    } catch (error) {
      console.error('Error saving user plan:', error)
    }
  }

  private loadUsageStats() {
    try {
      const stored = localStorage.getItem('usageStats')
      if (stored) {
        this.usageStats = JSON.parse(stored)
      }
      
      // Reset daily stats if it's a new day
      const today = new Date().toDateString()
      if (this.usageStats.lastResetDate !== today) {
        this.usageStats = {
          lastResetDate: today,
          dailySimulations: 0,
          savedLives: [],
          templatesUsed: []
        }
        this.saveUsageStats()
      }
    } catch (error) {
      console.error('Error loading usage stats:', error)
      this.usageStats = {
        lastResetDate: new Date().toDateString(),
        dailySimulations: 0,
        savedLives: [],
        templatesUsed: []
      }
    }
  }

  private saveUsageStats() {
    try {
      localStorage.setItem('usageStats', JSON.stringify(this.usageStats))
    } catch (error) {
      console.error('Error saving usage stats:', error)
    }
  }

  // Plan management
  setPlan(planId: string) {
    if (PREMIUM_PLANS[planId]) {
      this.userPlan = planId
      this.saveUserPlan()
    }
  }

  getPlan(): string {
    return this.userPlan
  }

  getPlanLimits(): PremiumLimits {
    return PREMIUM_PLANS[this.userPlan]?.limits || PREMIUM_PLANS.basic.limits
  }

  isPremium(): boolean {
    return this.userPlan !== 'basic'
  }

  // Feature checking methods
  canUseFeature(feature: keyof PremiumLimits): boolean {
    const limits = this.getPlanLimits()
    return limits[feature] === true
  }

  canGenerateLife(): boolean {
    const limits = this.getPlanLimits()
    if (limits.dailySimulations === -1) return true // unlimited
    
    return this.usageStats.dailySimulations < limits.dailySimulations
  }

  canUseTemplate(templateId: string): boolean {
    const limits = this.getPlanLimits()
    
    // Check if template is premium-only
    if (this.isTemplatePremium(templateId) && !limits.premiumTraits) {
      return false
    }
    
    return true
  }

  canSaveLife(): boolean {
    const limits = this.getPlanLimits()
    if (limits.saveSlots === -1) return true // unlimited
    if (limits.saveSlots === 0) return false // no saving allowed
    
    return this.usageStats.savedLives.length < limits.saveSlots
  }

  canExportFormat(format: string): boolean {
    const limits = this.getPlanLimits()
    return limits.exportFormats.includes(format)
  }

  canUseAIQuestions(): boolean {
    return this.canUseFeature('aiQuestions')
  }

  canEditCharacter(): boolean {
    return this.canUseFeature('characterEdit')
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

  // Usage tracking
  recordSimulation() {
    this.usageStats.dailySimulations = (this.usageStats.dailySimulations || 0) + 1
    this.saveUsageStats()
  }

  recordSavedLife(lifeId: string) {
    if (!this.usageStats.savedLives) {
      this.usageStats.savedLives = []
    }
    this.usageStats.savedLives.push(lifeId)
    this.saveUsageStats()
  }

  recordTemplateUsage(templateId: string) {
    if (!this.usageStats.templatesUsed) {
      this.usageStats.templatesUsed = []
    }
    this.usageStats.templatesUsed.push(templateId)
    this.saveUsageStats()
  }

  // Helper methods
  private isTemplatePremium(templateId: string): boolean {
    // Define which templates are premium-only
    const premiumTemplates = [
      'advanced-genetics', 'researcher-profile', 'celebrity-life',
      'historical-figure', 'future-human', 'super-human'
    ]
    return premiumTemplates.includes(templateId)
  }

  getRemainingSimulations(): number {
    const limits = this.getPlanLimits()
    if (limits.dailySimulations === -1) return -1 // unlimited
    
    return Math.max(0, limits.dailySimulations - (this.usageStats.dailySimulations || 0))
  }

  getUsageStats() {
    return {
      plan: this.userPlan,
      limits: this.getPlanLimits(),
      usage: this.usageStats,
      remaining: {
        simulations: this.getRemainingSimulations(),
        saveSlots: this.getPlanLimits().saveSlots === -1 ? -1 : 
          Math.max(0, this.getPlanLimits().saveSlots - (this.usageStats.savedLives?.length || 0))
      }
    }
  }

  // Premium upgrade prompts
  getUpgradeMessage(feature: string): string {
    const messages: Record<string, string> = {
      'simulation_limit': `You've reached your daily limit of ${this.getPlanLimits().dailySimulations} life simulations. Upgrade to Premium for unlimited simulations!`,
      'template_locked': 'This premium template is only available to Premium and Pro subscribers.',
      'save_limit': `You've reached your save limit of ${this.getPlanLimits().saveSlots} lives. Upgrade to save more lives!`,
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

  // Reset methods (useful for testing)
  resetDailyUsage() {
    this.usageStats = {
      ...this.usageStats,
      lastResetDate: new Date().toDateString(),
      dailySimulations: 0
    }
    this.saveUsageStats()
  }

  resetAllData() {
    this.userPlan = 'basic'
    this.usageStats = {
      lastResetDate: new Date().toDateString(),
      dailySimulations: 0,
      savedLives: [],
      templatesUsed: []
    }
    this.saveUserPlan()
    this.saveUsageStats()
  }
}

export default PremiumManager
