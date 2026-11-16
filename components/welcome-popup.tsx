"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Dna, Brain, Leaf, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { hasSeenWelcome, markWelcomeAsSeen } from "@/lib/welcome-state"
import { useDevice } from "@/hooks/use-device"

interface WelcomePopupProps {
  onComplete: () => void
}

export default function WelcomePopup({ onComplete }: WelcomePopupProps) {
  const [isOpen, setIsOpen] = useState(false)
  const lite = useDevice().device !== "desktop"

  useEffect(() => {
    // Always show welcome screen on fresh session
    // Show popup after a short delay
    const timer = setTimeout(() => setIsOpen(true), 500)
    return () => clearTimeout(timer)
  }, [])

  const handleClose = () => {
    setIsOpen(false)
    // Save to localStorage to prevent showing on future visits
    markWelcomeAsSeen()
    // Trigger the mode selection
    onComplete()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center p-0 sm:p-4 bg-slate-950 sm:bg-black/60 sm:backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={lite ? false : { scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={lite ? { opacity: 0 } : { scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full sm:max-w-2xl h-full sm:h-auto overflow-hidden rounded-none sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Animated background (static gradient on phones and tablets to keep it smooth) */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900/80 to-slate-900">
              {lite && (
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[radial-gradient(circle_at_85%_5%,rgba(168,85,247,0.35),transparent_45%),radial-gradient(circle_at_10%_95%,rgba(217,70,239,0.3),transparent_45%)]"
                />
              )}
              <div className={lite ? "hidden" : "absolute inset-0"}>
                <motion.div
                  className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500 rounded-full blur-3xl"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.15, 0.25, 0.15],
                  }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                  className="absolute -bottom-40 -left-40 w-96 h-96 bg-fuchsia-500 rounded-full blur-3xl"
                  animate={{
                    scale: [1.2, 1, 1.2],
                    opacity: [0.2, 0.3, 0.2],
                  }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                />
                <motion.div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full blur-3xl"
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.1, 0.2, 0.1],
                  }}
                  transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                />
              </div>
              {/* Floating particles */}
              {(lite ? [] : [...Array(15)]).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-white rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    y: [0, -30, 0],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 3 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                  }}
                />
              ))}
            </div>

            {/* Content */}
            <div className="relative h-full sm:h-auto p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-8 sm:max-h-[92dvh] overflow-y-auto overscroll-contain flex flex-col">
              <div className="my-auto">
              {/* Close button */}
              <button
                onClick={handleClose}
                aria-label="Close welcome"
                className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 p-2 sm:p-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X size={20} />
              </button>

              {/* Logo and title */}
              <div className="flex flex-col items-center mb-6">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
                  className="relative w-20 h-20 mb-4"
                >
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-2xl">
                    <motion.span
                      className="text-white font-bold text-2xl"
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      GC
                    </motion.span>
                  </div>
                  <motion.div
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-400 to-fuchsia-500 blur-md"
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </motion.div>
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                  className="text-2xl sm:text-4xl font-bold text-center text-white mb-2"
                >
                  <motion.span
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    Welcome to{" "}
                  </motion.span>
                  <motion.span
                    className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    GenomeCraft
                  </motion.span>
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-base sm:text-lg text-center text-purple-100/80 max-w-lg"
                >
                  Design unique individuals by combining genetic, environmental, and psychological traits
                </motion.p>
              </div>

              {/* Features */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8"
              >
                <FeatureCard
                  icon={<Dna className="text-purple-300" />}
                  title="Genetic Traits"
                  description="Explore hereditary characteristics that form the foundation of an individual"
                  delay={0.6}
                />
                <FeatureCard
                  icon={<Leaf className="text-green-300" />}
                  title="Environmental Factors"
                  description="Discover how surroundings and experiences shape development"
                  delay={0.7}
                />
                <FeatureCard
                  icon={<Brain className="text-pink-300" />}
                  title="Psychological Aspects"
                  description="Understand the mental and emotional dimensions of personality"
                  delay={0.8}
                />
              </motion.div>

              {/* Get started button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="flex justify-center"
              >
                <Button
                  onClick={handleClose}
                  className="px-8 py-6 text-lg font-medium rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-600 hover:from-purple-600 hover:to-fuchsia-700 text-white shadow-lg shadow-purple-500/30 transition-all hover:shadow-purple-500/50 sm:hover:scale-105"
                >
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Creating
                </Button>
              </motion.div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute top-10 left-10 w-20 h-20 rounded-full bg-gradient-to-r from-purple-500/20 to-fuchsia-500/20 blur-xl hidden sm:block"></div>
            <div className="absolute bottom-10 right-10 w-20 h-20 rounded-full bg-gradient-to-r from-fuchsia-500/20 to-pink-500/20 blur-xl hidden sm:block"></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function FeatureCard({ icon, title, description, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white/10 backdrop-blur-md rounded-xl p-4 sm:p-5 border border-white/10 hover:bg-white/15 transition-colors"
    >
      <div className="flex items-center mb-3">
        <div className="p-2 rounded-lg bg-white/10">{icon}</div>
        <h3 className="ml-3 font-semibold text-white">{title}</h3>
      </div>
      <p className="text-sm text-purple-100/70">{description}</p>
    </motion.div>
  )
}
