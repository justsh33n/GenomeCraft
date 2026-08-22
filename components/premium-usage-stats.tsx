"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Zap, 
  Crown, 
  Download, 
  Save, 
  Sparkles,
  TrendingUp
} from "lucide-react"
import PremiumManager from "@/lib/premium"

interface PremiumUsageStatsProps {
  className?: string
}

export default function PremiumUsageStats({ className = "" }: PremiumUsageStatsProps) {
  const [usageStats, setUsageStats] = useState<any>(null)
  const premiumManager = PremiumManager.getInstance()

  useEffect(() => {
    const updateStats = () => {
      setUsageStats(premiumManager.getUsageStats())
    }

    // Initial load
    updateStats()

    // Update every 30 seconds
    const interval = setInterval(updateStats, 30000)
    
    return () => clearInterval(interval)
  }, [premiumManager])

  if (!usageStats) return null

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'pro':
        return 'from-amber-500 to-yellow-500'
      case 'premium':
        return 'from-purple-500 to-fuchsia-500'
      default:
        return 'from-slate-500 to-slate-600'
    }
  }

  const getPlanIcon = (plan: string) => {
    switch (plan) {
      case 'pro':
        return <Crown className="w-4 h-4" />
      case 'premium':
        return <Sparkles className="w-4 h-4" />
      default:
        return <Zap className="w-4 h-4" />
    }
  }

  return (
    <Card className={`bg-slate-900/50 border-slate-700 ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <div className={`w-6 h-6 rounded-full bg-gradient-to-r ${getPlanColor(usageStats.plan)} flex items-center justify-center text-xs font-bold text-white`}>
            {getPlanIcon(usageStats.plan)}
          </div>
          <span className="capitalize">{usageStats.plan} Plan</span>
          <Badge variant="outline" className="ml-auto">
            Usage
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Daily Simulations */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Daily Simulations</span>
            <span className="text-slate-300">
              {usageStats.remaining.simulations === -1 
                ? `${usageStats.usage.dailySimulations || 0} used`
                : `${usageStats.usage.dailySimulations || 0}/${usageStats.limits.dailySimulations}`}
            </span>
          </div>
          {usageStats.limits.dailySimulations !== -1 && (
            <Progress 
              value={((usageStats.usage.dailySimulations || 0) / usageStats.limits.dailySimulations) * 100}
              className="h-2"
            />
          )}
        </div>

        {/* Save Slots */}
        {usageStats.limits.saveSlots > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1">
                <Save className="w-3 h-3" />
                Save Slots
              </span>
              <span className="text-slate-300">
                {usageStats.limits.saveSlots === -1 
                  ? `${(usageStats.usage.savedLives || []).length} saved`
                  : `${(usageStats.usage.savedLives || []).length}/${usageStats.limits.saveSlots}`}
              </span>
            </div>
            {usageStats.limits.saveSlots !== -1 && (
              <Progress 
                value={(((usageStats.usage.savedLives || []).length) / usageStats.limits.saveSlots) * 100}
                className="h-2"
              />
            )}
          </div>
        )}

        {/* Premium Features Available */}
        <div className="space-y-2">
          <div className="text-xs text-slate-400">Available Features</div>
          <div className="grid grid-cols-2 gap-2">
            {usageStats.limits.aiQuestions && (
              <Badge variant="secondary" className="text-xs bg-green-900/20 text-green-400 border-green-500/20">
                AI Questions
              </Badge>
            )}
            {usageStats.limits.characterEdit && (
              <Badge variant="secondary" className="text-xs bg-blue-900/20 text-blue-400 border-blue-500/20">
                Character Edit
              </Badge>
            )}
            {usageStats.limits.analytics && (
              <Badge variant="secondary" className="text-xs bg-purple-900/20 text-purple-400 border-purple-500/20">
                <TrendingUp className="w-3 h-3 mr-1" />
                Analytics
              </Badge>
            )}
            {usageStats.limits.exportFormats.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-amber-900/20 text-amber-400 border-amber-500/20">
                <Download className="w-3 h-3 mr-1" />
                Export ({usageStats.limits.exportFormats.length})
              </Badge>
            )}
            {usageStats.limits.bulkGeneration && (
              <Badge variant="secondary" className="text-xs bg-indigo-900/20 text-indigo-400 border-indigo-500/20">
                Bulk Generation
              </Badge>
            )}
            {usageStats.limits.customTraits && (
              <Badge variant="secondary" className="text-xs bg-pink-900/20 text-pink-400 border-pink-500/20">
                Custom Traits
              </Badge>
            )}
          </div>
        </div>

        {/* Next Reset */}
        <div className="text-xs text-slate-500 pt-2 border-t border-slate-700">
          Daily limits reset at midnight
        </div>
      </CardContent>
    </Card>
  )
}
