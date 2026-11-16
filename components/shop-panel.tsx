"use client"

import { useState } from "react"
import {
  X,
  Gift,
  Check,
  Lock,
  Sparkles,
  Dna,
  Palette,
  Zap,
  Star,
  Crown,
  Coins,
  CreditCard,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ModeShop from "@/components/mode-shop"
import { MODE_LABELS, type GameMode } from "@/lib/shop-catalog"

interface ShopPanelProps {
  coins: number
  mode: GameMode
  ownedItemIds: string[]
  onBuy: (itemId: string) => Promise<boolean> | void
  onClose: () => void
  refreshTime: string
  onUseItem?: (itemId: string, itemType: string) => void
}

// Update the shopItems array to include a premium flag for some items
const shopItems = [
  {
    id: "premium-traits",
    name: "Premium Genetic Traits",
    description: "Unlock 10 exclusive genetic traits for more diverse DNA combinations",
    cost: 200,
    icon: <Dna className="w-5 h-5 text-purple-400" />,
    category: "traits",
    premium: true, // Add this flag
    nodeType: "geneticNode",
  },
  {
    id: "rare-environments",
    name: "Rare Environmental Factors",
    description: "Add 8 unique environmental influences to your simulations",
    cost: 150,
    icon: <Palette className="w-5 h-5 text-green-400" />,
    category: "traits",
    nodeType: "environmentNode",
  },
  {
    id: "advanced-psychology",
    name: "Advanced Psychological Traits",
    description: "Unlock 12 complex psychological factors for deeper simulations",
    cost: 250,
    icon: <Sparkles className="w-5 h-5 text-pink-400" />,
    category: "traits",
    nodeType: "psychologicalNode",
  },
  {
    id: "celebrity-template",
    name: "Celebrity DNA Templates",
    description: "Explore DNA templates inspired by famous personalities",
    cost: 300,
    icon: <Star className="w-5 h-5 text-yellow-400" />,
    category: "templates",
    premium: true, // Add this flag
    nodeType: "template",
  },
  {
    id: "historical-template",
    name: "Historical Figures Pack",
    description: "Simulate lives based on historical geniuses and leaders",
    cost: 350,
    icon: <Crown className="w-5 h-5 text-amber-400" />,
    category: "templates",
    nodeType: "template",
  },
  {
    id: "future-template",
    name: "Future Human Templates",
    description: "Explore potential future human evolution paths",
    cost: 400,
    icon: <Zap className="w-5 h-5 text-cyan-400" />,
    category: "templates",
    nodeType: "template",
  },
  // Fun Mode Special Items
  {
    id: "luck-booster",
    name: "Lucky Charm Trait",
    description: "Increases positive outcome chances by 25%",
    cost: 300,
    icon: <Sparkles className="w-5 h-5 text-green-400" />,
    category: "boosters",
    nodeType: "geneticNode",
    special: true,
  },
  {
    id: "xp-multiplier",
    name: "XP Multiplier (1 hour)",
    description: "Double XP gains for the next hour of gameplay",
    cost: 150,
    icon: <Star className="w-5 h-5 text-gold-400" />,
    category: "boosters",
    consumable: true,
    duration: "1 hour",
  },
  {
    id: "coin-magnet",
    name: "Coin Magnet (30 min)",
    description: "Attract 50% more coins from all activities",
    cost: 100,
    icon: <Coins className="w-5 h-5 text-yellow-400" />,
    category: "boosters",
    consumable: true,
    duration: "30 minutes",
  },
  {
    id: "party-mode",
    name: "Party Mode Traits",
    description: "Unlock celebration and social traits for epic life events",
    cost: 250,
    icon: <Crown className="w-5 h-5 text-fuchsia-400" />,
    category: "traits",
    nodeType: "psychologicalNode",
    special: true,
  },
  {
    id: "genius-pack",
    name: "Genius Traits Bundle",
    description: "5 high-intelligence traits for creating brilliant lives",
    cost: 350,
    icon: <Crown className="w-5 h-5 text-blue-400" />,
    category: "traits",
    nodeType: "geneticNode",
    bundle: true,
  },
  {
    id: "daily-special",
    name: "Daily Special Trait",
    description: "Today's featured trait with unique bonuses - Changes daily!",
    cost: 75,
    icon: <Gift className="w-5 h-5 text-rainbow-400" />,
    category: "daily",
    nodeType: "geneticNode",
    daily: true,
  },
]

// Define additional trait nodes that can be added when using purchased items
const additionalTraits = {
  "premium-traits": [
    {
      id: "musical-aptitude",
      label: "Musical Aptitude",
      description: "Natural ability to understand and create music",
      value: 50,
      nodeType: "geneticNode",
    },
    {
      id: "linguistic-ability",
      label: "Linguistic Ability",
      description: "Genetic predisposition for language acquisition",
      value: 50,
      nodeType: "geneticNode",
    },
    {
      id: "spatial-awareness",
      label: "Spatial Awareness",
      description: "Ability to perceive spatial relationships",
      value: 50,
      nodeType: "geneticNode",
    },
  ],
  "rare-environments": [
    {
      id: "tech-exposure",
      label: "Technology Exposure",
      description: "Level of early exposure to technology",
      value: 50,
      nodeType: "environmentNode",
    },
    {
      id: "travel-experience",
      label: "Travel Experience",
      description: "Exposure to different cultures and environments",
      type: "select",
      options: ["Limited", "Moderate", "Extensive"],
      value: "Moderate",
      nodeType: "environmentNode",
    },
  ],
  "advanced-psychology": [
    {
      id: "resilience",
      label: "Resilience",
      description: "Ability to recover from difficulties",
      value: 50,
      nodeType: "psychologicalNode",
    },
    {
      id: "curiosity",
      label: "Curiosity",
      description: "Desire to learn and explore",
      value: 50,
      nodeType: "psychologicalNode",
    },
  ],
  "daily-special": [
    {
      id: "enhanced-creativity",
      label: "Enhanced Creativity",
      description: "Boosted creative thinking abilities",
      value: 75,
      nodeType: "geneticNode",
    },
  ],
  "luck-booster": [
    {
      id: "fortune-favored",
      label: "Fortune's Favor",
      description: "Luck seems to follow you everywhere",
      value: 85,
      nodeType: "geneticNode",
      special: true,
    },
  ],
  "party-mode": [
    {
      id: "social-magnetism",
      label: "Social Magnetism",
      description: "People are naturally drawn to your charisma",
      value: 90,
      nodeType: "psychologicalNode",
    },
    {
      id: "celebration-master",
      label: "Celebration Master",
      description: "You know how to make every moment special",
      value: 80,
      nodeType: "psychologicalNode",
    },
    {
      id: "joy-spreader",
      label: "Joy Spreader",
      description: "Your happiness is contagious",
      value: 85,
      nodeType: "psychologicalNode",
    },
  ],
  "genius-pack": [
    {
      id: "photographic-memory",
      label: "Photographic Memory",
      description: "Perfect recall of information and experiences",
      value: 95,
      nodeType: "geneticNode",
    },
    {
      id: "pattern-recognition",
      label: "Pattern Recognition",
      description: "Exceptional ability to identify complex patterns",
      value: 90,
      nodeType: "geneticNode",
    },
    {
      id: "rapid-learning",
      label: "Rapid Learning",
      description: "Master new skills at incredible speed",
      value: 88,
      nodeType: "geneticNode",
    },
    {
      id: "analytical-genius",
      label: "Analytical Genius",
      description: "Break down complex problems effortlessly",
      value: 92,
      nodeType: "geneticNode",
    },
    {
      id: "innovation-spark",
      label: "Innovation Spark",
      description: "Revolutionary ideas come naturally",
      value: 89,
      nodeType: "geneticNode",
    },
  ],
}

const SHOP_ORDER: GameMode[] = ["fun", "scientist", "educational"]

export default function ShopPanel({
  coins,
  mode,
  ownedItemIds: purchasedItems,
  onBuy,
  onClose,
  refreshTime,
  onUseItem = () => {},
}: ShopPanelProps) {
  const [activeShop, setActiveShop] = useState<GameMode>(mode)
  const { toast } = useToast()
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false)

  // Add a new function to handle premium purchases
  const handlePremiumPurchase = (itemId: string) => {
    // Show a toast message for demo purposes
    toast({
      title: "Premium Feature",
      description: "This is a premium item that requires a subscription.",
    })
  }

  const handlePurchase = (itemId: string, cost: number) => {
    if (coins >= cost) {
      void onBuy(itemId)
    } else {
      toast({
        title: "Insufficient Coins",
        description: "You need more coins to purchase this item",
        variant: "destructive",
      })
    }
  }

  const handleUseItem = (itemId: string) => {
    // Find the item in the shopItems array
    const item =
      shopItems.find((item) => item.id === itemId) ||
      (itemId === "daily-special" ? { id: "daily-special", nodeType: "geneticNode" } : null)

    if (item) {
      // Call the onUseItem callback with the item ID and node type
      onUseItem(itemId, item.nodeType)

      toast({
        title: "Item Added to Canvas",
        description: "Your purchased item has been added to the DNA canvas",
      })
    }
  }

  return (
    <motion.div
      className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-purple-500/30 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-4 border-b border-purple-500/20 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center">
              <Gift className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">DNA Shop</h2>
              <p className="text-xs text-slate-400">Shop refreshes {refreshTime}</p>
              {refreshTime && (
                <div className="text-xs text-yellow-300 mt-1 flex items-center">
                  <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 mr-1.5 animate-pulse"></span>
                  {refreshTime}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 bg-black/40 rounded-full flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="text-white font-medium">{coins}</span>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800/50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div role="tablist" aria-label="Choose a shop" className="grid grid-cols-3 gap-1 border-b border-purple-500/20 p-2">
          {SHOP_ORDER.map((shop) => (
            <button
              key={shop}
              type="button"
              role="tab"
              aria-selected={activeShop === shop}
              onClick={() => setActiveShop(shop)}
              className={`rounded-md px-2 py-1.5 text-sm font-medium transition-colors ${
                activeShop === shop ? "bg-purple-600 text-white" : "bg-slate-800/70 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {MODE_LABELS[shop].shop}
            </button>
          ))}
        </div>

        {activeShop !== "fun" ? (
          <ModeShop
            shop={activeShop}
            coins={coins}
            ownedItemIds={purchasedItems}
            onBuy={(itemId) => void onBuy(itemId)}
            onUse={(itemId, nodeType) => {
              onUseItem(itemId, nodeType)
              onClose()
            }}
          />
        ) : (
        <Tabs defaultValue="traits" className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 pt-4">
            <TabsList className="grid grid-cols-3 bg-slate-800/70">
              <TabsTrigger value="traits" className="flex items-center gap-1 data-[state=active]:bg-purple-900/50">
                <Dna className="w-4 h-4" /> Traits
              </TabsTrigger>
              <TabsTrigger value="boosters" className="flex items-center gap-1 data-[state=active]:bg-green-900/50">
                <Zap className="w-4 h-4" /> Boosters
              </TabsTrigger>
              <TabsTrigger value="templates" className="flex items-center gap-1 data-[state=active]:bg-fuchsia-900/50">
                <Star className="w-4 h-4" /> Premium
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-hidden">
            <ScrollArea
              className="h-[65vh] md:h-[70vh]"
              style={{ touchAction: "pan-y", WebkitOverflowScrolling: "touch" }}
              type="always"
            >
              <div className="px-4 py-2 pb-12">
                <TabsContent value="traits" className="mt-0 space-y-4 pr-2 block">
                  <div className="p-4 rounded-lg border border-yellow-500/30 bg-yellow-900/20 mb-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-yellow-600/50 flex items-center justify-center">
                          <Sparkles className="w-5 h-5 text-yellow-300" />
                        </div>
                        <h3 className="text-md font-medium text-yellow-100">Daily Special: Enhanced Creativity</h3>
                      </div>
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-black/40 rounded-full">
                        <Coins className="w-3.5 h-3.5 text-yellow-400" />
                        <span className="text-xs font-medium text-white">120</span>
                      </div>
                    </div>
                    <p className="text-sm text-yellow-200/70 mb-3">
                      Limited time offer! Boost your creativity trait with this special enhancement.
                    </p>
                    {purchasedItems.includes("daily-special") ? (
                      <div className="flex gap-2">
                        <Button className="flex-1 bg-green-600 hover:bg-green-700 cursor-default" disabled>
                          <Check className="w-4 h-4 mr-1" /> Purchased
                        </Button>
                        <Button
                          className="bg-blue-600 hover:bg-blue-700 px-3"
                          onClick={() => handleUseItem("daily-special")}
                        >
                          <ArrowRight className="w-4 h-4" />
                          <span className="sr-only">Use</span>
                        </Button>
                      </div>
                    ) : (
                      <Button
                        className="w-full bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700"
                        onClick={() => handlePurchase("daily-special", 120)}
                      >
                        Purchase Special
                      </Button>
                    )}
                  </div>

                  {/* Purchased Items Section */}
                  {purchasedItems.length > 0 && (
                    <div className="mb-8">
                      <div className="flex items-center gap-2 mb-3">
                        <Check className="w-5 h-5 text-green-500" />
                        <h3 className="text-lg font-medium text-white">Your Purchased Items</h3>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {shopItems
                          .filter((item) => purchasedItems.includes(item.id))
                          .map((item) => (
                            <motion.div
                              key={item.id}
                              className="p-4 rounded-lg border border-green-500/30 bg-green-900/20"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ duration: 0.3 }}
                            >
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-full bg-green-700/50 flex items-center justify-center">
                                    {item.icon}
                                  </div>
                                  <h3 className="text-md font-medium text-white">{item.name}</h3>
                                </div>
                                <div className="px-2 py-0.5 bg-green-900/60 rounded-full">
                                  <Check className="w-4 h-4 text-green-400" />
                                </div>
                              </div>
                              <p className="text-sm text-slate-300 mb-3">{item.description}</p>
                              <div className="flex gap-2">
                                <Button className="flex-1 bg-green-600 hover:bg-green-700 cursor-default" disabled>
                                  <Check className="w-4 h-4 mr-1" /> Purchased
                                </Button>
                                <Button
                                  className="bg-blue-600 hover:bg-blue-700 px-3"
                                  onClick={() => handleUseItem(item.id)}
                                  title="Add to DNA Canvas"
                                >
                                  <ArrowRight className="w-4 h-4" />
                                  <span className="sr-only">Use</span>
                                </Button>
                              </div>
                            </motion.div>
                          ))}
                        {purchasedItems.includes("daily-special") && (
                          <motion.div
                            className="p-4 rounded-lg border border-green-500/30 bg-green-900/20"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-green-700/50 flex items-center justify-center">
                                  <Sparkles className="w-5 h-5 text-yellow-300" />
                                </div>
                                <h3 className="text-md font-medium text-white">Enhanced Creativity</h3>
                              </div>
                              <div className="px-2 py-0.5 bg-green-900/60 rounded-full">
                                <Check className="w-4 h-4 text-green-400" />
                              </div>
                            </div>
                            <p className="text-sm text-slate-300 mb-3">
                              Boost your creativity trait with this special enhancement.
                            </p>
                            <div className="flex gap-2">
                              <Button className="flex-1 bg-green-600 hover:bg-green-700 cursor-default" disabled>
                                <Check className="w-4 h-4 mr-1" /> Purchased
                              </Button>
                              <Button
                                className="bg-blue-600 hover:bg-blue-700 px-3"
                                onClick={() => handleUseItem("daily-special")}
                                title="Add to DNA Canvas"
                              >
                                <ArrowRight className="w-4 h-4" />
                                <span className="sr-only">Use</span>
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mb-8">
                    <div className="flex items-center gap-2 mb-1">
                      <Gift className="w-5 h-5 text-purple-400" />
                      <h3 className="text-lg font-medium text-white">Available Traits</h3>
                    </div>
                    <p className="text-sm text-slate-400 mb-3">
                      Trait packs add new nodes to your sidebar. Once bought, use the arrow button to drop them on your
                      canvas.
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {shopItems
                        .filter((item) => item.category === "traits" && !purchasedItems.includes(item.id))
                        .map((item) => (
                          <motion.div
                            key={item.id}
                            className="p-4 rounded-lg border border-slate-700 bg-slate-800/50"
                            whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(139, 92, 246, 0.1)" }}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                                  {item.icon}
                                </div>
                                <h3 className="text-md font-medium text-white">{item.name}</h3>
                              </div>
                              {/* Cost chip is tinted by whether you can afford it */}
                              <div
                                className={`flex items-center gap-1 px-2 py-0.5 rounded-full border ${
                                  item.premium || coins >= item.cost
                                    ? "bg-black/40 border-yellow-500/40"
                                    : "bg-black/40 border-slate-600"
                                }`}
                              >
                                <Coins
                                  className={`w-3.5 h-3.5 ${
                                    item.premium || coins >= item.cost ? "text-yellow-400" : "text-slate-500"
                                  }`}
                                />
                                <span
                                  className={`text-xs font-medium ${
                                    item.premium || coins >= item.cost ? "text-white" : "text-slate-400"
                                  }`}
                                >
                                  {item.cost}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm text-slate-300 mb-3">{item.description}</p>
                            <Button
                              className={`w-full ${
                                item.premium
                                  ? "bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700"
                                  : coins >= item.cost
                                    ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                                    : "bg-slate-700 opacity-70 cursor-not-allowed"
                              }`}
                              onClick={() => {
                                if (item.premium) {
                                  handlePremiumPurchase(item.id)
                                } else if (coins >= item.cost) {
                                  handlePurchase(item.id, item.cost)
                                }
                              }}
                              disabled={!item.premium && coins < item.cost}
                            >
                              {item.premium ? (
                                <>
                                  <CreditCard className="w-4 h-4 mr-1" /> Premium
                                </>
                              ) : coins >= item.cost ? (
                                <>Buy for {item.cost} coins</>
                              ) : (
                                <>
                                  <Lock className="w-4 h-4 mr-1" /> Need {item.cost - coins} more coins
                                </>
                              )}
                            </Button>
                          </motion.div>
                        ))}
                    </div>
                  </div>

                  {/* Add a spacer div at the bottom to ensure content is scrollable to the end */}
                  <div className="h-16"></div>
                </TabsContent>

                {/* New Boosters Tab */}
                <TabsContent value="boosters" className="mt-0 space-y-4 pr-2">
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-green-400" />
                      Power-Ups & Boosters
                    </h3>
                    <p className="text-sm text-slate-400">
                      Temporary boosts and special effects to enhance your gameplay experience
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4 pb-6">
                    {shopItems
                      .filter((item) => item.category === "boosters")
                      .map((item) => (
                        <motion.div
                          key={item.id}
                          className={`p-4 rounded-lg border ${
                            item.special 
                              ? "border-yellow-500/50 bg-gradient-to-r from-yellow-900/20 to-amber-900/20" 
                              : "border-green-500/50 bg-gradient-to-r from-green-900/20 to-emerald-900/20"
                          }`}
                          whileHover={{ y: -2, scale: 1.02 }}
                          transition={{ type: "spring", damping: 20 }}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full ${
                                item.special 
                                  ? "bg-yellow-600/30 border-2 border-yellow-400/50" 
                                  : "bg-green-600/30 border-2 border-green-400/50"
                              } flex items-center justify-center`}>
                                {item.icon}
                              </div>
                              <div>
                                <h3 className="text-md font-medium text-white flex items-center gap-2">
                                  {item.name}
                                  {item.consumable && (
                                    <span className="text-xs bg-blue-900/50 px-2 py-0.5 rounded-full text-blue-300 border border-blue-500/30">
                                      {item.duration}
                                    </span>
                                  )}
                                </h3>
                                {item.special && (
                                  <div className="text-xs text-yellow-400 font-medium">⭐ Special Item</div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 px-3 py-1 bg-black/40 rounded-full">
                              <Coins className="w-4 h-4 text-yellow-400" />
                              <span className="text-sm font-medium text-white">{item.cost}</span>
                            </div>
                          </div>
                          <p className="text-sm text-slate-300 mb-4 leading-relaxed">{item.description}</p>
                          
                          {item.consumable && (
                            <div className="mb-3 p-2 bg-blue-900/20 rounded border border-blue-500/30">
                              <div className="text-xs text-blue-300 flex items-center gap-2">
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                <span>Consumable - Single use for {item.duration}</span>
                              </div>
                            </div>
                          )}
                          
                          <Button
                            className={`w-full font-medium ${
                              purchasedItems.includes(item.id)
                                ? "bg-green-600 hover:bg-green-700"
                                : coins >= item.cost
                                  ? item.special
                                    ? "bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 text-black font-bold"
                                    : "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                                  : "bg-slate-700 opacity-70 cursor-not-allowed"
                            }`}
                            onClick={() => {
                              if (purchasedItems.includes(item.id)) return
                              if (coins >= item.cost) {
                                handlePurchase(item.id, item.cost)
                                toast({
                                  title: item.consumable ? "Booster Activated!" : "Item Purchased!",
                                  description: item.consumable 
                                    ? `${item.name} is now active for ${item.duration}` 
                                    : `${item.name} has been added to your collection`,
                                })
                              }
                            }}
                            disabled={purchasedItems.includes(item.id) || coins < item.cost}
                          >
                            {purchasedItems.includes(item.id) ? (
                              <>
                                <Check className="w-4 h-4 mr-2" /> 
                                {item.consumable ? "Active" : "Owned"}
                              </>
                            ) : coins >= item.cost ? (
                              <>
                                {item.consumable ? "Activate" : "Purchase"}
                                {item.special && " ⭐"}
                              </>
                            ) : (
                              <>
                                <Lock className="w-4 h-4 mr-2" /> Insufficient Coins
                              </>
                            )}
                          </Button>
                        </motion.div>
                      ))}
                  </div>
                  
                  <div className="h-16"></div>
                </TabsContent>

                <TabsContent value="templates" className="mt-0 space-y-4 pr-2">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pb-6 mb-8">
                    {shopItems
                      .filter((item) => item.category === "templates")
                      .map((item) => (
                        <motion.div
                          key={item.id}
                          className="p-4 rounded-lg border border-slate-700 bg-slate-800/50"
                          whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(139, 92, 246, 0.1)" }}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                                {item.icon}
                              </div>
                              <h3 className="text-md font-medium text-white">{item.name}</h3>
                            </div>
                            <div className="flex items-center gap-1 px-2 py-0.5 bg-black/40 rounded-full">
                              <Coins className="w-3.5 h-3.5 text-yellow-400" />
                              <span className="text-xs font-medium text-white">{item.cost}</span>
                            </div>
                          </div>
                          <p className="text-sm text-slate-300 mb-3">{item.description}</p>
                          <Button
                            className={`w-full ${
                              purchasedItems.includes(item.id)
                                ? "bg-green-600 hover:bg-green-700"
                                : item.premium
                                  ? "bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700"
                                  : coins >= item.cost
                                    ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                                    : "bg-slate-700 opacity-70 cursor-not-allowed"
                            }`}
                            onClick={() => {
                              if (purchasedItems.includes(item.id)) return
                              if (item.premium) {
                                handlePremiumPurchase(item.id)
                              } else if (coins >= item.cost) {
                                handlePurchase(item.id, item.cost)
                              }
                            }}
                            disabled={purchasedItems.includes(item.id) || (!item.premium && coins < item.cost)}
                          >
                            {purchasedItems.includes(item.id) ? (
                              <>
                                <Check className="w-4 h-4 mr-1" /> Purchased
                              </>
                            ) : item.premium ? (
                              <>
                                <CreditCard className="w-4 h-4 mr-1" /> Premium
                              </>
                            ) : coins >= item.cost ? (
                              "Purchase"
                            ) : (
                              <>
                                <Lock className="w-4 h-4 mr-1" /> Insufficient Coins
                              </>
                            )}
                          </Button>
                        </motion.div>
                      ))}
                  </div>
                </TabsContent>
              </div>
            </ScrollArea>
          </div>
        </Tabs>
        )}

        <div className="p-4 border-t border-purple-500/20 flex justify-between items-center">
          <div className="text-xs text-slate-400">Coins and items are shared across every mode</div>
          <Button onClick={onClose} className="bg-slate-800 border-slate-700 hover:bg-slate-700">
            Close
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
