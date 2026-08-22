// Premium system demo utilities for testing the complete integration

import PremiumManager from './premium'

export class PremiumDemoUtility {
  private premiumManager: PremiumManager

  constructor() {
    this.premiumManager = PremiumManager.getInstance()
  }

  // Test all premium features
  testAllFeatures() {
    const results = {
      canGenerateLife: this.premiumManager.canGenerateLife(),
      canUseAIQuestions: this.premiumManager.canUseAIQuestions(),
      canEditCharacter: this.premiumManager.canEditCharacter(),
      canSaveLife: this.premiumManager.canSaveLife(),
      canUseBulkGeneration: this.premiumManager.canUseBulkGeneration(),
      canCreateCustomTraits: this.premiumManager.canCreateCustomTraits(),
      canUseScientificMode: this.premiumManager.canUseScientificMode(),
      canAccessBeta: this.premiumManager.canAccessBeta(),
      remainingSimulations: this.premiumManager.getRemainingSimulations(),
      currentPlan: this.premiumManager.getPlan(),
      usageStats: this.premiumManager.getUsageStats()
    }

    return results
  }

  // Demo the premium upgrade flow
  demoPremiumUpgrade() {
    console.log('🔄 Starting Premium Upgrade Demo...')
    
    // Start with basic plan
    this.premiumManager.setPlan('basic')
    console.log('✅ Set to Basic Plan')
    console.log(`Daily simulations limit: ${this.premiumManager.getPlanLimits().dailySimulations}`)
    console.log(`Can use AI questions: ${this.premiumManager.canUseAIQuestions()}`)
    
    // Use up some simulations
    for (let i = 0; i < 3; i++) {
      this.premiumManager.recordSimulation()
    }
    console.log(`Remaining simulations: ${this.premiumManager.getRemainingSimulations()}`)
    
    // Upgrade to Premium
    this.premiumManager.setPlan('premium')
    console.log('⭐ Upgraded to Premium!')
    console.log(`Daily simulations limit: ${this.premiumManager.getPlanLimits().dailySimulations}`)
    console.log(`Can use AI questions: ${this.premiumManager.canUseAIQuestions()}`)
    console.log(`Can edit character: ${this.premiumManager.canEditCharacter()}`)
    console.log(`Export formats available: ${this.premiumManager.getPlanLimits().exportFormats.join(', ')}`)
    
    // Upgrade to Pro
    this.premiumManager.setPlan('pro')
    console.log('👑 Upgraded to Pro!')
    console.log(`Can use bulk generation: ${this.premiumManager.canUseBulkGeneration()}`)
    console.log(`Can create custom traits: ${this.premiumManager.canCreateCustomTraits()}`)
    console.log(`Can use scientific mode: ${this.premiumManager.canUseScientificMode()}`)
    console.log(`API access: ${this.premiumManager.canUseFeature('apiAccess')}`)
  }

  // Simulate daily usage reset
  simulateNewDay() {
    this.premiumManager.resetDailyUsage()
    console.log('🌅 Simulated new day - daily limits reset')
  }

  // Get comprehensive feature matrix
  getFeatureMatrix() {
    const plans = ['basic', 'premium', 'pro']
    const features = [
      'dailySimulations',
      'aiQuestions',
      'characterEdit',
      'premiumTraits',
      'analytics',
      'bulkGeneration',
      'customTraits',
      'scientificMode',
      'apiAccess',
      'betaAccess'
    ]

    const matrix: Record<string, any> = {}
    
    plans.forEach(plan => {
      this.premiumManager.setPlan(plan)
      const limits = this.premiumManager.getPlanLimits()
      
      matrix[plan] = {}
      features.forEach(feature => {
        matrix[plan][feature] = limits[feature as keyof typeof limits]
      })
    })

    return matrix
  }

  // Generate upgrade recommendation
  getUpgradeRecommendation(userGoals: string[]) {
    const recommendations = {
      'unlimited-simulations': 'Premium or Pro plan for unlimited daily simulations',
      'ai-questions': 'Premium or Pro plan for AI-generated dynamic questions',
      'character-editing': 'Premium or Pro plan for character customization',
      'bulk-generation': 'Pro plan for bulk life generation capabilities',
      'scientific-mode': 'Pro plan for advanced scientific research features',
      'api-access': 'Pro plan for full API integration and custom exports',
      'custom-traits': 'Pro plan for creating your own genetic traits'
    }

    const suggestions = userGoals.map(goal => recommendations[goal as keyof typeof recommendations]).filter(Boolean)
    
    if (suggestions.length === 0) {
      return 'Basic plan meets your current needs!'
    }

    // Determine recommended plan
    const needsPro = userGoals.some(goal => 
      ['bulk-generation', 'scientific-mode', 'api-access', 'custom-traits'].includes(goal)
    )
    
    return {
      recommendedPlan: needsPro ? 'Pro' : 'Premium',
      reasons: suggestions,
      savings: needsPro ? 'Best value for advanced features' : 'Perfect for enhanced genetics simulation'
    }
  }

  // Export current status for debugging
  exportStatus() {
    return {
      timestamp: new Date().toISOString(),
      plan: this.premiumManager.getPlan(),
      limits: this.premiumManager.getPlanLimits(),
      usage: this.premiumManager.getUsageStats(),
      featureTests: this.testAllFeatures()
    }
  }
}

// Export singleton instance for easy access
export const premiumDemo = new PremiumDemoUtility()

// Quick test function for console debugging
export function testPremiumSystem() {
  console.log('🧬 GENOMECRAFT Premium System Test')
  console.log('=' .repeat(40))
  
  const demo = new PremiumDemoUtility()
  demo.demoPremiumUpgrade()
  
  console.log('\n📊 Feature Matrix:')
  console.table(demo.getFeatureMatrix())
  
  console.log('\n💡 Upgrade Recommendation Example:')
  console.log(demo.getUpgradeRecommendation(['unlimited-simulations', 'ai-questions']))
  
  console.log('\n📋 Current Status:')
  console.log(JSON.stringify(demo.exportStatus(), null, 2))
  
  console.log('\n✅ Premium system test completed!')
  return demo.exportStatus()
}

export default PremiumDemoUtility
