"use client"

import { useState, useEffect, useMemo } from "react"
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
  Layers,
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
import { LessonDiagram } from "@/components/educational/dna-diagrams"
import {
  LessonSection,
  Prose,
  Objectives,
  StatGrid,
  SourceLinks,
  Analogy,
  Misconception,
  Checkpoint,
} from "@/components/educational/learning-theme"
import FlashcardsPanel from "@/components/educational/flashcards-panel"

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
  const [activeTab, setActiveTab] = useState<"modules" | "flashcards" | "glossary" | "progress">("modules")
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null)
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0)
  const [showQuiz, setShowQuiz] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [quizResult, setQuizResult] = useState<{
    correct: number
    total: number
    score: number
    passed: boolean
    alreadyCompleted: boolean
  } | null>(null)
  /** Incremented on each retake; drives answer-order shuffling. */
  const [attempt, setAttempt] = useState(0)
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
    setQuizResult(null)
    setAttempt(0)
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
    // Guard against a repeated submission re-awarding progress.
    if (!selectedModule || quizSubmitted) return

    const totalQuestions = selectedModule.quiz.length
    let correctAnswers = 0

    selectedModule.quiz.forEach((question) => {
      if (quizAnswers[question.id] === question.correctAnswer) {
        correctAnswers++
      }
    })

    const score = Math.round((correctAnswers / totalQuestions) * 100)
    const passed = score >= 70
    const alreadyCompleted = progress.completedModules.includes(selectedModule.id)

    setQuizSubmitted(true)
    setQuizResult({ correct: correctAnswers, total: totalQuestions, score, passed, alreadyCompleted })

    if (passed) {
      const previousBest = progress.moduleScores[selectedModule.id] ?? 0

      // Only count the module and the quiz pass once. Retaking an already
      // passed module can improve the recorded score but must not inflate
      // completion counts or the quizzes-passed total.
      const updatedProgress = {
        ...progress,
        completedModules: alreadyCompleted
          ? progress.completedModules
          : [...progress.completedModules, selectedModule.id],
        moduleScores: { ...progress.moduleScores, [selectedModule.id]: Math.max(previousBest, score) },
        totalQuizzesPassed: alreadyCompleted ? progress.totalQuizzesPassed : progress.totalQuizzesPassed + 1,
        lastStudyDate: new Date().toISOString(),
      }
      setProgress(updatedProgress)

      toast({
        title: alreadyCompleted ? "✅ Quiz Passed Again!" : "🎉 Module Complete!",
        description: `You scored ${score}% (${correctAnswers} of ${totalQuestions} correct).`,
      })
    } else {
      toast({
        title: "Keep Learning!",
        description: `You scored ${score}% (${correctAnswers} of ${totalQuestions} correct). You need 70% to pass.`,
        variant: "destructive",
      })
    }
  }

  const handleRetakeQuiz = () => {
    setQuizAnswers({})
    setQuizSubmitted(false)
    setQuizResult(null)
    setShowQuiz(true)
    // Bumping the attempt reshuffles the answer order, so a retake tests
    // knowledge rather than memory of which position was correct.
    setAttempt((a) => a + 1)
  }

  /**
   * Display order for each question's options, fixed for the whole attempt.
   * The first attempt keeps the authored order; retakes are shuffled with a
   * seeded generator so the order is stable across re-renders.
   */
  const optionOrders = useMemo(() => {
    const orders: Record<string, number[]> = {}
    if (!selectedModule) return orders

    selectedModule.quiz.forEach((question, questionIndex) => {
      const indices = question.options.map((_, i) => i)

      if (attempt > 0) {
        let seed = attempt * 7919 + questionIndex * 104729 + 1
        const next = () => {
          seed = (seed * 1103515245 + 12345) & 0x7fffffff
          return seed / 0x7fffffff
        }
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1))
          ;[indices[i], indices[j]] = [indices[j], indices[i]]
        }
      }

      orders[question.id] = indices
    })

    return orders
  }, [selectedModule, attempt])

  // Compact summary shown under a lesson block when the content defines one.
  const renderKeyTakeaway = (content: LessonContent) => {
    if (!content.keyTakeaway) return null
    return (
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] p-4">
        <Target className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
        <div>
          <div className="text-sm font-semibold text-emerald-300 mb-0.5">Key takeaway</div>
          <p className="text-sm text-emerald-50/90 leading-relaxed">{content.keyTakeaway}</p>
        </div>
      </div>
    )
  }

  // Lesson copy uses blank lines as paragraph breaks.
  const paragraphs = (text: string) =>
    text
      .split("\n\n")
      .map((p) => p.trim())
      .filter(Boolean)

  const renderBody = (text: string) => (
    <Prose>
      {paragraphs(text).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </Prose>
  )

  /** Lays text beside a diagram on wide screens, stacked on narrow ones. */
  const withDiagram = (body: React.ReactNode, diagram?: LessonContent["diagram"]) => {
    if (!diagram) return body
    return (
      <div className="grid gap-6 lg:grid-cols-5 lg:items-start">
        <div className="lg:col-span-3 min-w-0">{body}</div>
        <div className="lg:col-span-2 min-w-0 rounded-xl border border-slate-700/60 bg-slate-950/40 p-4">
          <LessonDiagram name={diagram} />
        </div>
      </div>
    )
  }

  const renderLessonContent = (content: LessonContent) => {
    switch (content.type) {
      case "objectives":
        return (
          <LessonSection
            accent="teal"
            eyebrow="Lesson overview"
            title={content.title}
            icon={<Target className="w-5 h-5" />}
          >
            {renderBody(content.content)}
            {content.objectives && (
              <div className="mt-6">
                <Objectives items={content.objectives} />
              </div>
            )}
          </LessonSection>
        )

      case "data":
        return (
          <LessonSection
            accent="violet"
            eyebrow="Key figures"
            title={content.title}
            icon={<TrendingUp className="w-5 h-5" />}
          >
            {renderBody(content.content)}
            {content.stats && (
              <div className="mt-6">
                <StatGrid stats={content.stats} />
              </div>
            )}
            {renderKeyTakeaway(content)}
          </LessonSection>
        )

      case "sources":
        return (
          <LessonSection
            accent="teal"
            eyebrow="Further reading"
            title={content.title}
            icon={<BookOpen className="w-5 h-5" />}
          >
            {renderBody(content.content)}
            {content.links && (
              <div className="mt-5">
                <SourceLinks links={content.links} />
              </div>
            )}
          </LessonSection>
        )

      case "checkpoint":
        return content.checkpoint ? <Checkpoint {...content.checkpoint} /> : null

      case "analogy":
        return <Analogy>{content.content}</Analogy>

      case "misconception":
        return (
          <LessonSection
            accent="rose"
            eyebrow={content.title ? "Common misconceptions" : undefined}
            title={content.title}
            icon={content.title ? <AlertTriangle className="w-5 h-5" /> : undefined}
          >
            {content.content && <div className="mb-5">{renderBody(content.content)}</div>}
            {content.myth && content.reality && <Misconception myth={content.myth} reality={content.reality} />}
          </LessonSection>
        )

      case "text":
        return (
          <LessonSection
            accent="slate"
            title={content.title}
            icon={content.title ? <BookOpen className="w-5 h-5" /> : undefined}
          >
            {withDiagram(renderBody(content.content), content.diagram)}
            {renderKeyTakeaway(content)}
          </LessonSection>
        )

      case "example":
        return (
          <LessonSection
            accent="violet"
            eyebrow="Worked example"
            title={content.title}
            icon={<Star className="w-5 h-5" />}
          >
            {withDiagram(
              <>
                {renderBody(content.content)}
                {content.points && (
                  <ul className="space-y-2.5 mt-4">
                    {content.points.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <ChevronRight className="w-4 h-4 text-violet-400 mt-1 flex-shrink-0" />
                        <span className="text-[15px] leading-relaxed text-slate-300">{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>,
              content.diagram,
            )}
            {renderKeyTakeaway(content)}
          </LessonSection>
        )
      case "visual":
        return (
          <LessonSection accent="teal" eyebrow="Structure" title={content.title} icon={<Info className="w-5 h-5" />}>
            {content.diagram ? (
              withDiagram(renderBody(content.content), content.diagram)
            ) : (
              <>
                {renderBody(content.content)}
                {/* Decorative fallback for visual blocks that have no diagram yet */}
                <div className="relative h-32 bg-slate-950/40 rounded-xl flex items-center justify-center overflow-hidden mt-4 border border-slate-700/60">
                  <div className="absolute inset-0 flex items-center justify-center">
                    {[...Array(8)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-12 bg-gradient-to-b from-teal-400 to-sky-500 rounded-full"
                        style={{ left: `${12 + i * 12}%` }}
                        animate={{ y: [0, -10, 0], rotate: [0, 180, 360] }}
                        transition={{ duration: 3, delay: i * 0.2, repeat: Infinity, ease: "easeInOut" }}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
            {renderKeyTakeaway(content)}
          </LessonSection>
        )

      case "interactive":
        return (
          <LessonSection
            accent="emerald"
            eyebrow="Try it yourself"
            title={content.title || "Interactive example"}
            icon={<Zap className="w-5 h-5" />}
          >
            <pre className="text-[15px] leading-relaxed text-emerald-50/90 whitespace-pre-wrap font-sans mb-4 bg-slate-950/50 border border-emerald-500/20 p-4 rounded-xl">
              {content.content}
            </pre>
            <div className="grid grid-cols-4 gap-2">
              {["A", "T", "G", "C"].map((nucleotide) => (
                <div
                  key={nucleotide}
                  className="py-3 bg-slate-950/50 rounded-xl text-white font-semibold text-lg border border-emerald-500/25 text-center"
                >
                  {nucleotide}
                </div>
              ))}
            </div>
            {renderKeyTakeaway(content)}
          </LessonSection>
        )

      case "tip":
        return (
          <LessonSection
            accent="amber"
            eyebrow="Before you move on"
            title={content.title}
            icon={content.title ? <Lightbulb className="w-5 h-5" /> : undefined}
          >
            {!content.title && (
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-5 h-5 text-amber-400" />
                <span className="font-semibold text-amber-200">Tip</span>
              </div>
            )}
            {renderBody(content.content)}
            {renderKeyTakeaway(content)}
          </LessonSection>
        )
      case "warning":
        return (
          <LessonSection
            accent="rose"
            eyebrow="Important"
            title={content.title}
            icon={content.title ? <AlertTriangle className="w-5 h-5" /> : undefined}
          >
            {!content.title && (
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
                <span className="font-semibold text-rose-200">Important note</span>
              </div>
            )}
            {renderBody(content.content)}
            {renderKeyTakeaway(content)}
          </LessonSection>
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
      const answeredCount = Object.keys(quizAnswers).length
      const totalQuestions = selectedModule.quiz.length
      const allAnswered = answeredCount === totalQuestions

      return (
        <div className="flex flex-col h-full min-h-0">
          {/* Fixed header */}
          <div className="flex-shrink-0 p-6 pb-4 space-y-4 border-b border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Award className="w-6 h-6 text-yellow-400 flex-shrink-0" />
                  <span className="truncate">Quiz: {selectedModule.title}</span>
                </h3>
                <p className="text-slate-400 text-sm mt-1">
                  {attempt > 0 && !quizSubmitted
                    ? `Attempt ${attempt + 1}. Answer order has been shuffled. You need 70% to pass.`
                    : "Answer every question, then press Finish. You need 70% to pass."}
                </p>
              </div>
              <Button variant="outline" onClick={() => setSelectedModule(null)} className="flex-shrink-0">
                <X className="w-4 h-4 mr-2" />
                Exit
              </Button>
            </div>

            {!quizSubmitted && (
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-400">
                    {answeredCount} of {totalQuestions} answered
                  </span>
                  <span className="text-slate-400">{Math.round((answeredCount / totalQuestions) * 100)}%</span>
                </div>
                <Progress
                  value={(answeredCount / totalQuestions) * 100}
                  className="h-2"
                  indicatorClassName="bg-gradient-to-r from-green-500 to-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Scrollable questions */}
          <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
          {/* Score summary, shown after submitting */}
          {quizSubmitted && quizResult && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
              <Card
                className={
                  quizResult.passed
                    ? "bg-green-900/20 border-green-500/50"
                    : "bg-red-900/20 border-red-500/50"
                }
              >
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div
                      className={`w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 ${
                        quizResult.passed ? "bg-green-500/20" : "bg-red-500/20"
                      }`}
                    >
                      {quizResult.passed ? (
                        <Trophy className="w-8 h-8 text-green-400" />
                      ) : (
                        <AlertTriangle className="w-8 h-8 text-red-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span
                          className={`text-3xl font-bold ${quizResult.passed ? "text-green-300" : "text-red-300"}`}
                        >
                          {quizResult.score}%
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            quizResult.passed
                              ? "bg-green-900/30 text-green-300 border-green-500/50"
                              : "bg-red-900/30 text-red-300 border-red-500/50"
                          }
                        >
                          {quizResult.passed ? "PASSED" : "NOT PASSED"}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-300 mt-1">
                        You answered <span className="font-semibold text-white">{quizResult.correct}</span> of{" "}
                        <span className="font-semibold text-white">{quizResult.total}</span> questions correctly.
                        {quizResult.passed
                          ? " Passing score is 70%."
                          : " You need 70% to complete this module \u2014 review the explanations below and try again."}
                      </p>
                      {quizResult.passed && quizResult.alreadyCompleted && (
                        <p className="text-xs text-slate-400 mt-1">
                          You had already completed this module, so your best score is kept.
                        </p>
                      )}
                    </div>
                  </div>

                  <Progress
                    value={quizResult.score}
                    className="h-2 mt-4"
                    indicatorClassName={quizResult.passed ? "bg-green-500" : "bg-red-500"}
                  />
                </CardContent>
              </Card>
            </motion.div>
          )}

          <div className="space-y-6">
              {selectedModule.quiz.map((question, index) => {
                const userAnswer = quizAnswers[question.id]
                const isCorrect = userAnswer === question.correctAnswer
                const showFeedback = quizSubmitted
                const order = optionOrders[question.id] ?? question.options.map((_, i) => i)

                return (
                  <Card
                    key={question.id}
                    className={`bg-slate-800/50 border-slate-700 ${
                      showFeedback ? (isCorrect ? "border-green-500/50" : "border-red-500/50") : ""
                    }`}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-medium text-slate-400">
                          Question {index + 1} of {selectedModule.quiz.length}
                        </span>
                        {showFeedback ? (
                          <Badge
                            variant="outline"
                            className={
                              isCorrect
                                ? "bg-green-900/30 text-green-300 border-green-500/50"
                                : "bg-red-900/30 text-red-300 border-red-500/50"
                            }
                          >
                            {isCorrect ? "Correct" : "Incorrect"}
                          </Badge>
                        ) : (
                          userAnswer === undefined && (
                            <Badge variant="outline" className="bg-slate-900/40 text-slate-400 border-slate-600">
                              Unanswered
                            </Badge>
                          )
                        )}
                      </div>
                      <CardTitle className="text-lg text-white">{question.question}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {/* Options are rendered in the attempt's display order, but
                            always stored and scored by their original index. */}
                        {order.map((optionIndex) => {
                          const option = question.options[optionIndex]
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
                              whileHover={!quizSubmitted ? { scale: 1.01, x: 3 } : {}}
                              whileTap={!quizSubmitted ? { scale: 0.99 } : {}}
                            >
                              <div className="flex items-center gap-2">
                                {quizSubmitted ? (
                                  isCorrectAnswer ? (
                                    <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                                  ) : isSelected ? (
                                    <X className="w-5 h-5 text-red-400 flex-shrink-0" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-slate-600 flex-shrink-0" />
                                  )
                                ) : isSelected ? (
                                  <CheckCircle2 className="w-5 h-5 text-purple-400 flex-shrink-0" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-600 flex-shrink-0" />
                                )}
                                <span>{option}</span>
                              </div>
                            </motion.button>
                          )
                        })}
                      </div>
                      {showFeedback && (
                        <div className="mt-4 p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                          <div className="text-blue-300 text-sm font-semibold mb-1">Explanation</div>
                          <div className="text-blue-100 text-sm leading-relaxed">{question.explanation}</div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
          </div>
          </div>

          {/* Sticky action bar. Always visible so the Finish button can never
              be scrolled out of reach. */}
          <div className="flex-shrink-0 border-t border-slate-700 bg-slate-900/95 backdrop-blur-sm p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <Button variant="outline" onClick={() => setShowQuiz(false)} className="border-slate-600 sm:w-auto">
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back to Lessons
              </Button>

              {!quizSubmitted ? (
                <div className="flex items-center gap-3 justify-end">
                  <span className="text-sm text-slate-400 hidden sm:block">
                    {allAnswered ? "All questions answered" : `${totalQuestions - answeredCount} left to answer`}
                  </span>
                  <Button
                    onClick={handleSubmitQuiz}
                    disabled={!allAnswered}
                    title={allAnswered ? "Submit and see your score" : "Answer every question first"}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed px-6 py-5 text-base font-semibold shadow-lg"
                  >
                    <Award className="w-5 h-5 mr-2" />
                    {allAnswered ? "Finish & Check Answers" : `Finish (${answeredCount}/${totalQuestions})`}
                  </Button>
                </div>
              ) : quizResult?.passed ? (
                <div className="flex flex-wrap gap-3 justify-end">
                  <Button
                    onClick={handleRetakeQuiz}
                    variant="outline"
                    className="border-slate-600 text-slate-300 hover:bg-slate-800"
                  >
                    Try for a higher score
                  </Button>
                  <Button onClick={() => setSelectedModule(null)} className="bg-gradient-to-r from-green-500 to-emerald-600">
                    Continue
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              ) : (
                // Below 70% the module stays locked. Retaking is the only way on.
                <div className="flex items-center gap-3 justify-end">
                  <span className="text-sm text-amber-300/90 hidden sm:block">Module locked until you reach 70%</span>
                  <Button
                    onClick={handleRetakeQuiz}
                    className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 px-6 py-5 text-base font-semibold shadow-lg"
                  >
                    Retake Full Quiz
                    <ChevronRight className="w-4 h-4 ml-2" />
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
          <div className="space-y-6 max-w-5xl mx-auto pb-4">{renderLessonContent(currentContent)}</div>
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
            <TabsTrigger value="flashcards">
              <Layers className="w-4 h-4 mr-2" />
              Flashcards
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
            <TabsContent value="flashcards" className="h-full m-0">
              <FlashcardsPanel />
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
