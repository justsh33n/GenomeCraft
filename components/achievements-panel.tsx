"use client"

import { X, Trophy, Medal, Star, Award, Target, Zap, Calendar, CheckCircle, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { motion } from "framer-motion"
import { Dna, Sparkles, Crown, Coins } from "lucide-react"
import { useRef } from "react"

interface AchievementsPanelProps {
  achievements: string[]
  dailyObjectives: Array<{
    id: string
    description: string
    completed: boolean
    reward: number
    progress?: number
    target?: number
    claimed?: boolean
  }>
  onCompleteObjective: (objectiveId: string) => void
  onClose: () => void
  refreshTime: string
}

const allAchievements = [
  {
    id: "first-node",
    name: "DNA Pioneer",
    description: "Add your first genetic trait",
    icon: <Dna className="w-5 h-5 text-purple-400" />,
    reward: "25 coins",
    rarity: "common",
  },
  {
    id: "first-connections",
    name: "Connected Thinker",
    description: "Create your first 5 connections",
    icon: <Zap className="w-5 h-5 text-blue-400" />,
    reward: "25 coins",
  },
  {
    id: "first-life",
    name: "Life Creator",
    description: "Generate your first life summary",
    icon: <Sparkles className="w-5 h-5 text-pink-400" />,
    reward: "25 coins",
  },
  {
    id: "dna-architect",
    name: "DNA Architect",
    description: "Create a complex DNA with 10 traits",
    icon: <Target className="w-5 h-5 text-green-400" />,
    reward: "50 coins",
  },
  {
    id: "master-creator",
    name: "Master Creator",
    description: "Generate 10 different lives",
    icon: <Award className="w-5 h-5 text-yellow-400" />,
    reward: "100 coins",
  },
  {
    id: "genius-dna",
    name: "Genius DNA",
    description: "Create a life with 90+ intelligence",
    icon: <Star className="w-5 h-5 text-amber-400" />,
    reward: "75 coins",
  },
  {
    id: "balanced-life",
    name: "Balanced Life",
    description: "Create a life with all stats above 70%",
    icon: <Medal className="w-5 h-5 text-cyan-400" />,
    reward: "150 coins",
  },
  {
    id: "template-master",
    name: "Template Master",
    description: "Use all available templates",
    icon: <Crown className="w-5 h-5 text-fuchsia-400" />,
    reward: "100 coins",
  },
  {
    id: "wealthy-life",
    name: "Wealthy Life",
    description: "Create a life with 95+ wealth score",
    icon: <Coins className="w-5 h-5 text-yellow-400" />,
    reward: "100 coins",
  },
  {
    id: "famous-life",
    name: "Famous Life",
    description: "Create a life with 90+ fame score",
    icon: <Star className="w-5 h-5 text-pink-400" />,
    reward: "75 coins",
  },
  {
    id: "happy-life",
    name: "Happy Life",
    description: "Create a life with 95+ happiness score",
    icon: <Sparkles className="w-5 h-5 text-amber-400" />,
    reward: "100 coins",
  },
  {
    id: "long-life",
    name: "Long Life",
    description: "Create a life with 90+ life expectancy",
    icon: <Award className="w-5 h-5 text-green-400" />,
    reward: "75 coins",
  },
  {
    id: "node-collector",
    name: "Node Collector",
    description: "Add 50 nodes to your canvas",
    icon: <Dna className="w-5 h-5 text-indigo-400" />,
    reward: "200 coins",
  },
  {
    id: "connection-master",
    name: "Connection Master",
    description: "Create 100 connections between nodes",
    icon: <Zap className="w-5 h-5 text-cyan-400" />,
    reward: "250 coins",
  },
  {
    id: "life-historian",
    name: "Life Historian",
    description: "Generate 25 different lives",
    icon: <Sparkles className="w-5 h-5 text-fuchsia-400" />,
    reward: "300 coins",
  },
  {
    id: "shop-enthusiast",
    name: "Shop Enthusiast",
    description: "Purchase 10 items from the shop",
    icon: <Coins className="w-5 h-5 text-amber-400" />,
    reward: "150 coins",
    rarity: "common",
  },
  // Fun Mode Specific Achievements
  {
    id: "streak-master",
    name: "Streak Master 🔥",
    description: "Maintain a 7-day login streak",
    icon: <Star className="w-5 h-5 text-orange-400" />,
    reward: "300 coins + 2x multiplier",
    rarity: "rare",
  },
  {
    id: "mini-game-champion",
    name: "Mini-Game Champion",
    description: "Score 50+ points in any mini-game",
    icon: <Trophy className="w-5 h-5 text-purple-400" />,
    reward: "100 coins",
    rarity: "uncommon",
  },
  {
    id: "reaction-collector",
    name: "Reaction Collector",
    description: "Collect 25 positive reactions",
    icon: <Sparkles className="w-5 h-5 text-pink-400" />,
    reward: "75 coins",
    rarity: "common",
  },
  {
    id: "celebration-king",
    name: "Celebration King 🎉",
    description: "Trigger 10 celebration animations",
    icon: <Crown className="w-5 h-5 text-gold-400" />,
    reward: "200 coins",
    rarity: "rare",
  },
  {
    id: "decision-speedster",
    name: "Decision Speedster",
    description: "Make 50 life decisions in one session",
    icon: <Zap className="w-5 h-5 text-blue-400" />,
    reward: "150 coins",
    rarity: "uncommon",
  },
  {
    id: "lucky-charm",
    name: "Lucky Charm 🍀",
    description: "Survive 5 high-risk decisions in a row",
    icon: <Medal className="w-5 h-5 text-green-400" />,
    reward: "250 coins",
    rarity: "rare",
  },
  {
    id: "social-butterfly",
    name: "Social Butterfly",
    description: "Achieve 95+ relationship score",
    icon: <Trophy className="w-5 h-5 text-pink-400" />,
    reward: "175 coins",
    rarity: "uncommon",
  },
  {
    id: "workaholic",
    name: "Workaholic",
    description: "Reach level 10 with career focus",
    icon: <Award className="w-5 h-5 text-blue-400" />,
    reward: "300 coins",
    rarity: "rare",
  },
  {
    id: "wellness-guru",
    name: "Wellness Guru",
    description: "Maintain 90+ health for 10 years",
    icon: <Medal className="w-5 h-5 text-green-400" />,
    reward: "200 coins",
    rarity: "uncommon",
  },
  {
    id: "legendary-life",
    name: "Legendary Life 👑",
    description: "Create a life with all stats above 90",
    icon: <Crown className="w-5 h-5 text-gold-400" />,
    reward: "500 coins + Special Badge",
    rarity: "legendary",
  },
  {
    id: "speed-runner",
    name: "Speed Runner",
    description: "Complete a full life simulation in under 5 minutes",
    icon: <Zap className="w-5 h-5 text-yellow-400" />,
    reward: "125 coins",
    rarity: "uncommon",
  },
  {
    id: "collector",
    name: "Trait Collector",
    description: "Use 100 different traits across all lives",
    icon: <Dna className="w-5 h-5 text-purple-400" />,
    reward: "400 coins",
    rarity: "rare",
  },
]

function formatTimeRemaining(refreshTime: string): string {
  // Parse the hours and minutes from the refreshTime string (format: "10h 30m")
  const match = refreshTime.match(/(\d+)h\s+(\d+)m/)
  if (!match) return refreshTime

  const hours = Number.parseInt(match[1], 10)
  const minutes = Number.parseInt(match[2], 10)

  // Format based on time remaining
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  } else if (minutes > 0) {
    return `${minutes} minutes`
  } else {
    return "less than a minute"
  }
}

export default function AchievementsPanel({
  achievements,
  dailyObjectives,
  onCompleteObjective,
  onClose,
  refreshTime,
}: AchievementsPanelProps) {
  const completedCount = achievements.length
  const totalCount = allAchievements.length
  const completionPercentage = Math.round((completedCount / totalCount) * 100)

  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // Function to scroll down a bit
  const scrollDown = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ top: 100, behavior: "smooth" })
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
        className="bg-slate-900 border border-purple-500/30 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-4 border-b border-purple-500/20 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Achievements</h2>
              <p className="text-xs text-slate-400">Track your progress and earn rewards</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800/50">
            <X className="w-5 h-5" />
          </button>
        </div>

        <Tabs defaultValue="daily" className="flex-1 flex flex-col">
          <div className="px-4 pt-4">
            <TabsList className="grid grid-cols-2 bg-slate-800/70">
              <TabsTrigger value="daily" className="flex items-center gap-1 data-[state=active]:bg-amber-900/50">
                <Calendar className="w-4 h-4" /> Daily Objectives
              </TabsTrigger>
              <TabsTrigger
                value="achievements"
                className="flex items-center gap-1 data-[state=active]:bg-purple-900/50"
              >
                <Trophy className="w-4 h-4" /> Achievements
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Scroll container */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto p-4"
            style={{ height: "400px", maxHeight: "50vh" }}
          >
            <TabsContent value="daily" className="mt-0 space-y-4 pb-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-md font-medium text-white">Daily Objectives</h3>
                <div className="text-xs text-yellow-300 flex items-center">
                  <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 mr-1.5 animate-pulse"></span>
                  Refreshes in {formatTimeRemaining(refreshTime)}
                </div>
              </div>

              <div className="space-y-3">
                {dailyObjectives.map((objective) => (
                  <motion.div
                    key={objective.id}
                    className={`p-4 rounded-lg border ${
                      objective.completed
                        ? "bg-gradient-to-br from-green-900/40 to-emerald-900/40 border-green-500/50"
                        : "bg-gradient-to-br from-amber-900/40 to-yellow-900/40 border-amber-500/50"
                    }`}
                    whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(245, 158, 11, 0.1)" }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-full ${
                          objective.completed
                            ? "bg-gradient-to-br from-green-500 to-emerald-600"
                            : "bg-gradient-to-br from-amber-500 to-yellow-600"
                        } flex items-center justify-center`}
                      >
                        {objective.completed ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <Calendar className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-md font-medium text-white">{objective.description}</h3>
                          <div className="flex items-center gap-1 px-2 py-0.5 bg-black/40 rounded-full">
                            <Coins className="w-3.5 h-3.5 text-yellow-400" />
                            <span className="text-xs font-medium text-white">{objective.reward}</span>
                          </div>
                        </div>

                        {objective.target && objective.target > 1 && (
                          <div className="mt-2">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-slate-400">Progress</span>
                              <span className="text-slate-300">
                                {objective.progress || 0}/{objective.target}
                              </span>
                            </div>
                            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full"
                                style={{ width: `${((objective.progress || 0) / objective.target) * 100}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <div className="mt-2 flex justify-between items-center">
                          <span className="text-xs text-amber-200">Complete this objective to earn coins</span>
                          {objective.completed && !objective.claimed ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs border-amber-500/50 bg-amber-900/30 hover:bg-amber-800/50"
                              onClick={() => onCompleteObjective(objective.id)}
                            >
                              Claim Reward
                            </Button>
                          ) : objective.completed && objective.claimed ? (
                            <span className="px-2 py-0.5 bg-green-900/50 rounded-full text-xs text-green-400">
                              Claimed
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="achievements" className="mt-0 pb-4">
              <div className="p-4 border-b border-purple-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-300">Progress</span>
                  <span className="text-sm text-slate-300">
                    {completedCount}/{totalCount} completed
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 mt-4">
                {allAchievements.map((achievement) => {
                  const isCompleted = achievements.includes(achievement.id)

                  return (
                    <motion.div
                      key={achievement.id}
                      className={`p-4 rounded-lg border ${
                        isCompleted
                          ? "bg-gradient-to-br from-purple-900/40 to-fuchsia-900/40 border-purple-500/50"
                          : "bg-slate-800/30 border-slate-700/50"
                      }`}
                      whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(139, 92, 246, 0.1)" }}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-full ${
                            isCompleted ? "bg-gradient-to-br from-purple-500 to-fuchsia-600" : "bg-slate-700"
                          } flex items-center justify-center`}
                        >
                          {achievement.icon}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-md font-medium text-white">{achievement.name}</h3>
                            {isCompleted && (
                              <div className="px-2 py-0.5 bg-green-900/50 rounded-full text-xs text-green-400">
                                Completed
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-slate-400 mt-1">{achievement.description}</p>
                          <div className="mt-2 text-xs text-amber-400 flex items-center gap-1">
                            <Coins className="w-3.5 h-3.5" />
                            <span>Reward: {achievement.reward}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </TabsContent>
          </div>

          {/* Scroll down button */}
          <div className="flex justify-center py-2">
            <button
              onClick={scrollDown}
              className="flex items-center gap-1 text-sm text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700/50 px-3 py-1 rounded-full"
            >
              Scroll Down <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </Tabs>

        <div className="p-4 border-t border-purple-500/20 flex justify-end">
          <Button
            onClick={onClose}
            className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
          >
            Close
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
