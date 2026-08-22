"use client"

import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Crown,
  Sparkles,
  Key,
  Download,
  BarChart3,
  Zap,
  Save,
  Palette,
  Code,
  Beaker,
  Users,
  TrendingUp,
  Calendar,
  Settings,
  ExternalLink
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import ApiKeyDashboard from "./api-key-dashboard"

interface PremiumDashboardProps {
  userId: number
}

interface UserSubscription {
  user: {
    id: number
    email: string
    username?: string
  }
  subscription: any
  plan: string
  limits: any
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
  isPremium: boolean
  isPro: boolean
}

export default function PremiumDashboard({ userId }: PremiumDashboardProps) {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    loadSubscription()
  }, [userId])

  const loadSubscription = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/premium/subscription', {
        headers: { 'user-id': userId.toString() }
      })
      
      if (response.ok) {
        const data = await response.json()
        setSubscription(data)
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to load subscription",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('Error loading subscription:', error)
      toast({
        title: "Error",
        description: "Failed to load subscription",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const upgradePlan = async (planId: string) => {
    try {
      const response = await fetch('/api/premium/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId.toString()
        },
        body: JSON.stringify({ planId })
      })

      const data = await response.json()
      
      if (response.ok) {
        loadSubscription() // Refresh subscription data
        toast({
          title: "Plan Updated",
          description: data.message,
        })
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to update plan",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('Error upgrading plan:', error)
      toast({
        title: "Error",
        description: "Failed to update plan",
        variant: "destructive"
      })
    }
  }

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
        return <Crown className="w-5 h-5" />
      case 'premium':
        return <Sparkles className="w-5 h-5" />
      default:
        return <Zap className="w-5 h-5" />
    }
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-700 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-32 bg-slate-700 rounded"></div>
            <div className="h-32 bg-slate-700 rounded"></div>
            <div className="h-32 bg-slate-700 rounded"></div>
          </div>
          <div className="h-64 bg-slate-700 rounded"></div>
        </div>
      </div>
    )
  }

  if (!subscription) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-400">Failed to load subscription data</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${getPlanColor(subscription.plan)} flex items-center justify-center`}>
              {getPlanIcon(subscription.plan)}
            </div>
            Premium Dashboard
          </h1>
          <p className="text-slate-400 mt-1">
            Welcome back, {subscription.user.username || subscription.user.email}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge 
            variant="outline" 
            className={`border-amber-500/30 text-amber-400 bg-gradient-to-r ${getPlanColor(subscription.plan)} bg-clip-text text-transparent font-bold`}
          >
            {subscription.plan.toUpperCase()} PLAN
          </Badge>
        </div>
      </div>

      {/* Plan Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Current Plan */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-400" />
              Current Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Plan</span>
                <span className="font-medium capitalize">{subscription.plan}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Status</span>
                <Badge variant="default" className="bg-green-600">Active</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Daily Simulations</span>
                <span className="font-medium">
                  {subscription.limits.dailySimulations === -1 ? 'Unlimited' : subscription.limits.dailySimulations}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Save Slots</span>
                <span className="font-medium">
                  {subscription.limits.saveSlots === -1 ? 'Unlimited' : subscription.limits.saveSlots}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Usage Stats */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-400" />
              Usage This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Simulations</span>
                  <span>{subscription.usage.monthlySimulations}</span>
                </div>
                <Progress value={50} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Saved Lives</span>
                  <span>{subscription.usage.savedSimulations}</span>
                </div>
                <Progress 
                  value={subscription.limits.saveSlots === -1 ? 10 : (subscription.usage.savedSimulations / subscription.limits.saveSlots) * 100} 
                  className="h-2" 
                />
              </div>

              {subscription.isPro && (
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>API Calls</span>
                    <span>{subscription.usage.apiCalls}</span>
                  </div>
                  <Progress value={(subscription.usage.apiCalls / 10000) * 100} className="h-2" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Feature Access */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-400" />
              Premium Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {subscription.limits.aiQuestions && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">AI-Generated Questions</span>
                </div>
              )}
              {subscription.limits.characterEdit && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Character Customization</span>
                </div>
              )}
              {subscription.limits.analytics && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Advanced Analytics</span>
                </div>
              )}
              {subscription.limits.bulkGeneration && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Bulk Generation</span>
                </div>
              )}
              {subscription.limits.customTraits && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Custom Traits</span>
                </div>
              )}
              {subscription.limits.apiAccess && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">API Access</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plan Comparison & Upgrade */}
      {subscription.plan === 'basic' && (
        <Card className="bg-gradient-to-r from-purple-900/20 to-fuchsia-900/20 border-purple-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" />
              Unlock Premium Features
            </CardTitle>
            <CardDescription>
              Upgrade your plan to access advanced genetics simulation tools and unlimited features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-purple-500/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <h3 className="font-semibold">Premium - $9.99/month</h3>
                </div>
                <ul className="space-y-1 text-sm text-slate-400 mb-4">
                  <li>• Unlimited simulations</li>
                  <li>• AI-generated questions</li>
                  <li>• Character customization</li>
                  <li>• 10 save slots</li>
                  <li>• Export to JSON/PDF</li>
                </ul>
                <Button 
                  onClick={() => upgradePlan('premium')}
                  className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                >
                  Upgrade to Premium
                </Button>
              </div>

              <div className="border border-amber-500/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <h3 className="font-semibold">Pro - $19.99/month</h3>
                </div>
                <ul className="space-y-1 text-sm text-slate-400 mb-4">
                  <li>• Everything in Premium</li>
                  <li>• API access with 10k calls</li>
                  <li>• Custom trait creation</li>
                  <li>• Bulk generation</li>
                  <li>• Scientific mode</li>
                  <li>• Beta access</li>
                </ul>
                <Button 
                  onClick={() => upgradePlan('pro')}
                  className="w-full bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700"
                >
                  Upgrade to Pro
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabbed Content */}
      <Tabs defaultValue="features" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="api" disabled={!subscription.isPro}>API Keys</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="features" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* AI Questions */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Beaker className="w-4 h-4 text-green-400" />
                  AI Questions
                  {subscription.limits.aiQuestions ? (
                    <Badge variant="default" className="bg-green-600 text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Locked</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-400">
                  Get dynamic, AI-generated life questions that adapt to your character's story for endless variety.
                </p>
              </CardContent>
            </Card>

            {/* Character Edit */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Palette className="w-4 h-4 text-blue-400" />
                  Character Editor
                  {subscription.limits.characterEdit ? (
                    <Badge variant="default" className="bg-green-600 text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Locked</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-400">
                  Customize character names, ages, and backgrounds during life simulations.
                </p>
              </CardContent>
            </Card>

            {/* Save & Export */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Save className="w-4 h-4 text-purple-400" />
                  Save & Export
                  {subscription.limits.saveSlots > 0 ? (
                    <Badge variant="default" className="bg-green-600 text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Locked</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-400">
                  Save your favorite life simulations and export them in multiple formats.
                </p>
                <div className="mt-2 text-xs text-slate-500">
                  Slots: {subscription.limits.saveSlots === -1 ? 'Unlimited' : `${subscription.usage.savedSimulations}/${subscription.limits.saveSlots}`}
                </div>
              </CardContent>
            </Card>

            {/* API Access */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Code className="w-4 h-4 text-amber-400" />
                  API Access
                  {subscription.limits.apiAccess ? (
                    <Badge variant="default" className="bg-green-600 text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Pro Only</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-400">
                  Programmatic access to Genomecraft with 10,000 monthly API calls.
                </p>
                {subscription.isPro && (
                  <div className="mt-2 text-xs text-slate-500">
                    Calls: {subscription.usage.apiCalls}/10,000
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bulk Generation */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <TrendingUp className="w-4 h-4 text-red-400" />
                  Bulk Generation
                  {subscription.limits.bulkGeneration ? (
                    <Badge variant="default" className="bg-green-600 text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Pro Only</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-400">
                  Generate up to 100 life simulations at once for research and analysis.
                </p>
              </CardContent>
            </Card>

            {/* Custom Traits */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-pink-400" />
                  Custom Traits
                  {subscription.limits.customTraits ? (
                    <Badge variant="default" className="bg-green-600 text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Pro Only</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-400">
                  Create your own genetic traits and share them with the community.
                </p>
                {subscription.isPro && (
                  <div className="mt-2 text-xs text-slate-500">
                    Created: {subscription.usage.customTraits} traits
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle>Usage Analytics</CardTitle>
              <CardDescription>
                Detailed insights into your Genomecraft usage patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {subscription.limits.analytics ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-400">{subscription.usage.dailySimulations}</div>
                    <div className="text-sm text-slate-400">Simulations Today</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-400">{subscription.usage.monthlySimulations}</div>
                    <div className="text-sm text-slate-400">This Month</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-400">{subscription.usage.savedSimulations}</div>
                    <div className="text-sm text-slate-400">Saved Lives</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-amber-400">{subscription.usage.customTraits}</div>
                    <div className="text-sm text-slate-400">Custom Traits</div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="w-12 h-12 mx-auto text-slate-500 mb-4" />
                  <p className="text-slate-400">Analytics available with Premium subscription</p>
                  <Button 
                    onClick={() => upgradePlan('premium')}
                    className="mt-4 bg-gradient-to-r from-purple-600 to-fuchsia-600"
                  >
                    Upgrade Now
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          {subscription.isPro ? (
            <ApiKeyDashboard userId={userId} />
          ) : (
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="text-center py-8">
                <Key className="w-12 h-12 mx-auto text-slate-500 mb-4" />
                <p className="text-slate-400 mb-4">API access is available with Pro subscription</p>
                <Button 
                  onClick={() => upgradePlan('pro')}
                  className="bg-gradient-to-r from-amber-600 to-yellow-600"
                >
                  Upgrade to Pro
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Manage your subscription and account preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-slate-600 rounded-lg">
                  <div>
                    <h3 className="font-medium">Current Plan</h3>
                    <p className="text-sm text-slate-400">
                      You're currently on the {subscription.plan} plan
                    </p>
                  </div>
                  {subscription.plan !== 'pro' && (
                    <Button 
                      variant="outline"
                      onClick={() => upgradePlan(subscription.plan === 'basic' ? 'premium' : 'pro')}
                    >
                      Upgrade
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-between p-4 border border-slate-600 rounded-lg">
                  <div>
                    <h3 className="font-medium">Billing</h3>
                    <p className="text-sm text-slate-400">
                      Manage your billing information and payment methods
                    </p>
                  </div>
                  <Button variant="outline">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Manage
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 border border-slate-600 rounded-lg">
                  <div>
                    <h3 className="font-medium">Usage Alerts</h3>
                    <p className="text-sm text-slate-400">
                      Get notified when approaching usage limits
                    </p>
                  </div>
                  <Button variant="outline">Configure</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
