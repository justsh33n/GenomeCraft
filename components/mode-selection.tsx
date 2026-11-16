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
      // Internal id stays "scientist" so existing mode logic keeps working;
      // only the user-facing name changes.
      id: "scientist" as const,
      title: "Research Mode",
      subtitle: "Explore detailed genetic data",
      description:
        "Build models using real gene names, chromosome locations and effect sizes. You drag variants onto a canvas, connect them to outcomes and read the research terminology behind each one. An exploratory teaching simulation, not a validated research tool.",
      icon: <Microscope className="w-8 h-8" />,
      color: "from-blue-600 to-cyan-600",
      bgColor: "from-blue-900/40 to-cyan-900/40",
      borderColor: "border-blue-500/30",
      features: [
        "🎓 Interactive tutorial for new users",
        "Real gene names, rsIDs & chromosome locations",
        "Conceptual inheritance models",
        "Phenotype-genotype relationships explained",
        "Research terminology explained as you go",
        "Illustrative effect-size values",
      ],
    },
    {
      id: "fun" as const,
      title: "Fun Mode",
      subtitle: "Build a character and play out their life",
      description:
        "Pick traits in plain language, connect them, then generate a character and play through their life story. You make choices at each event and watch stats change, earning coins and achievements as you go.",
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
      subtitle: "Learn genetics step by step",
      description:
        "Work through short lessons with diagrams, then test yourself with a quiz and get a score. Trait names and explanations are written for learning, and your progress is tracked across modules.",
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
      className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center p-0 sm:p-4 bg-slate-950 sm:bg-black/60 sm:backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.95, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full sm:max-w-6xl h-full sm:h-auto rounded-none sm:rounded-2xl overflow-hidden"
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
        <div className="relative h-full sm:h-auto p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-0 sm:p-6 lg:p-8 sm:max-h-[95dvh] overflow-y-auto overscroll-contain">
          {/* Header */}
          <div className="text-center mb-5 sm:mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-purple-500/30"
            >
              <Dna className="text-white w-6 h-6 sm:w-8 sm:h-8" />
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl sm:text-3xl font-bold text-center text-white mb-2"
            >
              Choose Your Experience
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-base sm:text-lg text-center text-purple-100/80 max-w-2xl mx-auto"
            >
              Select the mode that best fits your goals and expertise level
            </motion.p>
          </div>

          {/* Mode Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 mb-4 sm:mb-8"
          >
            {modes.map((mode, index) => (
              <motion.div
                key={mode.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className={`group relative p-4 sm:p-6 rounded-xl border ${mode.borderColor} bg-gradient-to-br ${mode.bgColor} sm:backdrop-blur-md cursor-pointer transition-all duration-300 lg:hover:scale-105 hover:shadow-xl ${
                  selectedMode === mode.id ? "ring-2 ring-white/50 lg:scale-105" : ""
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

                {/* Icon (beside the title on phones, above it on larger screens) */}
                <div className="flex items-center gap-3 sm:block">
                  <div
                    className={`w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0 rounded-xl bg-gradient-to-br ${mode.color} flex items-center justify-center sm:mb-4 text-white shadow-lg`}
                  >
                    {mode.icon}
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-white mb-0.5 sm:mb-1">{mode.title}</h3>
                    <p className="text-sm text-purple-200/80 sm:mb-3">{mode.subtitle}</p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-purple-100/70 mt-3 sm:mt-0 mb-0 sm:mb-4 leading-relaxed line-clamp-3 sm:line-clamp-none">
                  {mode.description}
                </p>

                {/* Features (hidden on phones to keep the list short) */}
                <div className="hidden sm:block space-y-2">
                  {mode.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-white/60 mt-2 flex-shrink-0"></div>
                      <span className="text-xs text-purple-100/80">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Hover effect */}
                <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-white/5 to-transparent opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300"></div>
              </motion.div>
            ))}
          </motion.div>

          {/* Continue Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="flex justify-center sticky bottom-0 -mx-4 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-slate-900 sm:static sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent"
          >
            <Button
              onClick={() => selectedMode && onModeSelect(selectedMode)}
              disabled={!selectedMode}
              className={`w-full sm:w-auto px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg font-medium rounded-xl shadow-lg transition-all sm:hover:scale-105 ${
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
          <div className="hidden sm:block text-center mt-6">
            <p className="text-xs text-purple-200/60">You can change modes later in the settings menu</p>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="hidden sm:block absolute top-10 left-10 w-20 h-20 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20 blur-xl"></div>
        <div className="hidden sm:block absolute bottom-10 right-10 w-20 h-20 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 blur-xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-gradient-to-r from-purple-500/10 to-fuchsia-500/10 blur-3xl"></div>
      </motion.div>
    </motion.div>
  )
}
