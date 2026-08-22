"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Crown, 
  Sparkles, 
  Zap, 
  RefreshCw, 
  TestTube,
  Settings,
  User,
  Database
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface PremiumDemoControlsProps {
  onPlanChange: (plan: 'basic' | 'premium' | 'pro') => void
  currentPlan: string
  className?: string
}

export default function PremiumDemoControls({ 
  onPlanChange, 
  currentPlan,
  className = "" 
}: PremiumDemoControlsProps) {
  const [isChanging, setIsChanging] = useState(false)
  const { toast } = useToast()

  const handlePlanChange = async (plan: 'basic' | 'premium' | 'pro') => {
    setIsChanging(true)
    
    // Simulate API call delay for realism
    await new Promise(resolve => setTimeout(resolve, 800))
    
    onPlanChange(plan)
    setIsChanging(false)

    // Show success message
    toast({
      title: `Switched to ${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan`,
      description: `You can now test all ${plan} features and perks!`,
    })
  }

  const resetDemo = () => {
    // Reset to basic and clear any demo data
    handlePlanChange('basic')
    
    // Clear any cached premium data
    if (typeof window !== 'undefined') {
      localStorage.removeItem('userPlan')
      localStorage.removeItem('usageStats')
      localStorage.removeItem('dailyObjectives')
    }
    
    toast({
      title: "Demo Reset",
      description: "All demo data cleared and plan reset to Basic",
    })
  }

  const planConfigs = {
    basic: {
      name: "Basic",
      icon: <Zap className="w-4 h-4" />,
      color: "from-slate-500 to-slate-600",
      features: ["5 daily simulations", "25 DNA traits", "3 templates", "No save slots"]
    },
    premium: {
      name: "Premium", 
      icon: <Sparkles className="w-4 h-4" />,
      color: "from-purple-500 to-fuchsia-500",
      features: ["Unlimited simulations", "AI questions", "Character editing", "10 save slots", "Export JSON/PDF"]
    },
    pro: {
      name: "Pro",
      icon: <Crown className="w-4 h-4" />,
      color: "from-amber-500 to-yellow-500", 
      features: ["Everything in Premium", "API access (10k calls)", "Custom traits", "Bulk generation", "Scientific mode"]
    }
  }

  return (
    <Card className={`bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-500/30 ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="w-5 h-5 text-blue-400" />
          Premium Demo Controls
          <Badge variant="outline" className="border-blue-500/30 text-blue-400">
            TESTING MODE
          </Badge>
        </CardTitle>
        <p className="text-sm text-slate-400">
          Switch between plans to test all premium features without payment
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Plan Display */}
        <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
          <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${planConfigs[currentPlan as keyof typeof planConfigs]?.color || planConfigs.basic.color} flex items-center justify-center`}>
            {planConfigs[currentPlan as keyof typeof planConfigs]?.icon || planConfigs.basic.icon}
          </div>
          <div>
            <div className="font-medium text-white">
              Current Plan: {planConfigs[currentPlan as keyof typeof planConfigs]?.name || 'Basic'}
            </div>
            <div className="text-sm text-slate-400">
              Test all features available in this plan
            </div>
          </div>
        </div>

        {/* Plan Switcher Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Object.entries(planConfigs).map(([planId, config]) => (
            <Button
              key={planId}
              onClick={() => handlePlanChange(planId as 'basic' | 'premium' | 'pro')}
              disabled={isChanging || currentPlan === planId}
              className={`h-auto p-3 flex flex-col items-start gap-2 bg-gradient-to-r ${config.color} ${
                currentPlan === planId 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:opacity-90'
              }`}
            >
              <div className="flex items-center gap-2 w-full">
                {config.icon}
                <span className="font-medium">{config.name}</span>
                {currentPlan === planId && (
                  <Badge variant="secondary" className="ml-auto text-xs">ACTIVE</Badge>
                )}
              </div>
              <ul className="text-xs text-left space-y-1 opacity-90">
                {config.features.slice(0, 2).map((feature, i) => (
                  <li key={i}>• {feature}</li>
                ))}
              </ul>
            </Button>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2 pt-2 border-t border-slate-700">
          <Button
            variant="outline"
            size="sm"
            onClick={resetDemo}
            disabled={isChanging}
            className="flex-1"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset Demo
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (typeof window !== 'undefined') {
                console.log('Current Premium State:', {
                  plan: currentPlan,
                  localStorage: {
                    userPlan: localStorage.getItem('userPlan'),
                    usageStats: localStorage.getItem('usageStats')
                  }
                })
              }
            }}
            className="flex-1"
          >
            <Database className="w-4 h-4 mr-2" />
            Debug Info
          </Button>
        </div>

        {/* Instructions */}
        <div className="text-xs text-slate-400 bg-slate-800/30 p-3 rounded-lg">
          <strong>How to test:</strong>
          <ul className="mt-1 space-y-1 ml-4">
            <li>• Switch plans above to unlock different features</li>
            <li>• Try generating lives to test simulation limits</li>
            <li>• Test AI questions, character editing (Premium+)</li>
            <li>• Check API key generation (Pro only)</li>
            <li>• View premium dashboard for usage tracking</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
