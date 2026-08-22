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
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Key,
  Plus,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Download,
  ExternalLink,
  Code,
  BarChart3,
  Shield,
  Calendar,
  Activity
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ApiKeyDashboardProps {
  userId: number
}

interface ApiKey {
  id: number
  prefix: string
  name: string
  scopes: string[]
  usage_count: number
  monthly_usage: number
  usage_limit: number
  last_used?: Date
  expires_at?: Date
  created_at: Date
  is_active: boolean
}

interface ApiKeyUsage {
  dailyUsage: number
  monthlyUsage: number
  totalUsage: number
  limit: number
  remainingCalls: number
}

interface Scope {
  scope: string
  description: string
  category: string
}

export default function ApiKeyDashboard({ userId }: ApiKeyDashboardProps) {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [usage, setUsage] = useState<ApiKeyUsage | null>(null)
  const [availableScopes, setAvailableScopes] = useState<Scope[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newApiKey, setNewApiKey] = useState<string | null>(null)
  const [showNewApiKey, setShowNewApiKey] = useState(false)
  
  // Form state
  const [keyName, setKeyName] = useState("")
  const [selectedScopes, setSelectedScopes] = useState<string[]>([])
  const [expiresIn, setExpiresIn] = useState<number | undefined>(365)
  
  const { toast } = useToast()

  useEffect(() => {
    loadApiKeys()
  }, [userId])

  const loadApiKeys = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/premium/api-keys', {
        headers: { 'user-id': userId.toString() }
      })
      
      if (response.ok) {
        const data = await response.json()
        setApiKeys(data.apiKeys)
        setUsage(data.usage)
        setAvailableScopes(data.availableScopes)
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to load API keys",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('Error loading API keys:', error)
      toast({
        title: "Error",
        description: "Failed to load API keys",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const createApiKey = async () => {
    try {
      const response = await fetch('/api/premium/api-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId.toString()
        },
        body: JSON.stringify({
          name: keyName,
          scopes: selectedScopes,
          expiresIn: expiresIn || undefined
        })
      })

      const data = await response.json()
      
      if (response.ok) {
        setNewApiKey(data.apiKey)
        setShowNewApiKey(true)
        setShowCreateDialog(false)
        
        // Reset form
        setKeyName("")
        setSelectedScopes([])
        setExpiresIn(365)
        
        // Reload API keys
        loadApiKeys()
        
        toast({
          title: "API Key Created",
          description: data.message,
        })
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to create API key",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('Error creating API key:', error)
      toast({
        title: "Error",
        description: "Failed to create API key",
        variant: "destructive"
      })
    }
  }

  const revokeApiKey = async (keyId: number) => {
    try {
      const response = await fetch('/api/premium/api-keys', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId.toString()
        },
        body: JSON.stringify({ keyId })
      })

      const data = await response.json()
      
      if (response.ok) {
        loadApiKeys()
        toast({
          title: "API Key Revoked",
          description: data.message,
        })
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to revoke API key",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('Error revoking API key:', error)
      toast({
        title: "Error",
        description: "Failed to revoke API key",
        variant: "destructive"
      })
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied",
      description: "API key copied to clipboard",
    })
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getScopesByCategory = () => {
    const categories: Record<string, Scope[]> = {}
    availableScopes.forEach(scope => {
      if (!categories[scope.category]) {
        categories[scope.category] = []
      }
      categories[scope.category].push(scope)
    })
    return categories
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-700 rounded w-1/4"></div>
          <div className="h-32 bg-slate-700 rounded"></div>
          <div className="h-24 bg-slate-700 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Key className="w-6 h-6 text-amber-400" />
            API Keys
          </h2>
          <p className="text-slate-400 mt-1">
            Manage your Genomecraft API keys and monitor usage
          </p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700">
              <Plus className="w-4 h-4 mr-2" />
              Create API Key
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New API Key</DialogTitle>
              <DialogDescription>
                Create a new API key with specific permissions and access scopes.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Key Name</label>
                <Input
                  placeholder="My App API Key"
                  value={keyName}
                  onChange={(e) => setKeyName(e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Expires In (Days)</label>
                <Input
                  type="number"
                  placeholder="365"
                  value={expiresIn || ""}
                  onChange={(e) => setExpiresIn(parseInt(e.target.value) || undefined)}
                />
                <p className="text-xs text-slate-400 mt-1">
                  Leave empty for no expiration
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Permissions</label>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {Object.entries(getScopesByCategory()).map(([category, scopes]) => (
                    <div key={category}>
                      <h4 className="font-medium text-sm text-slate-300 mb-2">{category}</h4>
                      {scopes.map(scope => (
                        <div key={scope.scope} className="flex items-start space-x-2 ml-2">
                          <Checkbox
                            id={scope.scope}
                            checked={selectedScopes.includes(scope.scope)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedScopes([...selectedScopes, scope.scope])
                              } else {
                                setSelectedScopes(selectedScopes.filter(s => s !== scope.scope))
                              }
                            }}
                          />
                          <div className="flex-1">
                            <label htmlFor={scope.scope} className="text-sm font-medium cursor-pointer">
                              {scope.scope}
                            </label>
                            <p className="text-xs text-slate-400">{scope.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={createApiKey}
                disabled={!keyName || selectedScopes.length === 0}
                className="bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700"
              >
                Create Key
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Usage Overview */}
      {usage && (
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              API Usage Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">{usage.dailyUsage}</div>
                <div className="text-sm text-slate-400">Today</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">{usage.monthlyUsage}</div>
                <div className="text-sm text-slate-400">This Month</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">{usage.totalUsage}</div>
                <div className="text-sm text-slate-400">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-amber-400">{usage.remainingCalls}</div>
                <div className="text-sm text-slate-400">Remaining</div>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-2">
                <span>Monthly Usage</span>
                <span>{usage.monthlyUsage} / {usage.limit}</span>
              </div>
              <Progress 
                value={(usage.monthlyUsage / usage.limit) * 100} 
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* API Keys List */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle>Your API Keys</CardTitle>
          <CardDescription>
            {apiKeys.length} active API key{apiKeys.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {apiKeys.length === 0 ? (
            <div className="text-center py-8">
              <Key className="w-12 h-12 mx-auto text-slate-400 mb-4" />
              <p className="text-slate-400">No API keys created yet</p>
              <p className="text-slate-500 text-sm mt-1">
                Create your first API key to start using the Genomecraft API
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {apiKeys.map(key => (
                <div key={key.id} className="border border-slate-600 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium text-white">{key.name}</h3>
                        <Badge variant={key.is_active ? "default" : "secondary"}>
                          {key.is_active ? "Active" : "Revoked"}
                        </Badge>
                      </div>
                      
                      <div className="text-sm text-slate-400 space-y-1">
                        <div className="flex items-center gap-2">
                          <Code className="w-4 h-4" />
                          <span className="font-mono">{key.prefix}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(key.prefix)}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Activity className="w-4 h-4" />
                          <span>Used {key.usage_count} times</span>
                          {key.last_used && (
                            <span>• Last used {formatDate(key.last_used)}</span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Created {formatDate(key.created_at)}</span>
                          {key.expires_at && (
                            <span>• Expires {formatDate(key.expires_at)}</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mt-2">
                        {key.scopes.map(scope => (
                          <Badge key={scope} variant="outline" className="text-xs">
                            {scope}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive" disabled={!key.is_active}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Revoke API Key</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to revoke "{key.name}"? This action cannot be undone and will immediately stop all API access using this key.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => revokeApiKey(key.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Revoke Key
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* New API Key Dialog */}
      <Dialog open={showNewApiKey} onOpenChange={setShowNewApiKey}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-400" />
              API Key Created
            </DialogTitle>
            <DialogDescription>
              Save this API key securely. It won't be shown again.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-3 bg-slate-800 rounded-lg border border-slate-600">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm break-all">
                  {showNewApiKey ? newApiKey : "•".repeat(20)}
                </span>
                <div className="flex gap-2 ml-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowNewApiKey(!showNewApiKey)}
                  >
                    {showNewApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => newApiKey && copyToClipboard(newApiKey)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="text-sm text-slate-400">
              <p>Store this key in a secure location. You can use it to access the Genomecraft API with the permissions you selected.</p>
            </div>
          </div>
          
          <DialogFooter>
            <Button onClick={() => {
              setShowNewApiKey(false)
              setNewApiKey(null)
            }}>
              I've Saved the Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Documentation */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ExternalLink className="w-5 h-5 text-green-400" />
            API Documentation & SDKs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Download className="w-5 h-5 text-blue-400" />
                <h3 className="font-medium">JavaScript SDK</h3>
              </div>
              <p className="text-sm text-slate-400 mb-3">
                Official Node.js/JavaScript SDK
              </p>
              <Button size="sm" variant="outline" className="w-full">
                Download SDK
              </Button>
            </div>
            
            <div className="border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Download className="w-5 h-5 text-yellow-400" />
                <h3 className="font-medium">Python SDK</h3>
              </div>
              <p className="text-sm text-slate-400 mb-3">
                Official Python SDK
              </p>
              <Button size="sm" variant="outline" className="w-full">
                Download SDK
              </Button>
            </div>
            
            <div className="border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <ExternalLink className="w-5 h-5 text-green-400" />
                <h3 className="font-medium">REST API Docs</h3>
              </div>
              <p className="text-sm text-slate-400 mb-3">
                Complete API reference
              </p>
              <Button size="sm" variant="outline" className="w-full">
                View Docs
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
