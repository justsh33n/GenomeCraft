"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Microscope, Gamepad2, GraduationCap, ChevronRight, Dna } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ModeSelectionProps {
  onModeSelect: (mode: "scientist" | "fun" | "educational") => void
}

export default function ModeSelection({ onModeSelect }: ModeSelectionProps) {
  const [selectedMode, setSelectedMode] = useState<"scientist" | "fun" | "educational" | null>(null)

  const modes = [
    {
      id: "scientist" as const,
      title: "Scientist Mode",
      subtitle: "For Researchers & Professionals",
      description:
        "Advanced genetic modeling with scientific accuracy, detailed trait interactions, and research-based outcomes. Includes peer-reviewed references and complex inheritance patterns.",
      icon: <Microscope className="w-8 h-8" />,
      color: "from-blue-600 to-cyan-600",
      bgColor: "from-blue-900/40 to-cyan-900/40",
      borderColor: "border-blue-500/30",
      features: [
        "🎓 Interactive tutorial for new users",
        "Scientific accuracy & peer-reviewed data",
        "Complex genetic inheritance models",
        "Detailed phenotype-genotype correlations",
        "Research methodology explanations",
        "Statistical probability calculations",
      ],
    },
    {
      id: "fun" as const,
      title: "Fun Mode",
      subtitle: "Entertainment & Creativity",
      description:
        "The current gamified experience with achievements, coins, and interactive life simulation. Perfect for casual exploration and entertainment.",
      icon: <Gamepad2 className="w-8 h-8" />,
      color: "from-purple-600 to-fuchsia-600",
      bgColor: "from-purple-900/40 to-fuchsia-900/40",
      borderColor: "border-purple-500/30",
      features: [
        "Gamified experience with rewards",
        "Interactive life simulation",
        "Achievement system & daily objectives",
        "Shop with special traits",
        "Simplified, entertaining outcomes",
      ],
    },
    {
      id: "educational" as const,
      title: "Educational Mode",
      subtitle: "Learning & Understanding",
      description:
        "Structured learning experience with step-by-step explanations, educational content, and guided tutorials about genetics and human development.",
      icon: <GraduationCap className="w-8 h-8" />,
      color: "from-green-600 to-emerald-600",
      bgColor: "from-green-900/40 to-emerald-900/40",
      borderColor: "border-green-500/30",
      features: [
        "Step-by-step learning modules",
        "Detailed explanations & tutorials",
        "Interactive educational content",
        "Progress tracking & assessments",
        "Curriculum-aligned materials",
      ],
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-6xl overflow-hidden rounded-2xl"
      >
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"></div>
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full blur-3xl opacity-30"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-fuchsia-600 rounded-full blur-3xl opacity-30"></div>
          </div>
        </div>

        {/* Content */}
        <div className="relative p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-purple-500/30"
            >
              <Dna className="text-white w-8 h-8" />
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-center text-white mb-2"
            >
              Choose Your Experience
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-lg text-center text-purple-100/80 max-w-2xl mx-auto"
            >
              Select the mode that best fits your goals and expertise level
            </motion.p>
          </div>

          {/* Mode Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
          >
            {modes.map((mode, index) => (
              <motion.div
                key={mode.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className={`relative p-6 rounded-xl border ${mode.borderColor} bg-gradient-to-br ${mode.bgColor} backdrop-blur-md cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                  selectedMode === mode.id ? "ring-2 ring-white/50 scale-105" : ""
                }`}
                onClick={() => setSelectedMode(mode.id)}
              >
                {/* Selection indicator */}
                {selectedMode === mode.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center"
                  >
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </motion.div>
                )}

                {/* Icon */}
                <div
                  className={`w-16 h-16 rounded-xl bg-gradient-to-br ${mode.color} flex items-center justify-center mb-4 text-white shadow-lg`}
                >
                  {mode.icon}
                </div>

                {/* Title and subtitle */}
                <h3 className="text-xl font-bold text-white mb-1">{mode.title}</h3>
                <p className="text-sm text-purple-200/80 mb-3">{mode.subtitle}</p>

                {/* Description */}
                <p className="text-sm text-purple-100/70 mb-4 leading-relaxed">{mode.description}</p>

                {/* Features */}
                <div className="space-y-2">
                  {mode.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-white/60 mt-2 flex-shrink-0"></div>
                      <span className="text-xs text-purple-100/80">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Hover effect */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
              </motion.div>
            ))}
          </motion.div>

          {/* Continue Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="flex justify-center"
          >
            <Button
              onClick={() => selectedMode && onModeSelect(selectedMode)}
              disabled={!selectedMode}
              className={`px-8 py-6 text-lg font-medium rounded-xl shadow-lg transition-all hover:scale-105 ${
                selectedMode
                  ? "bg-gradient-to-r from-purple-500 to-fuchsia-600 hover:from-purple-600 hover:to-fuchsia-700 text-white shadow-purple-500/30 hover:shadow-purple-500/50"
                  : "bg-slate-700 text-slate-400 cursor-not-allowed"
              }`}
            >
              {selectedMode ? (
                <>
                  Continue with {modes.find((m) => m.id === selectedMode)?.title}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </>
              ) : (
                "Select a mode to continue"
              )}
            </Button>
          </motion.div>

          {/* Additional info */}
          <div className="text-center mt-6">
            <p className="text-xs text-purple-200/60">You can change modes later in the settings menu</p>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-20 h-20 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20 blur-xl"></div>
        <div className="absolute bottom-10 right-10 w-20 h-20 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 blur-xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-gradient-to-r from-purple-500/10 to-fuchsia-500/10 blur-3xl"></div>
      </motion.div>
    </motion.div>
  )
}
