"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  BookOpen,
  Award,
  Search,
  CheckCircle2,
  Circle,
  Lock,
  ChevronRight,
  ChevronLeft,
  Lightbulb,
  AlertTriangle,
  Info,
  Target,
  TrendingUp,
  Brain,
  GraduationCap,
  Star,
  Trophy,
  Zap,
  Clock,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import {
  learningModules,
  glossaryTerms,
  getModuleById,
  canAccessModule,
  type LearningModule,
  type LessonContent,
  type QuizQuestion,
  type EducationalProgress,
} from "@/lib/educational-content"
import { useToast } from "@/hooks/use-toast"

interface EducationalLearningPanelProps {
  onClose: () => void
  initialProgress?: EducationalProgress
  onProgressUpdate?: (progress: EducationalProgress) => void
}

export default function EducationalLearningPanel({
  onClose,
  initialProgress,
  onProgressUpdate,
}: EducationalLearningPanelProps) {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<"modules" | "glossary" | "progress">("modules")
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null)
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0)
  const [showQuiz, setShowQuiz] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [progress, setProgress] = useState<EducationalProgress>(
    initialProgress || {
      completedModules: [],
      moduleScores: {},
      totalQuizzesPassed: 0,
      currentStreak: 0,
      lastStudyDate: "",
      certificates: [],
    }
  )

  useEffect(() => {
    if (onProgressUpdate) {
      onProgressUpdate(progress)
    }
  }, [progress, onProgressUpdate])

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-900/30 text-green-300 border-green-500/50"
      case "intermediate":
        return "bg-yellow-900/30 text-yellow-300 border-yellow-500/50"
      case "advanced":
        return "bg-red-900/30 text-red-300 border-red-500/50"
      default:
        return "bg-gray-900/30 text-gray-300 border-gray-500/50"
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "genetics":
        return <Brain className="w-4 h-4" />
      case "inheritance":
        return <TrendingUp className="w-4 h-4" />
      case "traits":
        return <Star className="w-4 h-4" />
      case "environment":
        return <Target className="w-4 h-4" />
      case "development":
        return <GraduationCap className="w-4 h-4" />
      default:
        return <BookOpen className="w-4 h-4" />
    }
  }

  const handleStartModule = (module: LearningModule) => {
    if (!canAccessModule(module.id, progress.completedModules)) {
      toast({
        title: "Module Locked",
        description: "Complete prerequisite modules first!",
        variant: "destructive",
      })
      return
    }
    setSelectedModule(module)
    setCurrentLessonIndex(0)
    setShowQuiz(false)
    setQuizAnswers({})
    setQuizSubmitted(false)
  }

  const handleNextLesson = () => {
    if (selectedModule && currentLessonIndex < selectedModule.content.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1)
    } else {
      // Move to quiz
      setShowQuiz(true)
    }
  }

  const handlePreviousLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1)
    }
  }

  const handleQuizAnswer = (questionId: string, answerIndex: number) => {
    setQuizAnswers({ ...quizAnswers, [questionId]: answerIndex })
  }

  const handleSubmitQuiz = () => {
    if (!selectedModule) return

    const totalQuestions = selectedModule.quiz.length
    let correctAnswers = 0

    selectedModule.quiz.forEach((question) => {
      if (quizAnswers[question.id] === question.correctAnswer) {
        correctAnswers++
      }
    })

    const score = Math.round((correctAnswers / totalQuestions) * 100)
    const passed = score >= 70

    setQuizSubmitted(true)

    if (passed) {
      const updatedProgress = {
        ...progress,
        completedModules: [...progress.completedModules, selectedModule.id],
        moduleScores: { ...progress.moduleScores, [selectedModule.id]: score },
        totalQuizzesPassed: progress.totalQuizzesPassed + 1,
        lastStudyDate: new Date().toISOString(),
      }
      setProgress(updatedProgress)

      toast({
        title: "🎉 Module Complete!",
        description: `You scored ${score}% and passed the quiz!`,
      })
    } else {
      toast({
        title: "Keep Learning!",
        description: `You scored ${score}%. Review the material and try again!`,
        variant: "destructive",
      })
    }
  }

  const handleRetakeQuiz = () => {
    setQuizAnswers({})
    setQuizSubmitted(false)
    setShowQuiz(true)
  }

  const renderLessonContent = (content: LessonContent) => {
    switch (content.type) {
      case "text":
        return (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-lg text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-400" />
                {content.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300 leading-relaxed">{content.content}</p>
            </CardContent>
          </Card>
        )
      case "example":
        return (
          <Card className="bg-purple-900/20 border-purple-500/30">
            <CardHeader>
              <CardTitle className="text-lg text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" />
                {content.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-purple-200 mb-3">{content.content}</p>
              {content.points && (
                <ul className="space-y-2">
                  {content.points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-purple-100">
                      <ChevronRight className="w-4 h-4 text-purple-400 mt-1 flex-shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        )
      case "visual":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="bg-cyan-900/20 border-cyan-500/30 overflow-hidden">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3 mb-4">
                  <Info className="w-5 h-5 text-cyan-400 mt-1 flex-shrink-0" />
                  <p className="text-cyan-100 leading-relaxed">{content.content}</p>
                </div>
                {/* DNA Helix Animation */}
                <div className="relative h-32 bg-cyan-950/30 rounded-lg flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    {[...Array(8)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-12 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"
                        style={{ left: `${12 + i * 12}%` }}
                        animate={{
                          y: [0, -10, 0],
                          rotate: [0, 180, 360],
                        }}
                        transition={{
                          duration: 3,
                          delay: i * 0.2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                    ))}
                  </div>
                  <motion.div
                    className="relative z-10 text-cyan-300 text-sm font-semibold"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    DNA Structure
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )
      case "interactive":
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="bg-green-900/20 border-green-500/30">
              <CardHeader>
                <CardTitle className="text-lg text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-green-400" />
                  Interactive Example
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <pre className="text-green-100 whitespace-pre-wrap font-sans mb-4 bg-green-950/30 p-4 rounded-lg">
                    {content.content}
                  </pre>
                  {/* Interactive visualization */}
                  <div className="grid grid-cols-4 gap-2 p-4 bg-green-950/30 rounded-lg">
                    {['A', 'T', 'G', 'C'].map((nucleotide, i) => (
                      <motion.button
                        key={nucleotide}
                        className="p-3 bg-green-800/40 hover:bg-green-700/60 rounded-lg text-white font-bold text-lg border border-green-500/30 transition-colors"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        animate={{
                          boxShadow: [
                            '0 0 0px rgba(34, 197, 94, 0.5)',
                            '0 0 15px rgba(34, 197, 94, 0.8)',
                            '0 0 0px rgba(34, 197, 94, 0.5)',
                          ],
                        }}
                        transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
                      >
                        {nucleotide}
                      </motion.button>
                    ))}
                  </div>
                  <p className="text-xs text-green-300 mt-2 text-center">Click nucleotides to explore base pairing!</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )
      case "tip":
        return (
          <Card className="bg-yellow-900/20 border-yellow-500/30">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-yellow-300 mb-1">💡 Pro Tip</div>
                  <p className="text-yellow-100">{content.content}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      case "warning":
        return (
          <Card className="bg-red-900/20 border-red-500/30">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-red-300 mb-1">⚠️ Important Note</div>
                  <p className="text-red-100">{content.content}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      default:
        return null
    }
  }

  const renderModuleView = () => {
    if (!selectedModule) {
      return (
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">Learning Modules</h3>
            <Input
              placeholder="Search modules..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-xs bg-slate-800 border-slate-600"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {learningModules
              .filter(
                (module) =>
                  module.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  module.description.toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map((module) => {
                const isCompleted = progress.completedModules.includes(module.id)
                const isLocked = !canAccessModule(module.id, progress.completedModules)
                const score = progress.moduleScores[module.id]

                return (
                  <Card
                    key={module.id}
                    className={`bg-slate-800/50 border-slate-700 transition-all hover:scale-[1.02] cursor-pointer ${
                      isLocked ? "opacity-50" : ""
                    }`}
                    onClick={() => !isLocked && handleStartModule(module)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(module.category)}
                          <div>
                            <CardTitle className="text-lg text-white flex items-center gap-2">
                              {module.title}
                              {isCompleted && <CheckCircle2 className="w-5 h-5 text-green-400" />}
                              {isLocked && <Lock className="w-5 h-5 text-slate-500" />}
                            </CardTitle>
                            <CardDescription>{module.description}</CardDescription>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className={getDifficultyColor(module.difficulty)}>
                          {module.difficulty}
                        </Badge>
                        <Badge variant="outline" className="bg-slate-900/30 text-slate-300">
                          <Clock className="w-3 h-3 mr-1" />
                          {module.duration}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {isCompleted && score && (
                        <div className="mb-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-400">Your Score</span>
                            <span className="text-green-400 font-semibold">{score}%</span>
                          </div>
                          <Progress value={score} className="h-2" indicatorClassName="bg-green-500" />
                        </div>
                      )}
                      {module.prerequisites && module.prerequisites.length > 0 && (
                        <div className="text-xs text-slate-400 mt-2">
                          Requires: {module.prerequisites.map((p) => getModuleById(p)?.title).join(", ")}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
          </div>
        </div>
      )
    }

    if (showQuiz) {
      return (
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Award className="w-6 h-6 text-yellow-400" />
                Quiz: {selectedModule.title}
              </h3>
              <p className="text-slate-400 text-sm mt-1">Pass with 70% or higher to complete this module</p>
            </div>
            <Button variant="outline" onClick={() => setSelectedModule(null)}>
              <X className="w-4 h-4 mr-2" />
              Exit
            </Button>
          </div>

          <ScrollArea className="h-[60vh]">
            <div className="space-y-6 pr-4">
              {selectedModule.quiz.map((question, index) => {
                const userAnswer = quizAnswers[question.id]
                const isCorrect = userAnswer === question.correctAnswer
                const showFeedback = quizSubmitted

                return (
                  <Card
                    key={question.id}
                    className={`bg-slate-800/50 border-slate-700 ${
                      showFeedback ? (isCorrect ? "border-green-500/50" : "border-red-500/50") : ""
                    }`}
                  >
                    <CardHeader>
                      <CardTitle className="text-lg text-white">
                        Question {index + 1}: {question.question}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {question.options.map((option, optionIndex) => {
                          const isSelected = userAnswer === optionIndex
                          const isCorrectAnswer = optionIndex === question.correctAnswer

                          return (
                            <motion.button
                              key={optionIndex}
                              onClick={() => !quizSubmitted && handleQuizAnswer(question.id, optionIndex)}
                              disabled={quizSubmitted}
                              className={`w-full text-left p-3 rounded-lg border transition-all ${
                                quizSubmitted
                                  ? isCorrectAnswer
                                    ? "bg-green-900/30 border-green-500/50 text-green-200"
                                    : isSelected
                                      ? "bg-red-900/30 border-red-500/50 text-red-200"
                                      : "bg-slate-900/30 border-slate-700 text-slate-400"
                                  : isSelected
                                    ? "bg-purple-900/30 border-purple-500/50 text-white"
                                    : "bg-slate-900/30 border-slate-700 text-slate-300 hover:bg-slate-800/50 hover:border-slate-600"
                              }`}
                              whileHover={!quizSubmitted ? { scale: 1.02, x: 4 } : {}}
                              whileTap={!quizSubmitted ? { scale: 0.98 } : {}}
                            >
                              <div className="flex items-center gap-2">
                                {quizSubmitted ? (
                                  isCorrectAnswer ? (
                                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                                  ) : isSelected ? (
                                    <X className="w-5 h-5 text-red-400" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-slate-600" />
                                  )
                                ) : isSelected ? (
                                  <CheckCircle2 className="w-5 h-5 text-purple-400" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-600" />
                                )}
                                <span>{option}</span>
                              </div>
                            </motion.button>
                          )
                        })}
                      </div>
                      {showFeedback && (
                        <div className="mt-4 p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                          <div className="text-blue-300 text-sm font-semibold mb-1">Explanation:</div>
                          <div className="text-blue-100 text-sm">{question.explanation}</div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </ScrollArea>

          <div className="flex justify-between items-center bg-slate-800/30 p-4 rounded-lg">
            <Button variant="outline" onClick={() => setShowQuiz(false)} className="border-slate-600">
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back to Lessons
            </Button>
            <div className="flex items-center gap-3">
              <div className="text-sm text-slate-400">
                {Object.keys(quizAnswers).length} / {selectedModule.quiz.length} answered
              </div>
              {!quizSubmitted ? (
                <Button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(quizAnswers).length !== selectedModule.quiz.length}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed px-8 py-6 text-lg font-semibold shadow-lg"
                >
                  {Object.keys(quizAnswers).length === selectedModule.quiz.length ? (
                    <>
                      <Award className="w-5 h-5 mr-2" />
                      Submit Quiz
                    </>
                  ) : (
                    <>
                      Answer All Questions
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              ) : (
                <div className="flex gap-3">
                  <Button 
                    onClick={handleRetakeQuiz} 
                    variant="outline"
                    className="border-yellow-500/50 text-yellow-300 hover:bg-yellow-900/20"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Retake Quiz
                  </Button>
                  <Button
                    onClick={() => setSelectedModule(null)}
                    className="bg-gradient-to-r from-green-500 to-emerald-600"
                  >
                    Complete Module
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )
    }

    const currentContent = selectedModule.content[currentLessonIndex]
    const progressPercentage = ((currentLessonIndex + 1) / selectedModule.content.length) * 100

    return (
      <div className="flex flex-col h-full">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-white">{selectedModule.title}</h3>
              <p className="text-slate-400 text-sm mt-1">
                Lesson {currentLessonIndex + 1} of {selectedModule.content.length}
              </p>
            </div>
            <Button variant="outline" onClick={() => setSelectedModule(null)}>
              <X className="w-4 h-4 mr-2" />
              Exit
            </Button>
          </div>
          <Progress value={progressPercentage} className="h-2" indicatorClassName="bg-gradient-to-r from-green-500 to-emerald-500" />
        </div>

        <ScrollArea className="flex-1 p-6">
          <div className="space-y-6 max-w-3xl mx-auto">{renderLessonContent(currentContent)}</div>
        </ScrollArea>

        <div className="p-6 border-t border-slate-700 flex justify-between">
          <Button variant="outline" onClick={handlePreviousLesson} disabled={currentLessonIndex === 0}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          <Button onClick={handleNextLesson} className="bg-gradient-to-r from-purple-500 to-fuchsia-600">
            {currentLessonIndex === selectedModule.content.length - 1 ? "Take Quiz" : "Next"}
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    )
  }

  const renderGlossaryView = () => {
    const filteredTerms = glossaryTerms.filter(
      (term) =>
        term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
        term.definition.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">Genetics Glossary</h3>
          <Input
            placeholder="Search terms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-xs bg-slate-800 border-slate-600"
          />
        </div>

        <ScrollArea className="h-[70vh]">
          <div className="space-y-4 pr-4">
            {filteredTerms.map((term, index) => (
              <Card key={index} className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-cyan-400" />
                    {term.term}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300 mb-3">{term.definition}</p>
                  {term.examples && term.examples.length > 0 && (
                    <div className="mb-3">
                      <div className="text-sm font-semibold text-slate-400 mb-1">Examples:</div>
                      <ul className="space-y-1">
                        {term.examples.map((example, idx) => (
                          <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                            <ChevronRight className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {term.relatedTerms && term.relatedTerms.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs text-slate-400">Related:</span>
                      {term.relatedTerms.map((related, idx) => (
                        <Badge key={idx} variant="outline" className="bg-cyan-900/30 text-cyan-300 border-cyan-500/50">
                          {related}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>
    )
  }

  const renderProgressView = () => {
    const completionPercentage = Math.round((progress.completedModules.length / learningModules.length) * 100)
    const averageScore =
      Object.values(progress.moduleScores).reduce((a, b) => a + b, 0) / Object.values(progress.moduleScores).length || 0

    return (
      <div className="p-6 space-y-6">
        <h3 className="text-xl font-bold text-white">Your Learning Progress</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-purple-900/50 to-fuchsia-900/50 border-purple-500/30">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Modules Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white mb-2">
                {progress.completedModules.length} / {learningModules.length}
              </div>
              <Progress value={completionPercentage} className="h-2" indicatorClassName="bg-yellow-400" />
              <div className="text-sm text-purple-200 mt-2">{completionPercentage}% Complete</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 border-green-500/30">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-green-400" />
                Average Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white mb-2">{averageScore.toFixed(0)}%</div>
              <Progress value={averageScore} className="h-2" indicatorClassName="bg-green-400" />
              <div className="text-sm text-green-200 mt-2">{progress.totalQuizzesPassed} Quizzes Passed</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/50 to-cyan-900/50 border-blue-500/30">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                Learning Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white mb-2">{progress.currentStreak} days</div>
              <div className="text-sm text-blue-200 mt-2">
                {progress.lastStudyDate ? `Last study: ${new Date(progress.lastStudyDate).toLocaleDateString()}` : "Start learning today!"}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Completed Modules</CardTitle>
          </CardHeader>
          <CardContent>
            {progress.completedModules.length === 0 ? (
              <p className="text-slate-400">No modules completed yet. Start learning!</p>
            ) : (
              <div className="space-y-3">
                {progress.completedModules.map((moduleId) => {
                  const module = getModuleById(moduleId)
                  const score = progress.moduleScores[moduleId]
                  if (!module) return null

                  return (
                    <div key={moduleId} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                        <div>
                          <div className="text-white font-medium">{module.title}</div>
                          <div className="text-xs text-slate-400">{module.category}</div>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-green-900/30 text-green-300 border-green-500/50">
                        {score}%
                      </Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <motion.div
      className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-green-500/30 rounded-lg shadow-xl w-full max-w-6xl h-[90vh] flex flex-col"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-4 border-b border-green-500/20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Learning Lab</h2>
              <p className="text-sm text-slate-400">Interactive Genetics Education</p>
            </div>
          </div>
          <Button variant="ghost" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as any)} className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="mx-4 mt-4 bg-slate-800/70">
            <TabsTrigger value="modules">
              <BookOpen className="w-4 h-4 mr-2" />
              Learning Modules
            </TabsTrigger>
            <TabsTrigger value="glossary">
              <Search className="w-4 h-4 mr-2" />
              Glossary
            </TabsTrigger>
            <TabsTrigger value="progress">
              <Award className="w-4 h-4 mr-2" />
              Progress
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="modules" className="h-full m-0">
              {renderModuleView()}
            </TabsContent>
            <TabsContent value="glossary" className="h-full m-0">
              {renderGlossaryView()}
            </TabsContent>
            <TabsContent value="progress" className="h-full m-0">
              {renderProgressView()}
            </TabsContent>
          </div>
        </Tabs>
      </motion.div>
    </motion.div>
  )
}
