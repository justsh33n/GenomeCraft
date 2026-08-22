"use client"

import { motion } from "framer-motion"
import { GraduationCap, BookOpen, Award, Lightbulb, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EducationalWelcomeModalProps {
  isOpen: boolean
  onClose: () => void
  onStartLearning: () => void
}

export default function EducationalWelcomeModal({
  isOpen,
  onClose,
  onStartLearning,
}: EducationalWelcomeModalProps) {
  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="relative w-full max-w-3xl bg-gradient-to-br from-slate-900 via-green-900/20 to-slate-900 rounded-2xl border border-green-500/30 shadow-2xl shadow-green-500/20 p-8"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30">
            <GraduationCap className="text-white w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Welcome to Educational Mode!</h2>
          <p className="text-lg text-green-100/80 max-w-2xl mx-auto">
            A structured learning experience designed to teach you genetics and human development through interactive
            examples and comprehensive lessons.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <FeatureCard
            icon={<BookOpen className="w-6 h-6 text-green-400" />}
            title="Interactive Lessons"
            description="Step-by-step modules covering DNA basics, inheritance, traits, and development"
          />
          <FeatureCard
            icon={<Award className="w-6 h-6 text-yellow-400" />}
            title="Quizzes & Assessments"
            description="Test your knowledge with interactive quizzes and track your progress"
          />
          <FeatureCard
            icon={<Lightbulb className="w-6 h-6 text-purple-400" />}
            title="Real Examples"
            description="Create life examples to see how genetic and environmental factors interact"
          />
          <FeatureCard
            icon={<GraduationCap className="w-6 h-6 text-cyan-400" />}
            title="Curriculum-Aligned"
            description="Content designed to support biology and genetics education standards"
          />
        </div>

        <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 mb-6">
          <h3 className="text-green-300 font-semibold mb-2 flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            How to Get Started:
          </h3>
          <ol className="text-green-100 text-sm space-y-2">
            <li className="flex items-start gap-2">
              <span className="font-bold text-green-400">1.</span>
              <span>Start with the <strong>Learning Modules</strong> to understand genetics fundamentals</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-green-400">2.</span>
              <span>Create <strong>Learning Examples</strong> to see concepts in action</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-green-400">3.</span>
              <span>Use the <strong>Glossary</strong> to look up unfamiliar terms</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-green-400">4.</span>
              <span>Complete quizzes to earn certificates and track your learning progress</span>
            </li>
          </ol>
        </div>

        <div className="flex gap-3 justify-center">
          <Button
            onClick={onStartLearning}
            className="px-8 py-6 text-lg font-medium bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg"
          >
            <BookOpen className="w-5 h-5 mr-2" />
            Start Learning Modules
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            className="px-8 py-6 text-lg font-medium border-green-500/30 text-green-300 hover:bg-green-900/20"
          >
            Explore on My Own
          </Button>
        </div>

        <p className="text-xs text-green-400/60 text-center mt-4">
          💡 You can access learning modules anytime from the top menu
        </p>

        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 via-emerald-500 to-green-500" />
      </motion.div>
    </motion.div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-md rounded-xl p-4 border border-slate-700">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-slate-700/50">{icon}</div>
        <div>
          <h4 className="font-semibold text-white mb-1">{title}</h4>
          <p className="text-sm text-slate-400">{description}</p>
        </div>
      </div>
    </div>
  )
}
