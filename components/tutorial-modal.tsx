"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Dna, 
  Coins, 
  Trophy, 
  Gift, 
  MousePointer2,
  Gamepad2,
  Target,
  Lightbulb,
  CheckCircle2,
  Play
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface TutorialStep {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  target?: string // CSS selector for element to highlight
  position?: "top" | "bottom" | "left" | "right"
  action?: string // Description of what user should do
  autoAdvance?: boolean // Whether to automatically advance after a delay
}

interface TutorialModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
  mode: "scientist" | "fun" | "educational"
}

const tutorialSteps: TutorialStep[] = [
  {
    id: "welcome",
    title: "Welcome to Fun Mode! 🎮",
    description: "Get ready for an exciting journey into genetics! In Fun Mode, you'll create unique lives by combining genetic traits, environmental factors, and psychological elements.",
    icon: <Gamepad2 className="w-6 h-6" />,
  },
  {
    id: "nodes-intro",
    title: "Meet Your Building Blocks 🧬",
    description: "On the left, you'll find three types of nodes: Genetic (DNA traits), Environmental (life circumstances), and Psychological (mental abilities). Each one affects your creation differently!",
    icon: <Dna className="w-6 h-6" />,
    target: "[data-tutorial='sidebar']",
    position: "right",
  },
  {
    id: "drag-drop",
    title: "Add Your First Node ✨",
    description:
      "On a computer, drag any node from the sidebar onto the canvas. On a phone or tablet, just tap a node and it drops straight onto the canvas for you.",
    icon: <MousePointer2 className="w-6 h-6" />,
    target: "[data-tutorial='canvas']",
    position: "left",
    action: "Drag (or tap) a node from the sidebar",
  },
  {
    id: "connections",
    title: "Connect the Dots 🔗",
    description:
      "Every node has small round handles on its edges. Press one handle and drag to a handle on another node to link them. The link shows that one factor influences the other. A node cannot connect to itself.",
    icon: <Target className="w-6 h-6" />,
    action: "Drag from one node's handle to another node",
  },
  {
    id: "generate-life",
    title: "Generate Your Creation 🌟",
    description: "Once you have some nodes connected, hit the 'Generate Life' button to see what kind of person you've created! Each combination tells a unique story.",
    icon: <Sparkles className="w-6 h-6" />,
    target: "[data-tutorial='generate-button']",
    position: "top",
    action: "Click the Generate Life button when ready",
  },
  {
    id: "coins-system",
    title: "Earn Coins! 💰",
    description: "Every time you create a life, you earn coins! Use these coins in the shop to unlock special traits and boost your creations.",
    icon: <Coins className="w-6 h-6" />,
    target: "[data-tutorial='coins']",
    position: "bottom",
  },
  {
    id: "achievements",
    title: "Unlock Achievements 🏆",
    description: "Complete daily objectives and reach milestones to unlock achievements! Each achievement rewards you with coins and bragging rights.",
    icon: <Trophy className="w-6 h-6" />,
    target: "[data-tutorial='achievements']",
    position: "bottom",
  },
  {
    id: "shop",
    title: "Visit the Shop 🛍️",
    description: "The shop refreshes daily with special traits, rare environments, and premium psychology nodes. Spend your coins wisely!",
    icon: <Gift className="w-6 h-6" />,
    target: "[data-tutorial='shop']",
    position: "bottom",
  },
  {
    id: "tips",
    title: "Pro Tips! 💡",
    description: "• Mix different node types for interesting combinations\n• Check your achievements for bonus objectives\n• Daily shop items are limited - grab them while you can!\n• Connecting more nodes creates more complex stories",
    icon: <Lightbulb className="w-6 h-6" />,
  },
  {
    id: "complete",
    title: "You're Ready to Create! 🎉",
    description: "That's it! You're now ready to dive into the fun world of genetic creativity. Remember, every combination tells a story - what will yours be?",
    icon: <CheckCircle2 className="w-6 h-6" />,
  },
]

// Educational mode reuses the same tutorial engine with its own, shorter
// step set focused on learning rather than on coins and the shop.
const educationalTutorialSteps: TutorialStep[] = [
  {
    id: "edu-welcome",
    title: "Welcome to the Learning Lab 🎓",
    description:
      "This mode teaches genetics in two ways: structured lessons with diagrams and quizzes, plus a hands-on canvas where you can build and explore trait relationships.",
    icon: <Dna className="w-6 h-6" />,
  },
  {
    id: "edu-modules",
    title: "Start With the Lessons 📘",
    description:
      "Open Learning Modules for step-by-step lessons. Each one ends with a quiz, and you need 70% to complete the module. Your scores and progress are saved automatically.",
    icon: <Lightbulb className="w-6 h-6" />,
    target: "[data-tutorial='learning-modules']",
    position: "bottom",
  },
  {
    id: "edu-nodes",
    title: "Explore the Building Blocks 🧬",
    description:
      "The sidebar has three categories: Genetic variants, Environmental factors and Neurological traits. In this mode each one is explained in learning-focused language rather than research shorthand.",
    icon: <Dna className="w-6 h-6" />,
    target: "[data-tutorial='sidebar']",
    position: "right",
  },
  {
    id: "edu-canvas",
    title: "Build on the Canvas ✨",
    description:
      "Drag a node onto the canvas to study it, or simply tap it on a touch screen. Then drag between the small round handles on two nodes to show how one factor influences another.",
    icon: <MousePointer2 className="w-6 h-6" />,
    target: "[data-tutorial='canvas']",
    position: "left",
    action: "Add two nodes and connect them",
  },
  {
    id: "edu-generate",
    title: "Create a Learning Example 🌟",
    description:
      "Once you have a few nodes, generate a worked example to see how the factors you chose combine into an outcome. It is a teaching illustration, not a prediction.",
    icon: <Sparkles className="w-6 h-6" />,
    target: "[data-tutorial='generate-button']",
    position: "top",
  },
  {
    id: "edu-complete",
    title: "You're Ready to Learn! 🎉",
    description:
      "You can reopen this guide any time with the Tutorial button in the header. Start with 'DNA Basics: The Blueprint of Life' if you are new to genetics.",
    icon: <CheckCircle2 className="w-6 h-6" />,
  },
]

const stepsByMode: Record<TutorialModalProps["mode"], TutorialStep[]> = {
  fun: tutorialSteps,
  educational: educationalTutorialSteps,
  scientist: [],
}

export default function TutorialModal({ isOpen, onClose, onComplete, mode }: TutorialModalProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  // Scientist mode has its own dedicated research tutorial component.
  const steps = stepsByMode[mode] ?? []
  
  useEffect(() => {
    if (isOpen && currentStep === 0) {
      // Add tutorial markers to elements
      addTutorialMarkers()
    }
    
    return () => {
      removeTutorialMarkers()
    }
  }, [isOpen, currentStep])

  const addTutorialMarkers = () => {
    // Add data-tutorial attributes to elements that don't already declare one
    // in JSX. Marked with data-tutorial-temp so cleanup only removes ours.
    const elements = [
      { selector: '.react-flow__panel.react-flow__controls', attr: 'canvas' },
      { selector: '[data-testid="rf__wrapper"]', attr: 'canvas' },
      // Remaining anchors are declared directly by the parent component
    ]

    elements.forEach(({ selector, attr }) => {
      const element = document.querySelector(selector)
      if (element && !element.hasAttribute('data-tutorial')) {
        element.setAttribute('data-tutorial', attr)
        element.setAttribute('data-tutorial-temp', 'true')
      }
    })
  }

  const removeTutorialMarkers = () => {
    // Only strip markers this component added. Previously this removed every
    // data-tutorial attribute on the page, including the ones rendered by the
    // parent, which left the tutorial with no highlight targets on replay.
    const elements = document.querySelectorAll('[data-tutorial-temp="true"]')
    elements.forEach((el) => {
      el.removeAttribute('data-tutorial')
      el.removeAttribute('data-tutorial-temp')
    })
  }

  const handleNext = () => {
    if (isAnimating) return
    
    setIsAnimating(true)
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      // Tutorial complete
      onComplete()
      onClose()
    }
    
    setTimeout(() => setIsAnimating(false), 300)
  }

  const handlePrevious = () => {
    if (isAnimating || currentStep === 0) return
    
    setIsAnimating(true)
    setCurrentStep(currentStep - 1)
    setTimeout(() => setIsAnimating(false), 300)
  }

  const handleSkip = () => {
    onComplete()
    onClose()
  }

  const currentStepData = steps[currentStep]
  const progress = ((currentStep + 1) / steps.length) * 100

  if (!isOpen || steps.length === 0 || !currentStepData) {
    return null
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />
          
          {/* Highlight overlay for targeted elements */}
          {currentStepData?.target && (
            <TutorialHighlight 
              target={currentStepData.target} 
              position={currentStepData.position}
            />
          )}

          {/* Tutorial Modal */}
          <div className="pointer-events-none fixed inset-0 z-[101] flex items-center justify-center p-3 sm:p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="pointer-events-auto w-full max-w-md max-h-full overflow-y-auto overscroll-contain rounded-2xl"
          >
            <div className="bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 border border-purple-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center">
                    {currentStepData?.icon}
                  </div>
                  <div>
                    <div className="text-sm text-purple-200/80">
                      Step {currentStep + 1} of {steps.length}
                    </div>
                    <Progress value={progress} className="w-24 h-1.5 mt-1" />
                  </div>
                </div>
                <Button
                  onClick={onClose}
                  variant="ghost"
                  size="sm"
                  className="text-purple-200/80 hover:text-white hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="mb-6"
                >
                  <h3 className="text-xl font-bold text-white mb-3">
                    {currentStepData?.title}
                  </h3>
                  <p className="text-purple-100/80 leading-relaxed whitespace-pre-line">
                    {currentStepData?.description}
                  </p>
                  
                  {currentStepData?.action && (
                    <div className="mt-4 p-3 rounded-lg bg-gradient-to-r from-purple-500/20 to-fuchsia-500/20 border border-purple-500/30">
                      <div className="flex items-center gap-2 text-purple-200">
                        <Play className="w-4 h-4" />
                        <span className="text-sm font-medium">Try this:</span>
                      </div>
                      <p className="text-sm text-purple-100/80 mt-1">
                        {currentStepData.action}
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <Button
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                    variant="outline"
                    size="sm"
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Back
                  </Button>
                  
                  <Button
                    onClick={handleSkip}
                    variant="ghost"
                    size="sm"
                    className="text-purple-200/80 hover:text-white hover:bg-white/10"
                  >
                    Skip Tutorial
                  </Button>
                </div>

                <Button
                  onClick={handleNext}
                  className="bg-gradient-to-r from-purple-500 to-fuchsia-600 hover:from-purple-600 hover:to-fuchsia-700 text-white"
                  size="sm"
                >
                  {currentStep === steps.length - 1 ? (
                    <>
                      Start Creating!
                      <Sparkles className="w-4 h-4 ml-1" />
                    </>
                  ) : (
                    <>
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

interface TutorialHighlightProps {
  target: string
  position?: "top" | "bottom" | "left" | "right"
}

function TutorialHighlight({ target, position = "bottom" }: TutorialHighlightProps) {
  const [elementRect, setElementRect] = useState<DOMRect | null>(null)

  useEffect(() => {
    const updateRect = () => {
      const element = document.querySelector(target)
      if (element) {
        setElementRect(element.getBoundingClientRect())
      }
    }

    updateRect()
    window.addEventListener('resize', updateRect)
    return () => window.removeEventListener('resize', updateRect)
  }, [target])

  if (!elementRect) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed z-[99] pointer-events-none"
      style={{
        left: elementRect.left - 8,
        top: elementRect.top - 8,
        width: elementRect.width + 16,
        height: elementRect.height + 16,
      }}
    >
      {/* Highlight ring */}
      <div className="absolute inset-0 rounded-lg border-2 border-purple-400 bg-purple-500/20 animate-pulse" />
      
      {/* Glowing effect */}
      <div className="absolute inset-0 rounded-lg border border-purple-300 blur-sm animate-pulse" />
      
      {/* Pointer indicator */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        className={`absolute w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center ${
          position === "top" ? "-top-8 left-1/2 transform -translate-x-1/2" :
          position === "bottom" ? "-bottom-8 left-1/2 transform -translate-x-1/2" :
          position === "left" ? "-left-8 top-1/2 transform -translate-y-1/2" :
          "-right-8 top-1/2 transform -translate-y-1/2"
        }`}
      >
        <div className="w-2 h-2 bg-white rounded-full" />
      </motion.div>
    </motion.div>
  )
}
