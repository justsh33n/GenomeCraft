"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Crown,
  Sparkles,
  Zap,
  X,
  Check,
  Lock,
  Key,
  Beaker,
  Palette,
  Save,
  Code,
  TrendingUp,
  Users
} from "lucide-react"

interface PremiumStatusOverlayProps {
  premiumManager: any
  onClose: () => void
}

export default function PremiumStatusOverlay({ premiumManager, onClose }: PremiumStatusOverlayProps) {
  const currentPlan = premiumManager.getPlan()
  const limits = premiumManager.getPlanLimits()
  const usageStats = premiumManager.getUsageStats()

  const getPlanIcon = (plan: string) => {
    switch (plan) {
      case 'pro': return <Crown className="w-5 h-5 text-amber-400" />
      case 'premium': return <Sparkles className="w-5 h-5 text-purple-400" />
      default: return <Zap className="w-5 h-5 text-slate-400" />
    }
  }

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'pro': return 'from-amber-500 to-yellow-500'
      case 'premium': return 'from-purple-500 to-fuchsia-500'
      default: return 'from-slate-500 to-slate-600'
    }
  }

  const features = [
    {
      id: 'simulations',
      name: 'Daily Simulations',
      icon: <Beaker className="w-4 h-4" />,
      available: limits.dailySimulations > 0,
      limit: limits.dailySimulations === -1 ? 'Unlimited' : limits.dailySimulations,
      used: usageStats?.usage?.dailySimulations || 0
    },
    {
      id: 'aiQuestions',
      name: 'AI Questions',
      icon: <Sparkles className="w-4 h-4" />,
      available: limits.aiQuestions,
      description: '70% AI-generated vs 100% static events'
    },
    {
      id: 'characterEdit',
      name: 'Character Editing',
      icon: <Palette className="w-4 h-4" />,
      available: limits.characterEdit,
      description: 'Edit names, ages, and backgrounds'
    },
    {
      id: 'saveSlots',
      name: 'Save Slots',
      icon: <Save className="w-4 h-4" />,
      available: limits.saveSlots > 0,
      limit: limits.saveSlots === -1 ? 'Unlimited' : limits.saveSlots,
      used: usageStats?.usage?.savedSimulations || 0
    },
    {
      id: 'apiAccess',
      name: 'API Access',
      icon: <Code className="w-4 h-4" />,
      available: limits.apiAccess,
      description: '10,000 monthly API calls',
      used: usageStats?.usage?.apiCalls || 0,
      limit: 10000
    },
    {
      id: 'bulkGeneration',
      name: 'Bulk Generation',
      icon: <TrendingUp className="w-4 h-4" />,
      available: limits.bulkGeneration,
      description: 'Generate up to 100 lives at once'
    },
    {
      id: 'customTraits',
      name: 'Custom Traits',
      icon: <Users className="w-4 h-4" />,
      available: limits.customTraits,
      description: 'Create and share your own traits',
      used: usageStats?.usage?.customTraits || 0
    }
  ]

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border-slate-700">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${getPlanColor(currentPlan)} flex items-center justify-center`}>
              {getPlanIcon(currentPlan)}
            </div>
            <div>
              <CardTitle className="capitalize text-white">
                {currentPlan} Plan Status
              </CardTitle>
              <p className="text-sm text-slate-400">
                Current features and usage overview
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Plan Summary */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-slate-800/50 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                {usageStats?.usage?.dailySimulations || 0}
              </div>
              <div className="text-xs text-slate-400">Simulations Today</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">
                {usageStats?.usage?.savedSimulations || 0}
              </div>
              <div className="text-xs text-slate-400">Saved Lives</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-400">
                {usageStats?.usage?.customTraits || 0}
              </div>
              <div className="text-xs text-slate-400">Custom Traits</div>
            </div>
          </div>

          {/* Features List */}
          <div className="space-y-3">
            <h3 className="font-medium text-white mb-3">Available Features</h3>
            {features.map((feature) => (
              <div
                key={feature.id}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  feature.available
                    ? 'bg-green-900/20 border-green-500/30'
                    : 'bg-slate-800/30 border-slate-600/30'
                }`}
              >
                <div className={`flex-shrink-0 ${feature.available ? 'text-green-400' : 'text-slate-500'}`}>
                  {feature.available ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>
                
                <div className={`flex-shrink-0 ${feature.available ? 'text-green-400' : 'text-slate-500'}`}>
                  {feature.icon}
                </div>
                
                <div className="flex-1">
                  <div className={`font-medium text-sm ${feature.available ? 'text-white' : 'text-slate-400'}`}>
                    {feature.name}
                    {!feature.available && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        {currentPlan === 'basic' ? 'Premium+' : 'Pro Only'}
                      </Badge>
                    )}
                  </div>
                  
                  {feature.description && (
                    <div className="text-xs text-slate-400 mt-1">
                      {feature.description}
                    </div>
                  )}
                  
                  {feature.available && feature.limit && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">Usage</span>
                        <span className="text-slate-300">
                          {feature.used} / {feature.limit}
                        </span>
                      </div>
                      {typeof feature.limit === 'number' && (
                        <Progress
                          value={(feature.used / feature.limit) * 100}
                          className="h-1"
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2 pt-4 border-t border-slate-700">
            <Button
              variant="outline"
              onClick={() => {
                console.log('Current Premium State:', {
                  plan: currentPlan,
                  limits,
                  usage: usageStats,
                  canGenerateLife: premiumManager.canGenerateLife(),
                  canUseAIQuestions: premiumManager.canUseAIQuestions(),
                  canEditCharacter: premiumManager.canEditCharacter()
                })
              }}
              className="flex-1"
            >
              <Key className="w-4 h-4 mr-2" />
              Debug Info
            </Button>
            <Button onClick={onClose} className="flex-1">
              Close
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
