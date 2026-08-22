"use client"

import { useState, useEffect, useCallback } from "react"
import { X, Search, Crown, Zap, Filter, ChevronDown, ChevronUp, Sparkles, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { templates } from "@/lib/templates"
import { useMobile } from "@/hooks/use-mobile"
import { useToast } from "@/hooks/use-toast"
import PremiumManager from "@/lib/premium"

interface TemplatePanelProps {
  onApply: (templateNodes: any[], templateName: string) => void
  onClose: () => void
  isPremium: boolean
  onUpgrade: () => void
}

export default function TemplatePanel({ onApply, onClose, isPremium, onUpgrade }: TemplatePanelProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [showPremiumOnly, setShowPremiumOnly] = useState(false)
  const [visibleCount, setVisibleCount] = useState(12)
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const isMobile = useMobile()
  const { toast } = useToast()
  const premiumManager = PremiumManager.getInstance()

  // Filter templates based on search and premium filter
  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesPremiumFilter = showPremiumOnly ? template.isPremium : true

    return matchesSearch && matchesPremiumFilter
  })

  const visibleTemplates = filteredTemplates.slice(0, visibleCount)
  const hasMore = visibleCount < filteredTemplates.length

  const handleLoadMore = useCallback(() => {
    setIsLoading(true)
    // Simulate loading delay for better UX
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 12, filteredTemplates.length))
      setIsLoading(false)
    }, 300)
  }, [filteredTemplates.length])

  const handleApplyTemplate = useCallback(
    (template: any) => {
      if (template.isPremium && !premiumManager.canUseFeature('premiumTraits')) {
        toast({
          title: "Premium Template",
          description: premiumManager.getUpgradeMessage('template_locked'),
          variant: "default",
        })
        onUpgrade()
        return
      }

      // Record template usage
      premiumManager.recordTemplateUsage(template.id)

      onApply(template.nodes, template.name)
      onClose()

      toast({
        title: "Template Applied!",
        description: `Successfully applied the "${template.name}" template to your canvas.`,
      })
    },
    [premiumManager, onApply, onClose, onUpgrade, toast],
  )

  const toggleExpanded = useCallback((templateId: string) => {
    setExpandedTemplate((prev) => (prev === templateId ? null : templateId))
  }, [])

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(12)
  }, [searchTerm, showPremiumOnly])

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900/95 border border-purple-500/30 rounded-xl max-w-6xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-purple-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">DNA Templates</h2>
              <p className="text-sm text-slate-400">
                Choose from {filteredTemplates.length} scientifically-designed genetic blueprints
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-slate-800/50"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="p-6 border-b border-purple-500/20 space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search templates by name, description, or tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            <Button
              variant={showPremiumOnly ? "default" : "outline"}
              onClick={() => setShowPremiumOnly(!showPremiumOnly)}
              className={`px-4 py-3 ${
                showPremiumOnly
                  ? "bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700"
                  : "border-slate-700 hover:bg-slate-800"
              }`}
            >
              <Filter className="w-4 h-4 mr-2" />
              {showPremiumOnly ? "Premium Only" : "All Templates"}
            </Button>
          </div>

          {/* Template count and premium info */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">
              Showing {visibleTemplates.length} of {filteredTemplates.length} templates
            </span>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-green-500/30 text-green-400">
                {templates.filter((t) => !t.isPremium).length} Free
              </Badge>
              <Badge variant="outline" className="border-amber-500/30 text-amber-400">
                {templates.filter((t) => t.isPremium).length} Premium
              </Badge>
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto p-6" style={{ scrollBehavior: "smooth" }}>
          {visibleTemplates.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">No templates found</h3>
              <p className="text-slate-400">Try adjusting your search terms or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleTemplates.map((template, index) => (
                <Card
                  key={template.id}
                  className={`bg-slate-800/50 border transition-all duration-300 hover:shadow-lg group ${
                    template.isPremium
                      ? "border-amber-500/30 hover:border-amber-400/50 hover:shadow-amber-900/20"
                      : "border-slate-700 hover:border-purple-400/50 hover:shadow-purple-900/20"
                  }`}
                  style={{
                    animationDelay: `${index * 50}ms`,
                    animation: "fadeInUp 0.5s ease-out forwards",
                  }}
                >
                  <CardContent className="p-4">
                    {/* Template Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-white text-sm leading-tight">{template.name}</h3>
                          {template.isPremium && (
                            <Crown className="w-4 h-4 text-amber-400 flex-shrink-0" title="Premium Template" />
                          )}
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{template.description}</p>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {template.tags.slice(0, 3).map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-xs px-2 py-0.5 bg-slate-700/50 text-slate-300 border-0"
                        >
                          {tag}
                        </Badge>
                      ))}
                      {template.tags.length > 3 && (
                        <Badge
                          variant="secondary"
                          className="text-xs px-2 py-0.5 bg-slate-700/50 text-slate-300 border-0"
                        >
                          +{template.tags.length - 3}
                        </Badge>
                      )}
                    </div>

                    {/* Node Count */}
                    <div className="text-xs text-slate-500 mb-3">{template.nodes.length} genetic components</div>

                    {/* Expandable Details */}
                    {expandedTemplate === template.id && (
                      <div className="mb-3 p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
                        <h4 className="text-xs font-medium text-white mb-2">Genetic Components:</h4>
                        <div className="space-y-1">
                          {template.nodes.slice(0, 5).map((node: any, nodeIndex: number) => (
                            <div key={nodeIndex} className="flex items-center gap-2 text-xs">
                              <div
                                className={`w-2 h-2 rounded-full ${
                                  node.type === "geneticNode"
                                    ? "bg-purple-500"
                                    : node.type === "environmentNode"
                                      ? "bg-green-500"
                                      : "bg-pink-500"
                                }`}
                              />
                              <span className="text-slate-300">{node.data.label}</span>
                            </div>
                          ))}
                          {template.nodes.length > 5 && (
                            <div className="text-xs text-slate-500">+{template.nodes.length - 5} more components</div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpanded(template.id)}
                        className="flex-1 text-xs h-8 text-slate-400 hover:text-white hover:bg-slate-700/50"
                      >
                        {expandedTemplate === template.id ? (
                          <>
                            <ChevronUp className="w-3 h-3 mr-1" />
                            Less
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3 h-3 mr-1" />
                            Details
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleApplyTemplate(template)}
                        disabled={template.isPremium && !premiumManager.canUseFeature('premiumTraits')}
                        className={`flex-1 text-xs h-8 ${
                          template.isPremium && !premiumManager.canUseFeature('premiumTraits')
                            ? "bg-slate-700 text-slate-500 cursor-not-allowed hover:bg-slate-700"
                            : template.isPremium
                              ? "bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white"
                              : "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-600 text-white"
                        }`}
                      >
                        {template.isPremium && !premiumManager.canUseFeature('premiumTraits') ? (
                          <>
                            <Lock className="w-3 h-3 mr-1" />
                            Upgrade to Apply
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3 mr-1" />
                            Apply Template
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center mt-8">
              <Button
                onClick={handleLoadMore}
                disabled={isLoading}
                variant="outline"
                className="border-purple-500/30 hover:bg-purple-900/20 hover:border-purple-400/50 bg-transparent"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 mr-2" />
                    Load More Templates ({filteredTemplates.length - visibleCount} remaining)
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
