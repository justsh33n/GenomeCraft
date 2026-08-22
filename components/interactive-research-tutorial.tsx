"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Microscope, 
  ArrowRight,
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  Target,
  Zap,
  CheckCircle2,
  Hand,
  MousePointer,
  Sparkles,
  Eye
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface TutorialStep {
  id: string
  title: string
  description: string
  target: string // CSS selector for the element to highlight
  position: 'top' | 'bottom' | 'left' | 'right' | 'center'
  action?: 'click' | 'drag' | 'observe' | 'none'
  arrow?: 'top' | 'bottom' | 'left' | 'right' | 'none'
  waitForAction?: boolean // If true, wait for user to perform the action
  highlight?: boolean // Whether to highlight the target element
  optional?: boolean // If the step can be skipped
}

interface InteractiveResearchTutorialProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

export default function InteractiveResearchTutorial({ isOpen, onClose, onComplete }: InteractiveResearchTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isCompleting, setIsCompleting] = useState(false)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })
  const [actualPosition, setActualPosition] = useState<'top' | 'bottom' | 'left' | 'right' | 'center'>('center')
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null)
  const [userActionCompleted, setUserActionCompleted] = useState(false)
  const tutorialRef = useRef<HTMLDivElement>(null)

  const tutorialSteps: TutorialStep[] = [
    {
      id: "welcome",
      title: "Welcome to Research Mode! 🔬",
      description: "Let's take an interactive tour of your professional genetic research platform. You'll learn by actually using the interface!",
      target: "body",
      position: "center",
      action: "none",
      arrow: "none",
      highlight: false
    },
    {
      id: "sidebar-overview",
      title: "The Research Sidebar",
      description: "This is your genetic toolkit. Here you'll find scientifically accurate genetic variants, environmental factors, and psychological traits based on peer-reviewed research.",
      target: "[data-tutorial='sidebar']",
      position: "right",
      action: "observe",
      arrow: "left",
      highlight: true
    },
    {
      id: "genetic-tab",
      title: "Genetic Variants Tab",
      description: "Click on the 'Genetic' tab to see scientific genetic variants. These are based on real genome-wide association studies (GWAS).",
      target: "[data-testid='genetic-tab'], button[value='genetic'], .tabs-list button:first-child",
      position: "bottom",
      action: "click",
      arrow: "top",
      highlight: true,
      waitForAction: true
    },
    {
      id: "genetic-nodes",
      title: "Scientific Genetic Data",
      description: "Each genetic variant shows scientific nomenclature (like rs4680), effect sizes, and references to peer-reviewed studies. Try dragging one to the canvas!",
      target: "[data-tutorial='genetic-nodes'], div[data-state='active'] .space-y-2:first-child .p-3:first-child, .bg-purple-900/30:first-child",
      position: "right",
      action: "drag",
      arrow: "left",
      highlight: true,
      waitForAction: true
    },
    {
      id: "canvas-area",
      title: "Research Canvas",
      description: "This is your modeling space. Drop genetic variants here to start building your scientific model. The canvas supports complex relationships between nodes.",
      target: "[data-tutorial='canvas'], .react-flow__renderer, .react-flow, .flex-1.bg-black\/40",
      position: "left",
      action: "observe",
      arrow: "right",
      highlight: true
    },
    {
      id: "environment-tab",
      title: "Environmental Factors",
      description: "Click the 'Environment' tab to access environmental variables that interact with genetic factors in research.",
      target: "[data-testid='environment-tab'], button[value='environment']",
      position: "bottom",
      action: "click",
      arrow: "top",
      highlight: true,
      waitForAction: true
    },
    {
      id: "add-environment",
      title: "Add Environmental Factor",
      description: "Environmental factors like socioeconomic status and education quality are crucial in genetic research. Try adding one to see gene-environment interactions!",
      target: "[data-tutorial='environment-nodes'], div[data-state='active'] .bg-green-900\/30:first-child, .p-3.bg-green-900\/30:first-child",
      position: "right",
      action: "drag",
      arrow: "left",
      highlight: true,
      waitForAction: true
    },
    {
      id: "connect-nodes",
      title: "Create Connections",
      description: "In research mode, connections represent statistical relationships and causal pathways. Click and drag from one node's edge to another to create connections.",
      target: ".react-flow__node",
      position: "top",
      action: "observe",
      arrow: "bottom",
      highlight: true
    },
    {
      id: "generate-button",
      title: "Generate Scientific Model",
      description: "This button creates a comprehensive scientific analysis with statistical calculations, confidence intervals, and peer-reviewed data. Click it to generate your research model!",
      target: "[data-testid='generate-button'], button:contains('Generate'), button:contains('Scientific')",
      position: "right",
      action: "click",
      arrow: "left",
      highlight: true,
      waitForAction: true
    },
    {
      id: "tutorial-button",
      title: "Always Available",
      description: "You can replay this tutorial anytime by clicking the Tutorial button in the top menu. It will show this pulsing indicator when you haven't completed it yet.",
      target: "button:contains('Tutorial'), [title*='tutorial'], button:contains('Start Tutorial')",
      position: "bottom",
      action: "observe",
      arrow: "top",
      highlight: true
    },
    {
      id: "completion",
      title: "Ready to Research! 🎓",
      description: "You're now equipped to create scientifically accurate genetic models. Remember: Research Mode provides real statistical data, peer-reviewed sources, and professional-grade analysis.",
      target: "body",
      position: "center",
      action: "none",
      arrow: "none",
      highlight: false
    }
  ]

  // Calculate tooltip position based on target element with smart positioning
  const calculateTooltipPosition = (target: string, preferredPosition: 'top' | 'bottom' | 'left' | 'right' | 'center') => {
    if (preferredPosition === 'center') {
      return {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2
      }
    }

    // Try multiple selectors to find the element
    const selectors = target.split(', ')
    let element: HTMLElement | null = null
    
    for (const selector of selectors) {
      try {
        element = document.querySelector(selector.trim()) as HTMLElement
        // Check if element exists, is visible, and has dimensions
        if (element && 
            element.offsetParent !== null && 
            element.offsetWidth > 0 && 
            element.offsetHeight > 0 &&
            window.getComputedStyle(element).visibility !== 'hidden') {
          break
        }
        element = null // Reset if element doesn't meet criteria
      } catch (e) {
        // Skip invalid selectors
        continue
      }
    }
    
    // Fallback to center if no element found
    if (!element) {
      console.warn(`Tutorial: Could not find element with selector: ${target}`)
      return { 
        x: window.innerWidth / 2, 
        y: window.innerHeight / 2 
      }
    }

    setTargetElement(element)
    const rect = element.getBoundingClientRect()
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft
    const scrollY = window.pageYOffset || document.documentElement.scrollTop

    // Tooltip dimensions (approximate)
    const tooltipWidth = 320
    const tooltipHeight = 200
    const margin = 20
    
    // Viewport dimensions
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    
    // Calculate preferred position
    let x = 0, y = 0
    let finalPosition = preferredPosition
    
    // Smart positioning logic - adjust if tooltip would go off screen
    switch (preferredPosition) {
      case 'top':
        x = rect.left + rect.width / 2
        y = rect.top - margin
        
        // Check if tooltip would go off top of screen
        if (y - tooltipHeight < 0) {
          finalPosition = 'bottom'
          y = rect.bottom + margin
        }
        break
        
      case 'bottom':
        x = rect.left + rect.width / 2
        y = rect.bottom + margin
        
        // Check if tooltip would go off bottom of screen
        if (y + tooltipHeight > viewportHeight) {
          finalPosition = 'top'
          y = rect.top - margin
        }
        break
        
      case 'left':
        x = rect.left - margin
        y = rect.top + rect.height / 2
        
        // Check if tooltip would go off left side
        if (x - tooltipWidth < 0) {
          finalPosition = 'right'
          x = rect.right + margin
        }
        break
        
      case 'right':
        x = rect.right + margin
        y = rect.top + rect.height / 2
        
        // Check if tooltip would go off right side
        if (x + tooltipWidth > viewportWidth) {
          finalPosition = 'left'
          x = rect.left - margin
        }
        break
    }
    
    // Ensure tooltip doesn't go off horizontally when positioned top/bottom
    if (finalPosition === 'top' || finalPosition === 'bottom') {
      if (x - tooltipWidth / 2 < margin) {
        x = tooltipWidth / 2 + margin
      } else if (x + tooltipWidth / 2 > viewportWidth - margin) {
        x = viewportWidth - tooltipWidth / 2 - margin
      }
    }
    
    // Ensure tooltip doesn't go off vertically when positioned left/right
    if (finalPosition === 'left' || finalPosition === 'right') {
      if (y - tooltipHeight / 2 < margin) {
        y = tooltipHeight / 2 + margin
      } else if (y + tooltipHeight / 2 > viewportHeight - margin) {
        y = viewportHeight - tooltipHeight / 2 - margin
      }
    }
    
    // Add scroll offset
    x += scrollX
    y += scrollY

    return { x, y, actualPosition: finalPosition }
  }

  // Update tooltip position when step changes with retry mechanism
  useEffect(() => {
    if (!isOpen) return

    const currentStepData = tutorialSteps[currentStep]
    if (!currentStepData) return

    let retryCount = 0
    const maxRetries = 10
    
    const updatePosition = () => {
      const result = calculateTooltipPosition(currentStepData.target, currentStepData.position)
      
      // If element not found and we have retries left, try again
      if (!targetElement && retryCount < maxRetries) {
        retryCount++
        setTimeout(updatePosition, 500) // Wait 500ms before retry
        return
      }
      
      setTooltipPosition({ x: result.x, y: result.y })
      setActualPosition(result.actualPosition || currentStepData.position)
      setUserActionCompleted(!currentStepData.waitForAction)
    }
    
    // Initial attempt immediately, then retries if needed
    updatePosition()
    
    // Handle window resize
    const handleResize = () => {
      if (targetElement) {
        const result = calculateTooltipPosition(currentStepData.target, currentStepData.position)
        setTooltipPosition({ x: result.x, y: result.y })
        setActualPosition(result.actualPosition || currentStepData.position)
      }
    }
    
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [currentStep, isOpen, targetElement])

  // Add event listeners for user actions
  useEffect(() => {
    if (!isOpen || !tutorialSteps[currentStep]?.waitForAction) return

    const currentStepData = tutorialSteps[currentStep]
    
    // Try multiple selectors to find the element
    const selectors = currentStepData.target.split(', ')
    let targetEl: HTMLElement | null = null
    
    for (const selector of selectors) {
      try {
        targetEl = document.querySelector(selector.trim()) as HTMLElement
        if (targetEl && targetEl.offsetParent !== null) {
          break
        }
        targetEl = null
      } catch (e) {
        continue
      }
    }

    if (!targetEl) {
      console.warn(`Tutorial: Could not find target element for step ${currentStepData.id}:`, currentStepData.target)
      return
    }

    const handleUserAction = (event: Event) => {
      console.log(`Tutorial: User performed ${currentStepData.action} action`)
      
      // Don't stop propagation - let the normal action happen
      if (currentStepData.action === 'click') {
        setUserActionCompleted(true)
        setTimeout(() => handleNext(), 800) // Shorter delay for better UX
      } else if (currentStepData.action === 'drag') {
        if (event.type === 'dragstart') {
          setUserActionCompleted(true)
          setTimeout(() => handleNext(), 1200)
        }
      }
    }

    // Add event listeners with proper options
    if (currentStepData.action === 'click') {
      targetEl.addEventListener('click', handleUserAction, { capture: false, passive: true })
    } else if (currentStepData.action === 'drag') {
      targetEl.addEventListener('dragstart', handleUserAction, { capture: false, passive: true })
      // Also listen for mousedown on draggable elements
      targetEl.addEventListener('mousedown', (e) => {
        if (targetEl?.draggable) {
          console.log('Tutorial: Drag initiated via mousedown')
        }
      }, { capture: false, passive: true })
    }

    return () => {
      if (currentStepData.action === 'click') {
        targetEl?.removeEventListener('click', handleUserAction)
      } else if (currentStepData.action === 'drag') {
        targetEl?.removeEventListener('dragstart', handleUserAction)
      }
    }
  }, [currentStep, isOpen])

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(prev => prev + 1)
      setUserActionCompleted(false)
    } else {
      handleComplete()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
      setUserActionCompleted(false)
    }
  }

  const handleComplete = async () => {
    setIsCompleting(true)
    
    // Save tutorial completion
    try {
      localStorage.setItem('interactive-research-tutorial-completed', 'true')
      localStorage.setItem('research-tutorial-completed', 'true')
      localStorage.setItem('interactive-research-tutorial-date', new Date().toISOString())
    } catch (error) {
      console.error('Error saving tutorial completion:', error)
    }
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    onComplete()
    onClose()
  }

  const currentStepData = tutorialSteps[currentStep]
  const progress = ((currentStep + 1) / tutorialSteps.length) * 100

  // Create simple overlay that allows interactions on highlighted elements
  const createSpotlightOverlay = () => {
    if (!currentStepData?.highlight || !targetElement || actualPosition === 'center') {
      // Fallback to simple dark overlay when no specific element to highlight
      return (
        <div 
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm" 
          style={{ pointerEvents: 'none' }}
        />
      )
    }

    const rect = targetElement.getBoundingClientRect()
    const padding = 12
    
    return (
      <>
        {/* Simple dark overlay that doesn't block interactions */}
        <div 
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
          style={{ 
            pointerEvents: 'none' // This is key - overlay doesn't block clicks!
          }}
        />
        
        {/* Clear spotlight area with subtle glow */}
        <div 
          className="fixed z-35 pointer-events-none"
          style={{
            left: rect.left - padding,
            top: rect.top - padding,
            width: rect.width + (padding * 2),
            height: rect.height + (padding * 2),
            borderRadius: '12px',
            background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
            boxShadow: `
              0 0 0 3px rgba(59, 130, 246, 0.4),
              0 0 0 6px rgba(59, 130, 246, 0.2),
              0 0 20px rgba(59, 130, 246, 0.3),
              inset 0 0 20px rgba(255, 255, 255, 0.05)
            `,
            filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.4))'
          }}
        />
      </>
    )
  }

  // Create highlight overlay for target element
  const createHighlight = () => {
    if (!currentStepData?.highlight || !targetElement || actualPosition === 'center') return null

    const rect = targetElement.getBoundingClientRect()

    // Simple action indicator that doesn't interfere with clicks
    return (
      currentStepData.waitForAction && !userActionCompleted && (
        <div 
          className="fixed z-40 pointer-events-none"
          style={{
            left: rect.right + 8,
            top: rect.top - 8,
          }}
        >
          <div className="relative">
            {/* Action indicator */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center animate-bounce shadow-xl">
              {currentStepData.action === 'click' && <MousePointer className="w-5 h-5 text-white" />}
              {currentStepData.action === 'drag' && <Hand className="w-5 h-5 text-white" />}
              {currentStepData.action === 'observe' && <Eye className="w-5 h-5 text-white" />}
            </div>
            
            {/* Pulsing rings */}
            <div className="absolute inset-0 w-10 h-10 rounded-full border-2 border-blue-400 animate-ping" />
            <div className="absolute inset-1 w-8 h-8 rounded-full border border-blue-300 animate-pulse" />
          </div>
        </div>
      )
    )
  }

  // Arrow component
  const Arrow = ({ direction }: { direction: string }) => {
    const arrowIcons = {
      top: ArrowUp,
      bottom: ArrowDown,
      left: ArrowLeft,
      right: ArrowRight,
    }
    
    const ArrowIcon = arrowIcons[direction as keyof typeof arrowIcons]
    if (!ArrowIcon) return null

    return (
      <div className="absolute flex items-center justify-center">
        <ArrowIcon className="w-6 h-6 text-blue-400 animate-bounce" />
      </div>
    )
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      {/* Spotlight overlay - dark background with holes for interactive elements */}
      {createSpotlightOverlay()}
      
      {/* Highlight overlay */}
      {createHighlight()}
      
      {/* Tutorial tooltip */}
      <motion.div
        ref={tutorialRef}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed z-50 w-80 bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-800 rounded-2xl border border-blue-500/30 shadow-2xl shadow-blue-500/20 p-6"
        style={{
          left: actualPosition === 'center' ? '50%' : 
                actualPosition === 'right' ? `${tooltipPosition.x}px` :
                actualPosition === 'left' ? `${tooltipPosition.x - 320}px` :
                `${tooltipPosition.x - 160}px`,
          top: actualPosition === 'center' ? '50%' : 
               actualPosition === 'bottom' ? `${tooltipPosition.y}px` :
               actualPosition === 'top' ? `${tooltipPosition.y - 200}px` :
               `${tooltipPosition.y - 100}px`,
          transform: actualPosition === 'center' ? 'translate(-50%, -50%)' : 'none',
        }}
      >
        {/* Arrow pointing to target */}
        {currentStepData.arrow !== 'none' && actualPosition !== 'center' && (
          <div
            className="absolute"
            style={{
              [currentStepData.arrow === 'top' ? 'bottom' : 
               currentStepData.arrow === 'bottom' ? 'top' :
               currentStepData.arrow === 'left' ? 'right' :
               'left']: '-24px',
              [actualPosition === 'top' || actualPosition === 'bottom' ? 'left' : 'top']: '50%',
              transform: actualPosition === 'top' || actualPosition === 'bottom' ? 'translateX(-50%)' : 'translateY(-50%)'
            }}
          >
            <Arrow direction={currentStepData.arrow} />
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
              {currentStep === tutorialSteps.length - 1 ? (
                <CheckCircle2 className="w-4 h-4 text-white" />
              ) : currentStepData.waitForAction && !userActionCompleted ? (
                <Target className="w-4 h-4 text-white animate-pulse" />
              ) : (
                <Microscope className="w-4 h-4 text-white" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">{currentStepData.title}</h3>
              <p className="text-xs text-slate-400">Step {currentStep + 1} of {tutorialSteps.length}</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-slate-800 w-6 h-6"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-800 rounded-full h-2 mb-4">
          <div 
            className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Content */}
        <div className="mb-6">
          <p className="text-sm text-slate-300 leading-relaxed">{currentStepData.description}</p>
          
          {currentStepData.waitForAction && !userActionCompleted && (
            <div className="mt-4 p-3 bg-blue-900/30 rounded-lg border border-blue-500/30">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-medium text-blue-300">
                  {currentStepData.action === 'click' && "Click the highlighted element to continue"}
                  {currentStepData.action === 'drag' && "Try dragging the highlighted element"}
                </span>
              </div>
            </div>
          )}

          {currentStepData.waitForAction && userActionCompleted && (
            <div className="mt-4 p-3 bg-green-900/30 rounded-lg border border-green-500/30">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span className="text-xs font-medium text-green-300">Great! Moving to next step...</span>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="border-slate-600 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>
          
          <div className="flex gap-2">
            {!currentStepData.waitForAction || userActionCompleted ? (
              <Button
                size="sm"
                onClick={handleNext}
                disabled={isCompleting}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white"
              >
                {isCompleting ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Completing...
                  </div>
                ) : currentStep === tutorialSteps.length - 1 ? (
                  <>
                    Complete Tutorial
                    <Sparkles className="w-4 h-4 ml-1" />
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={handleNext}
                className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-900/20"
              >
                Skip Step
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        </div>

        {/* Decorative gradient */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500 rounded-t-2xl" />
      </motion.div>
    </AnimatePresence>
  )
}
