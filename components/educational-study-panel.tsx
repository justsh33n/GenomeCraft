"use client"

import { motion } from "framer-motion"
import { X, BookOpen, Lightbulb, Target, HelpCircle, Sparkles, ChevronRight, Brain } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { EducationalInsight } from "@/lib/dynamic-education"

interface EducationalStudyPanelProps {
  onClose: () => void
  overview: string
  insights: EducationalInsight[]
  interactions: string[]
  studyQuestions: string[]
}

export default function EducationalStudyPanel({
  onClose,
  overview,
  insights,
  interactions,
  studyQuestions,
}: EducationalStudyPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-900 via-green-900/20 to-slate-900 border border-green-500/30 rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-green-500/20 flex justify-between items-center bg-gradient-to-r from-green-900/20 to-emerald-900/20">
          <div className="flex items-center gap-3">
            <motion.div
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <BookOpen className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h2 className="text-2xl font-bold text-white">Educational Study Guide</h2>
              <p className="text-green-300 text-sm">Learn from this example</p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-slate-800/50"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-6 max-w-5xl mx-auto">
            {/* Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-green-900/20 border-green-500/30 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-green-800/30 to-emerald-800/30">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Target className="w-5 h-5 text-green-400" />
                    What This Example Demonstrates
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-green-100 leading-relaxed text-lg">{overview}</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Detailed Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Brain className="w-6 h-6 text-cyan-400" />
                Deep Dive: Factor-by-Factor Analysis
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {insights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <Card className="bg-slate-800/50 border-slate-700 hover:border-cyan-500/50 transition-colors">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <motion.div
                              className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold"
                              whileHover={{ scale: 1.1, rotate: 360 }}
                              transition={{ duration: 0.5 }}
                            >
                              {index + 1}
                            </motion.div>
                            {insight.title}
                          </span>
                          <Badge variant="outline" className="bg-cyan-900/30 text-cyan-300 border-cyan-500/50">
                            Key Concept
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-slate-300 leading-relaxed">{insight.description}</p>

                        <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
                          <h4 className="font-semibold text-blue-300 mb-2 flex items-center gap-2">
                            <Lightbulb className="w-4 h-4" />
                            Key Learning Points:
                          </h4>
                          <ul className="space-y-2">
                            {insight.keyPoints.map((point, i) => (
                              <motion.li
                                key={i}
                                className="flex items-start gap-2 text-blue-100 text-sm"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 + index * 0.1 + i * 0.05 }}
                              >
                                <ChevronRight className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                                <span>{point}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-4">
                          <h4 className="font-semibold text-purple-300 mb-2 flex items-center gap-2">
                            <Sparkles className="w-4 h-4" />
                            Real-World Example:
                          </h4>
                          <p className="text-purple-100 text-sm leading-relaxed">{insight.realWorldExample}</p>
                        </div>

                        {insight.interactionEffect && (
                          <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
                            <h4 className="font-semibold text-green-300 mb-2 flex items-center gap-2">
                              <Target className="w-4 h-4" />
                              Interaction Effects:
                            </h4>
                            <p className="text-green-100 text-sm leading-relaxed">{insight.interactionEffect}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Interactions */}
            {interactions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="bg-gradient-to-br from-yellow-900/20 to-orange-900/20 border-yellow-500/30">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-yellow-400" />
                      How Factors Interact
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {interactions.map((interaction, index) => (
                      <motion.div
                        key={index}
                        className="flex items-start gap-3 p-3 bg-yellow-950/30 rounded-lg border border-yellow-500/20"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                      >
                        <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <ChevronRight className="w-4 h-4 text-yellow-400" />
                        </div>
                        <p className="text-yellow-100 text-sm leading-relaxed">{interaction}</p>
                      </motion.div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Study Questions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border-purple-500/30">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-purple-400" />
                    Critical Thinking Questions
                  </CardTitle>
                  <p className="text-purple-200 text-sm">Use these questions to deepen your understanding</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {studyQuestions.map((question, index) => (
                      <motion.div
                        key={index}
                        className="flex items-start gap-3 p-4 bg-purple-950/30 rounded-lg border border-purple-500/20 hover:border-purple-400/40 transition-colors"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        whileHover={{ x: 4 }}
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {index + 1}
                        </div>
                        <p className="text-purple-100 text-sm leading-relaxed pt-1">{question}</p>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Call to Action */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="text-center py-6"
            >
              <p className="text-slate-400 mb-4">Ready to explore more concepts?</p>
              <Button
                onClick={onClose}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-8 py-6 text-lg"
              >
                <BookOpen className="w-5 h-5 mr-2" />
                Continue Learning
              </Button>
            </motion.div>
          </div>
        </ScrollArea>
      </motion.div>
    </motion.div>
  )
}
