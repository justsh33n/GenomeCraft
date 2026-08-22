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
    title: "Drag & Drop Magic ✨",
    description: "Simply drag any node from the sidebar onto the main canvas! Try dragging a genetic trait like 'Brain Power' to get started.",
    icon: <MousePointer2 className="w-6 h-6" />,
    target: "[data-tutorial='canvas']",
    position: "left",
    action: "Drag a node from the sidebar to the canvas",
  },
  {
    id: "connections",
    title: "Connect the Dots 🔗",
    description: "Connect nodes by dragging from one node's edge to another! These connections show how traits influence each other in your creation.",
    icon: <Target className="w-6 h-6" />,
    action: "Try connecting two nodes together",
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

export default function TutorialModal({ isOpen, onClose, onComplete, mode }: TutorialModalProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  
  // Only show tutorial for fun mode
  const steps = mode === "fun" ? tutorialSteps : []
  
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
    // Add data-tutorial attributes to elements for highlighting
    const elements = [
      { selector: '.react-flow__panel.react-flow__controls', attr: 'canvas' },
      { selector: '[data-testid="rf__wrapper"]', attr: 'canvas' },
      // These will be added by the parent component
    ]
    
    elements.forEach(({ selector, attr }) => {
      const element = document.querySelector(selector)
      if (element) {
        element.setAttribute('data-tutorial', attr)
      }
    })
  }

  const removeTutorialMarkers = () => {
    const elements = document.querySelectorAll('[data-tutorial]')
    elements.forEach(el => el.removeAttribute('data-tutorial'))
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

  if (!isOpen || mode !== "fun" || steps.length === 0) {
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
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[101] w-full max-w-md mx-4"
          >
            <div className="bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 border border-purple-500/30 rounded-2xl p-6 shadow-2xl">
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
