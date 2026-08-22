"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Microscope, 
  BookOpen, 
  Database, 
  TrendingUp,
  Users,
  Shield,
  Lightbulb,
  Target,
  Play,
  CheckCircle2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface TutorialStep {
  id: string
  title: string
  description: string
  content: React.ReactNode
  icon: React.ReactNode
  highlightElement?: string
}

interface ResearchTutorialModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

export default function ResearchTutorialModal({ isOpen, onClose, onComplete }: ResearchTutorialModalProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isCompleting, setIsCompleting] = useState(false)

  const tutorialSteps: TutorialStep[] = [
    {
      id: "welcome",
      title: "Welcome to Research Mode",
      description: "Your professional genetic research platform",
      icon: <Microscope className="w-8 h-8 text-blue-400" />,
      content: (
        <div className="space-y-4">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Microscope className="text-white w-10 h-10" />
            </div>
            <p className="text-lg text-slate-300 mb-4">
              Research Mode provides scientific-grade genetic modeling with peer-reviewed accuracy and advanced statistical analysis.
            </p>
          </div>
          
          <div className="bg-slate-800/50 rounded-lg p-4 border border-blue-500/20">
            <h4 className="text-blue-400 font-semibold mb-2 flex items-center">
              <Shield className="w-4 h-4 mr-2" />
              What makes Research Mode different?
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 mr-3 flex-shrink-0"></div>
                All genetic data sourced from peer-reviewed scientific literature
              </li>
              <li className="flex items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 mr-3 flex-shrink-0"></div>
                Complex inheritance models with statistical probability calculations
              </li>
              <li className="flex items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 mr-3 flex-shrink-0"></div>
                Detailed phenotype-genotype correlations and research methodology
              </li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: "interface",
      title: "Research Interface Overview",
      description: "Understanding your professional toolkit",
      icon: <Database className="w-8 h-8 text-cyan-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-slate-300">
            The research interface is optimized for scientific work with advanced features tailored to genetic research professionals.
          </p>
          
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-slate-800/30 rounded-lg p-3 border border-cyan-500/20">
              <div className="flex items-center mb-2">
                <Database className="w-5 h-5 text-cyan-400 mr-2" />
                <span className="font-semibold text-cyan-400">Scientific Node Library</span>
              </div>
              <p className="text-sm text-slate-400">
                Access genetic variants with scientific nomenclature, allele frequencies, and effect sizes from published research.
              </p>
            </div>
            
            <div className="bg-slate-800/30 rounded-lg p-3 border border-cyan-500/20">
              <div className="flex items-center mb-2">
                <TrendingUp className="w-5 h-5 text-cyan-400 mr-2" />
                <span className="font-semibold text-cyan-400">Statistical Analysis</span>
              </div>
              <p className="text-sm text-slate-400">
                Generate models with confidence intervals, heritability estimates, and statistical significance testing.
              </p>
            </div>
            
            <div className="bg-slate-800/30 rounded-lg p-3 border border-cyan-500/20">
              <div className="flex items-center mb-2">
                <BookOpen className="w-5 h-5 text-cyan-400 mr-2" />
                <span className="font-semibold text-cyan-400">Research Citations</span>
              </div>
              <p className="text-sm text-slate-400">
                Every node includes references to source publications and methodology explanations.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "variants",
      title: "Scientific Genetic Variants",
      description: "Working with peer-reviewed genetic data",
      icon: <BookOpen className="w-8 h-8 text-purple-400" />,
      highlightElement: "[data-testid='genetic-tab']",
      content: (
        <div className="space-y-4">
          <p className="text-slate-300">
            Research Mode genetic variants use standard scientific nomenclature and are based on published genome-wide association studies (GWAS).
          </p>
          
          <div className="bg-slate-800/50 rounded-lg p-4 border border-purple-500/20">
            <h4 className="text-purple-400 font-semibold mb-3 flex items-center">
              <Microscope className="w-4 h-4 mr-2" />
              Example: COMT Val158Met (rs4680)
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Effect on cognition:</span>
                <span className="text-white">Working memory, executive function</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Allele frequency:</span>
                <span className="text-white">A: 0.49, G: 0.51 (European)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Effect size:</span>
                <span className="text-white">Cohen's d ≈ 0.15-0.25</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Confidence:</span>
                <span className="text-white">High (replicated)</span>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-900/20 rounded-lg p-3 border border-blue-500/30">
            <p className="text-sm text-blue-300">
              💡 <strong>Pro Tip:</strong> Hover over any genetic variant to see detailed scientific information, including effect sizes and confidence intervals.
            </p>
          </div>
        </div>
      )
    },
    {
      id: "modeling",
      title: "Complex Genetic Modeling",
      description: "Building scientifically accurate models",
      icon: <TrendingUp className="w-8 h-8 text-green-400" />,
      highlightElement: "[data-testid='generate-button']",
      content: (
        <div className="space-y-4">
          <p className="text-slate-300">
            Research Mode uses sophisticated algorithms to model genetic interactions and calculate probabilistic outcomes based on current scientific understanding.
          </p>
          
          <div className="space-y-3">
            <div className="bg-slate-800/30 rounded-lg p-3 border border-green-500/20">
              <h4 className="text-green-400 font-semibold mb-2 flex items-center">
                <Target className="w-4 h-4 mr-2" />
                Polygenic Risk Scores
              </h4>
              <p className="text-sm text-slate-400">
                Combines multiple genetic variants to calculate cumulative risk or trait prediction with statistical confidence.
              </p>
            </div>
            
            <div className="bg-slate-800/30 rounded-lg p-3 border border-green-500/20">
              <h4 className="text-green-400 font-semibold mb-2 flex items-center">
                <Users className="w-4 h-4 mr-2" />
                Population Genetics
              </h4>
              <p className="text-sm text-slate-400">
                Accounts for ancestry, population stratification, and demographic factors in genetic effect estimation.
              </p>
            </div>
            
            <div className="bg-slate-800/30 rounded-lg p-3 border border-green-500/20">
              <h4 className="text-green-400 font-semibold mb-2 flex items-center">
                <Lightbulb className="w-4 h-4 mr-2" />
                Gene-Environment Interactions
              </h4>
              <p className="text-sm text-slate-400">
                Models complex interactions between genetic predisposition and environmental factors.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "features",
      title: "Advanced Research Features",
      description: "Tools for professional genetic research",
      icon: <Shield className="w-8 h-8 text-amber-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-slate-300">
            Research Mode includes specialized tools designed for genetic research professionals and advanced users.
          </p>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-800/30 rounded-lg p-3 border border-amber-500/20">
              <div className="text-center">
                <Database className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                <h4 className="font-semibold text-amber-400 text-sm">Export Data</h4>
                <p className="text-xs text-slate-400 mt-1">Export models in standard research formats</p>
              </div>
            </div>
            
            <div className="bg-slate-800/30 rounded-lg p-3 border border-amber-500/20">
              <div className="text-center">
                <TrendingUp className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                <h4 className="font-semibold text-amber-400 text-sm">Statistics</h4>
                <p className="text-xs text-slate-400 mt-1">Detailed statistical analysis and confidence intervals</p>
              </div>
            </div>
            
            <div className="bg-slate-800/30 rounded-lg p-3 border border-amber-500/20">
              <div className="text-center">
                <BookOpen className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                <h4 className="font-semibold text-amber-400 text-sm">References</h4>
                <p className="text-xs text-slate-400 mt-1">Access to source publications and methodology</p>
              </div>
            </div>
            
            <div className="bg-slate-800/30 rounded-lg p-3 border border-amber-500/20">
              <div className="text-center">
                <Users className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                <h4 className="font-semibold text-amber-400 text-sm">Collaboration</h4>
                <p className="text-xs text-slate-400 mt-1">Share models with research teams</p>
              </div>
            </div>
          </div>
          
          <div className="bg-amber-900/20 rounded-lg p-3 border border-amber-500/30">
            <p className="text-sm text-amber-300">
              🔬 <strong>Research Note:</strong> All features maintain scientific rigor with proper statistical methods and peer-reviewed data sources.
            </p>
          </div>
        </div>
      )
    },
    {
      id: "getting-started",
      title: "Getting Started",
      description: "Your first research model",
      icon: <Play className="w-8 h-8 text-emerald-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-slate-300">
            Ready to create your first scientific genetic model? Follow these steps to get started.
          </p>
          
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">1</div>
              <div>
                <h4 className="font-semibold text-emerald-400">Select Genetic Variants</h4>
                <p className="text-sm text-slate-400">Drag genetic variants from the sidebar to your canvas. Focus on variants relevant to your research question.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">2</div>
              <div>
                <h4 className="font-semibold text-emerald-400">Add Environmental Factors</h4>
                <p className="text-sm text-slate-400">Include relevant environmental variables that may interact with genetic variants.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">3</div>
              <div>
                <h4 className="font-semibold text-emerald-400">Create Connections</h4>
                <p className="text-sm text-slate-400">Connect nodes to model genetic pathways and gene-environment interactions.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">4</div>
              <div>
                <h4 className="font-semibold text-emerald-400">Generate Scientific Model</h4>
                <p className="text-sm text-slate-400">Click "Generate Scientific Model" to create a comprehensive analysis with statistical outputs.</p>
              </div>
            </div>
          </div>
          
          <div className="bg-emerald-900/20 rounded-lg p-4 border border-emerald-500/30">
            <div className="flex items-center mb-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 mr-2" />
              <span className="font-semibold text-emerald-400">You're Ready to Start!</span>
            </div>
            <p className="text-sm text-slate-300">
              The tutorial is complete. You now have the knowledge to create scientifically accurate genetic models in Research Mode.
            </p>
          </div>
        </div>
      )
    }
  ]

  const progress = ((currentStep + 1) / tutorialSteps.length) * 100

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      handleComplete()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const handleComplete = async () => {
    setIsCompleting(true)
    
    // Save tutorial completion to localStorage
    try {
      localStorage.setItem('research-tutorial-completed', 'true')
      localStorage.setItem('research-tutorial-completed-date', new Date().toISOString())
    } catch (error) {
      console.error('Error saving tutorial completion:', error)
    }
    
    // Wait a moment for completion animation
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    onComplete()
    onClose()
  }

  const handleSkip = () => {
    // Save that tutorial was skipped
    try {
      localStorage.setItem('research-tutorial-skipped', 'true')
    } catch (error) {
      console.error('Error saving tutorial skip:', error)
    }
    onClose()
  }

  // Reset step when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0)
      setIsCompleting(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const currentStepData = tutorialSteps[currentStep]

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-800 rounded-2xl border border-blue-500/20 shadow-2xl shadow-blue-500/10 overflow-hidden"
        >
          {/* Header */}
          <div className="relative p-6 border-b border-slate-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {currentStepData.icon}
                <div>
                  <h2 className="text-xl font-bold text-white">{currentStepData.title}</h2>
                  <p className="text-sm text-slate-400">{currentStepData.description}</p>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-400 mb-2">
                <span>Step {currentStep + 1} of {tutorialSteps.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="h-2 bg-slate-800" />
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {currentStepData.content}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-700/50">
            <div className="flex justify-between items-center">
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSkip}
                  className="border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  Skip Tutorial
                </Button>
              </div>
              
              <div className="flex space-x-2">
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
                
                <Button
                  size="sm"
                  onClick={handleNext}
                  disabled={isCompleting}
                  className={`bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white ${
                    isCompleting ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isCompleting ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Completing...
                    </div>
                  ) : currentStep === tutorialSteps.length - 1 ? (
                    <>
                      Complete Tutorial
                      <CheckCircle2 className="w-4 h-4 ml-1" />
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
          </div>

          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
