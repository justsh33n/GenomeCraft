"use client"

import React from "react"

import { useEffect, useState, useCallback, useRef, useMemo } from "react"
// Use a simpler approach for time formatting to avoid potential loading issues
import {
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type NodeTypes,
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ConnectionLineType,
} from "reactflow"
import "reactflow/dist/style.css"
import {
  Sparkles,
  Dna,
  Globe,
  Brain,
  Trophy,
  Gift,
  Coins,
  CreditCard,
  Zap,
  Lightbulb,
  Search,
  ChevronLeft,
  ChevronRight,
  Mouse,
  Microscope,
  Gamepad2,
  GraduationCap,
  TestTube,
  BookOpen,
  HelpCircle,
  Hand,
  MousePointer2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { geneticNodes, environmentNodes, psychologicalNodes, outcomeNodeTemplates } from "@/lib/node-data"
import { useMobile } from "@/hooks/use-mobile"
import { useToast } from "@/hooks/use-toast"
import PremiumManager from "@/lib/premium"
import LifeGenerationPanel from "./life-generation-panel"
import LifeSimulationPanel from "./life-simulation-panel"
import SubscriptionModal from "./subscription-modal"
import ShopPanel from "./shop-panel"
import CoinBalance from "./coin-balance"
import ModeSwitcher from "./mode-switcher"
import { useProfile } from "@/hooks/use-profile"
import { getCatalogItem, getItemTraits, MODE_LABELS, type GameMode } from "@/lib/shop-catalog"
import AchievementsPanel from "./achievements-panel"
import TemplatePanel from "./template-panel"
import PremiumDemoControls from "./premium-demo-controls"
import PremiumStatusOverlay from "./premium-status-overlay"
import ResearchTutorialModal from "./research-tutorial-modal"
import TutorialModal from "./tutorial-modal"
import { MOBILE_TUTORIAL_EVENT } from "./mobile-tutorial"
import InteractiveResearchTutorial from "./interactive-research-tutorial"
import EducationalLearningPanel from "./educational-learning-panel"
import EducationalWelcomeModal from "./educational-welcome-modal"
import GenomeReportPanel from "./educational/genome-report-panel"
import type { EducationalProgress } from "@/lib/educational-content"

// Simple error boundary component
class ErrorBoundary extends React.Component<{ children: React.ReactNode; fallback: React.ReactNode }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: any, info: any) {
    console.error("ReactFlow error:", error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

// Import node components
import GeneticNode from "./nodes/genetic-node"
import EnvironmentNode from "./nodes/environment-node"
import PsychologicalNode from "./psychological-node"
import OutcomeNode from "./nodes/outcome-node"

// Define custom node types
const nodeTypes: NodeTypes = {
  geneticNode: GeneticNode,
  environmentNode: EnvironmentNode,
  psychologicalNode: PsychologicalNode,
  outcomeNode: OutcomeNode,
}

// Define additional trait nodes that can be added when using purchased items
const additionalTraits = {
  "premium-traits": [
    {
      id: "musical-aptitude",
      label: "Musical Aptitude",
      description: "Natural ability to understand and create music",
      value: 50,
    },
    {
      id: "linguistic-ability",
      label: "Linguistic Ability",
      description: "Genetic predisposition for language acquisition",
      value: 50,
    },
    {
      id: "spatial-awareness",
      label: "Spatial Awareness",
      description: "Ability to perceive spatial relationships",
      value: 50,
    },
  ],
  "rare-environments": [
    {
      id: "tech-exposure",
      label: "Technology Exposure",
      description: "Level of early exposure to technology",
      value: 50,
    },
    {
      id: "travel-experience",
      label: "Travel Experience",
      description: "Exposure to different cultures and environments",
      type: "select",
      options: ["Limited", "Moderate", "Extensive"],
      value: "Moderate",
    },
  ],
  "advanced-psychology": [
    {
      id: "resilience",
      label: "Resilience",
      description: "Ability to recover from difficulties",
      value: 50,
    },
    {
      id: "curiosity",
      label: "Curiosity",
      description: "Desire to learn and explore",
      value: 50,
    },
  ],
  "daily-special": [
    {
      id: "enhanced-creativity",
      label: "Enhanced Creativity",
      description: "Boosted creative thinking abilities",
      value: 75,
    },
  ],
}

interface ReactFlowGameProps {
  mode: GameMode
  onSwitchMode?: (mode: GameMode) => void
}

// Traits an owned shop item puts on the canvas. Older Fun items use the local list, newer ones use the shared catalog.
function traitsForItem(itemId: string) {
  const traits = (additionalTraits as Record<string, any[]>)[itemId] ?? getItemTraits(itemId)
  const type = getCatalogItem(itemId)?.nodeType ?? "geneticNode"
  return traits.map((trait: any) => ({ ...trait, type }))
}

export default function ReactFlowGame({ mode, onSwitchMode }: ReactFlowGameProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredGenetic, setFilteredGenetic] = useState(geneticNodes)
  const [filteredEnvironment, setFilteredEnvironment] = useState(environmentNodes)
  const [filteredPsychological, setFilteredPsychological] = useState(psychologicalNodes)
  const [userLevel, setUserLevel] = useState(1)
  const [userXp, setUserXp] = useState(0)
  const [userCoins, setUserCoins] = useState(100)
  const [streak, setStreak] = useState(0)
  const [multiplier, setMultiplier] = useState(1.0)
  const [lastPlayDate, setLastPlayDate] = useState<string | null>(null)
  const [isPremium, setIsPremium] = useState(false)
  const isMobile = useMobile()
  const { toast } = useToast()
  // True on devices whose primary input is touch. Used to offer tap-to-add,
  // since HTML5 drag-and-drop does not fire on touch screens.
  const [hasCoarsePointer, setIsTouchDevice] = useState(false)
  const isTouchDevice = hasCoarsePointer || isMobile
    // On phones, start with the palette closed and the demo bar hidden
  useEffect(() => {
    if (isMobile) {
      setSidebarCollapsed(true)
      setShowDemoControls(false)
    }
  }, [isMobile])
  const [showLifePanel, setShowLifePanel] = useState(false)
  const [showSimulation, setShowSimulation] = useState(false)
  const [generatedLife, setGeneratedLife] = useState<any>(null)
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false)
  const [showShopPanel, setShowShopPanel] = useState(false)
  const [shopLastUpdated, setShopLastUpdated] = useState<Date>(new Date())
  // Coins, level and owned items live on the server, tied to this browser, so they survive refreshes and mode switches.
  const { data: profileData, saveProgress, purchase } = useProfile()
  const profileHydrated = useRef(false)
  const ownedItemIds = useMemo(() => (profileData?.items ?? []).map((item) => item.itemId), [profileData])
  const purchasedTraits = useMemo(() => {
    const seen = new Set<string>()
    return ownedItemIds
      .flatMap((itemId) => traitsForItem(itemId))
      .filter((trait) => (seen.has(trait.id) ? false : (seen.add(trait.id), true)))
  }, [ownedItemIds])

  useEffect(() => {
    if (!profileData || profileHydrated.current) return
    profileHydrated.current = true
    setUserCoins(profileData.profile.coins)
    setUserXp(profileData.profile.xp)
    setUserLevel(profileData.profile.level)
  }, [profileData])

  useEffect(() => {
    if (!profileHydrated.current) return
    saveProgress({ coins: userCoins, xp: userXp, level: userLevel })
  }, [userCoins, userXp, userLevel, saveProgress])

  const [showAchievementsPanel, setShowAchievementsPanel] = useState(false)
  const [achievements, setAchievements] = useState<string[]>([])
  const [dailyObjectives, setDailyObjectives] = useState<
    Array<{
      id: string
      description: string
      completed: boolean
      reward: number
    }>
  >([])
  const [hasUnclaimedRewards, setHasUnclaimedRewards] = useState(false)
  const [showTemplatePanel, setShowTemplatePanel] = useState(false)
  const [showResearchTutorial, setShowResearchTutorial] = useState(false)
  const [hasSeenResearchTutorial, setHasSeenResearchTutorial] = useState(false)
  const [showInteractiveResearchTutorial, setShowInteractiveResearchTutorial] = useState(false)
  const [showTutorial, setShowTutorial] = useState(false)
  const [currentTabIndex, setCurrentTabIndex] = useState(0)
  const tabsListRef = useRef<HTMLDivElement>(null)
  const [funModeEffects, setFunModeEffects] = useState({
    particles: false,
    celebration: false,
    streak: false,
    levelUp: false
  })
  const [recentAchievements, setRecentAchievements] = useState<string[]>([])
  const [comboCounter, setComboCounter] = useState(0)
  const [lastActionTime, setLastActionTime] = useState(0)
  const [showDemoControls, setShowDemoControls] = useState(true) // Show demo controls for testing
  const [showPremiumStatus, setShowPremiumStatus] = useState(false) // Premium status overlay
  const [showResearchWelcome, setShowResearchWelcome] = useState(false) // Research mode welcome overlay
  
  // Educational mode state
  const [showEducationalPanel, setShowEducationalPanel] = useState(false)
  const [showEducationalWelcome, setShowEducationalWelcome] = useState(false)
  const [educationalProgress, setEducationalProgress] = useState<EducationalProgress>({
    completedModules: [],
    moduleScores: {},
    totalQuizzesPassed: 0,
    currentStreak: 0,
    lastStudyDate: "",
    certificates: [],
  })
  
  // Premium system
  const premiumManager = PremiumManager.getInstance()
  const [hasCompletedTutorial, setHasCompletedTutorial] = useState(false)

  // Add this useEffect near the top of the ReactFlowGame component, after the state declarations:

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const query = window.matchMedia("(pointer: coarse)")
    const update = () => setIsTouchDevice(query.matches)
    update()
    query.addEventListener?.("change", update)
    return () => query.removeEventListener?.("change", update)
  }, [])

  useEffect(() => {
    // Suppress ResizeObserver errors that can occur with ReactFlow
    const handleResizeObserverError = (e: ErrorEvent) => {
      if (e.message === "ResizeObserver loop completed with undelivered notifications.") {
        e.preventDefault()
        e.stopPropagation()
        return false
      }
    }

    window.addEventListener("error", handleResizeObserverError)

    return () => {
      window.removeEventListener("error", handleResizeObserverError)
    }
  }, [])

  // Get mode-specific configuration
  const getModeConfig = () => {
    switch (mode) {
      case "scientist":
        return {
          title: "Scientific DNA Modeling",
          subtitle: "Advanced genetic research platform",
          icon: <Microscope className="w-5 h-5" />,
          color: "from-blue-600 to-cyan-600",
          description: "Professional-grade genetic modeling with scientific accuracy",
          showCoins: false,
          showAchievements: false,
          showShop: true,
          generateButtonText: "Generate Scientific Model",
          generateButtonIcon: <Microscope className="w-4 h-4 mr-2" />,
        }
      case "educational":
        return {
          title: "Learning Lab",
          subtitle: "Interactive genetics education",
          icon: <GraduationCap className="w-5 h-5" />,
          color: "from-green-600 to-emerald-600",
          description: "Learn genetics through hands-on experimentation",
          showCoins: false,
          showAchievements: true,
          showShop: true,
          generateButtonText: "Create Learning Example",
          generateButtonIcon: <GraduationCap className="w-4 h-4 mr-2" />,
        }
      default: // fun mode
        return {
          title: "DNA Builder",
          subtitle: "Drag nodes to create a life",
          icon: <Gamepad2 className="w-5 h-5" />,
          color: "from-purple-600 to-fuchsia-600",
          description: "Gamified life creation experience",
          showCoins: true,
          showAchievements: true,
          showShop: true,
          generateButtonText: "Generate Life",
          generateButtonIcon: <Sparkles className="w-4 h-4 mr-2" />,
        }
    }
  }

  const modeConfig = getModeConfig()
  
  // Define tab values in order
  const tabValues = ['genetic', 'environment', 'psychological', ...(modeConfig.showShop ? ['purchased'] : [])]
  
  // Handle keyboard navigation for tabs
  const handleTabKeyNavigation = useCallback((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowRight':
          e.preventDefault()
          const direction = e.key === 'ArrowLeft' ? -1 : 1
          const newIndex = Math.max(0, Math.min(tabValues.length - 1, currentTabIndex + direction))
          setCurrentTabIndex(newIndex)
          
          // Scroll to the active tab
          if (tabsListRef.current) {
            const scrollAmount = direction * 120
            tabsListRef.current.scrollBy({
              left: scrollAmount,
              behavior: 'smooth'
            })
          }
          break
      }
    }
  }, [currentTabIndex, tabValues.length])
  
  // Add keyboard event listener
  useEffect(() => {
    window.addEventListener('keydown', handleTabKeyNavigation)
    return () => window.removeEventListener('keydown', handleTabKeyNavigation)
  }, [handleTabKeyNavigation])
  
  // Tutorial initialization and local storage management
  useEffect(() => {
    // Check if user has completed tutorial for this mode
    const tutorialKey = `genomecraft_tutorial_completed_${mode}`
    const completed = localStorage.getItem(tutorialKey) === 'true'
    // Phones get the short phone guide instead of the desktop tutorials, so there is nothing to nag about
    const onPhone = window.matchMedia("(max-width: 767px)").matches
    setHasCompletedTutorial(completed || onPhone)
    
    // Load educational progress from localStorage
    if (mode === "educational") {
      try {
        const savedProgress = localStorage.getItem('genomecraft_educational_progress')
        if (savedProgress) {
          setEducationalProgress(JSON.parse(savedProgress))
        }
      } catch (error) {
        console.error('Error loading educational progress:', error)
      }
    }
    
    // Show tutorial automatically for fun mode if not completed
    if (mode === "fun" && !completed) {
      // Delay tutorial to let the interface load
      const timer = setTimeout(() => {
        // Phones get the short phone guide instead of the 10-step desktop tour
        if (window.matchMedia("(max-width: 767px)").matches) return
        setShowTutorial(true)
      }, 1000)
      return () => clearTimeout(timer)
    }
    
    // Show educational welcome modal on first visit
    if (mode === "educational" && !completed && !onPhone) {
      const timer = setTimeout(() => {
        setShowEducationalWelcome(true)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [mode])
  
  // Tutorial completion handlers
  const handleTutorialComplete = () => {
    const tutorialKey = `genomecraft_tutorial_completed_${mode}`
    localStorage.setItem(tutorialKey, 'true')
    setHasCompletedTutorial(true)
    setShowTutorial(false)
    
    // Give bonus coins for completing tutorial in fun mode
    if (mode === "fun") {
      setUserCoins(prev => prev + 100)
      toast({
        title: "🎉 Tutorial Complete!",
        description: "Welcome bonus: +100 coins! Ready to start creating?",
      })
    }
  }
  
  const handleTutorialClose = () => {
    setShowTutorial(false)
  }
  
  const handleReplayTutorial = () => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      window.dispatchEvent(new Event(MOBILE_TUTORIAL_EVENT))
      return
    }
    setShowTutorial(true)
  }

  // Function to get user-friendly node names for fun and educational modes
  const getFunModeNodeName = (nodeId: string, originalLabel: string) => {
    if (mode === "scientist") return originalLabel
    
    // Map of scientific node IDs to fun, user-friendly names
    const funNodeNames: Record<string, string> = {
      // Genetic nodes (simplified from scientific names)
      "comt-val158met": "Brain Power",
      "apoe-e4": "Memory Gene",
      "5httlpr": "Mood Stability",
      "bdnf-val66met": "Learning Ability",
      "drd4-vntr": "Adventure Seeking",
      "maoa-vntr": "Temper Control",
      "cacna1c": "Emotional Balance",
      "disc1": "Brain Development",
      "nrg1": "Social Skills",
      "slc6a4": "Happiness Trait",
      "tph2": "Mood Regulation",
      "oxtr": "Empathy Gene",
      
      // Environment nodes (simplified)
      "prenatal-nutrition": "Early Nutrition",
      "early-ses": "Family Wealth",
      "educational-attainment": "School Quality",
      "social-support": "Support Network",
      "stress-exposure": "Life Stress",
      "toxin-exposure": "Environmental Toxins",
      "physical-activity": "Exercise Level",
      "sleep-quality": "Sleep Quality",
      "nutrition-quality": "Diet Quality",
      "trauma-exposure": "Childhood Trauma",
      "cultural-factors": "Cultural Background",
      "urbanization": "Living Environment",
      
      // Psychological nodes (simplified)
      "executive-function": "Focus & Planning",
      "working-memory": "Working Memory",
      "cognitive-flexibility": "Mental Flexibility",
      "emotional-regulation": "Emotional Control",
      "social-cognition": "Social Awareness",
      "attention-control": "Attention Span",
      "processing-speed": "Thinking Speed",
      "verbal-fluency": "Communication Skills",
      "memory-consolidation": "Long-term Memory",
      "stress-reactivity": "Stress Response",
      "reward-sensitivity": "Motivation Level",
      "impulse-control": "Self-Control"
    }
    
    return funNodeNames[nodeId] || originalLabel
  }

  // Function to get user-friendly descriptions for fun and educational modes
  const getFunModeDescription = (nodeId: string, originalDescription: string) => {
    if (mode === "scientist") return originalDescription
    
    // Educational mode gets more detailed, learning-focused descriptions
    if (mode === "educational") {
      const educationalDescriptions: Record<string, string> = {
        // Genetic nodes - educational focus
        "comt-val158met": "The COMT gene affects dopamine metabolism in the prefrontal cortex, influencing cognitive performance, working memory, and executive function. This teaches how single genes can impact complex cognitive traits.",
        "apoe-e4": "The APOE-E4 allele demonstrates how genetic variants can increase disease risk (Alzheimer's) while potentially providing evolutionary advantages. A great example of trade-offs in genetics.",
        "5httlpr": "This serotonin transporter gene polymorphism shows how neurotransmitter regulation affects mood and stress response. Illustrates gene-environment interactions in mental health.",
        "bdnf-val66met": "BDNF (Brain-Derived Neurotrophic Factor) demonstrates neuroplasticity genes. Learn how this protein helps neurons grow and form new connections, affecting learning and memory.",
        "drd4-vntr": "The DRD4 gene affects dopamine receptors, showing the genetic basis of personality traits like novelty-seeking. Illustrates how genes influence behavior.",
        "maoa-vntr": "This gene regulates monoamine oxidase A enzyme, demonstrating how genetics can influence aggression and impulse control, especially when combined with environmental factors.",
        "cacna1c": "This gene builds a calcium channel that helps brain cells send signals. A good example of pleiotropy, where one gene is linked to several different conditions.",
        "disc1": "DISC1 helps guide neurons to the right place while the brain is being built. It shows how genes act as construction instructions during early development.",
        "nrg1": "Neuregulin 1 helps neurons form and strengthen their connections. Use it to explore how genes support synaptic plasticity, the basis of learning.",
        "slc6a4": "This gene recycles serotonin between neurons. A clear example of how a single transporter protein can influence mood regulation.",
        "tph2": "TPH2 controls an enzyme that produces serotonin in the brain. It demonstrates how a gene sets the available supply of a neurotransmitter.",
        "oxtr": "The oxytocin receptor gene affects how strongly cells respond to oxytocin. It illustrates the biological basis of bonding, trust and empathy.",
        
        // Environment nodes - educational focus
        "prenatal-nutrition": "Prenatal nutrition demonstrates critical periods in development. Learn how maternal diet affects fetal brain development through epigenetic mechanisms and nutrient availability.",
        "early-ses": "Socioeconomic status illustrates how environmental factors can amplify or suppress genetic potential. Understand the importance of equal opportunity in human development.",
        "educational-attainment": "Education quality shows environmental effects on cognitive development. Learn how enriched environments can enhance genetic predispositions for intelligence.",
        "social-support": "Social support demonstrates the importance of relationships for healthy development. Study how social bonds affect stress response and mental health outcomes.",
        "stress-exposure": "Chronic stress exposure shows how environment can affect gene expression through epigenetic mechanisms. Learn about the HPA axis and stress physiology.",
        "toxin-exposure": "Exposure to substances such as lead or mercury shows that the environment can physically alter a developing brain. A clear case of nurture acting on biology.",
        "physical-activity": "Exercise raises BDNF levels and supports the growth of new neurons. Use it to study how behaviour can physically change the brain.",
        "sleep-quality": "Sleep is when memories are consolidated and the brain clears metabolic waste. Explore why one daily behaviour has such large cognitive effects.",
        "nutrition-quality": "Diet supplies the raw materials for neurotransmitters and cell membranes. Shows how everyday inputs shape brain chemistry.",
        "trauma-exposure": "Adverse childhood experiences demonstrate how early stress can leave lasting epigenetic marks that change how genes are switched on and off.",
        "cultural-factors": "Culture shapes values, language and learning styles. Use it to see how environment operates at the level of whole communities, not just individuals.",
        "urbanization": "Urban and rural settings differ in noise, green space, pollution and social density. A good way to study environment at the population scale.",
        
        // Psychological nodes - educational focus
        "executive-function": "Executive function encompasses cognitive control processes. Learn about the prefrontal cortex and how it develops through childhood and adolescence.",
        "working-memory": "Working memory is central to cognitive ability. Understand how information is temporarily stored and manipulated, and its role in learning.",
        "emotional-regulation": "Emotional regulation develops through childhood. Learn about the limbic system and how emotional control emerges from brain maturation and experience.",
        "social-cognition": "Social cognition includes theory of mind and perspective-taking. Study how humans develop the ability to understand others' mental states.",
        "cognitive-flexibility": "Cognitive flexibility is the ability to switch strategies when the rules change. Study how the brain adapts instead of repeating old habits.",
        "attention-control": "Attention uses separate networks for staying alert, orienting to something new, and filtering out distractions. Explore how focus is actually built.",
        "processing-speed": "Processing speed measures how quickly the brain handles information, largely reflecting myelination. Shows how brain structure affects performance.",
        "verbal-fluency": "Verbal fluency draws on both stored language and executive search strategies. A useful window into how two brain systems cooperate.",
        "memory-consolidation": "Consolidation turns short-term experiences into long-term memories, mainly through the hippocampus during sleep. Learn how memories become durable.",
        "stress-reactivity": "This is how strongly the HPA axis and cortisol respond to pressure. Explore why an identical stressor affects different people very differently.",
        "reward-sensitivity": "Reward sensitivity reflects how strongly the dopamine system responds to positive outcomes, shaping motivation and habit formation.",
        "impulse-control": "Impulse control is the ability to pause before acting and delay gratification. It matures slowly through adolescence alongside the prefrontal cortex.",
        
        // Outcome nodes - educational focus
        "cognitive-performance": "A combined measure of reasoning and accumulated knowledge. Use it to see how many genetic and environmental inputs add up to a single outcome.",
        "academic-achievement": "School performance in reading, mathematics and science. Shows how biology and opportunity jointly produce a real-world result.",
        "mental-health-index": "An overall picture of psychological wellbeing. Demonstrates that mental health emerges from many interacting factors, never a single gene.",
        "social-functioning": "How well someone forms and maintains relationships. Connects underlying biological traits to everyday social life.",
        "occupational-success": "Career progress and job satisfaction. A long-term outcome shaped by traits, environment and chance together.",
        "physical-health": "Overall physical wellbeing across the lifespan. Useful for exploring how mind and body outcomes are linked.",
      }
      return educationalDescriptions[nodeId] || originalDescription
    }
    
    const funDescriptions: Record<string, string> = {
      // Genetic nodes
      "comt-val158met": "Affects how smart and focused you can be! Higher values mean better thinking power.",
      "apoe-e4": "Influences memory and brain health as you age. Important for keeping your mind sharp!",
      "5httlpr": "Controls how stable your moods are and how you handle stress. Affects your emotional balance.",
      "bdnf-val66met": "Determines how easily you learn new things and adapt to change. Great for picking up skills!",
      "drd4-vntr": "Makes you more likely to seek adventures and try new experiences. Perfect for thrill-seekers!",
      "maoa-vntr": "Affects how well you control your temper and aggressive impulses. Helps with patience.",
      "cacna1c": "Influences your emotional stability and mental health. Important for feeling balanced.",
      "disc1": "Affects how your brain develops and functions. Key for overall brain health.",
      "nrg1": "Influences your social skills and ability to connect with others. Great for making friends!",
      "slc6a4": "Controls your baseline happiness and mood. Affects how positive you naturally feel.",
      "tph2": "Regulates mood and emotional responses. Helps determine your emotional patterns.",
      "oxtr": "The 'empathy gene' - affects how well you understand and care about others' feelings.",
      
      // Environment nodes
      "prenatal-nutrition": "How well you were nourished before birth. Affects brain development and health.",
      "early-ses": "Your family's wealth and resources during childhood. Impacts opportunities and stress.",
      "educational-attainment": "The quality of schools and education you receive. Shapes knowledge and skills.",
      "social-support": "How many people care about and help you. Having good friends and family matters!",
      "stress-exposure": "How much stress and pressure you experience in life. Less is usually better!",
      "toxin-exposure": "Harmful chemicals in your environment. Clean air and water help you thrive!",
      "physical-activity": "How much you exercise and stay active. Great for both body and mind!",
      "sleep-quality": "How well you sleep each night. Good sleep = better everything!",
      "nutrition-quality": "How healthy your diet is. Good food fuels your brain and body!",
      "trauma-exposure": "Difficult or traumatic experiences in childhood. Can affect development.",
      "cultural-factors": "Your cultural background and traditions. Shapes values and worldview.",
      "urbanization": "Whether you live in a city, suburbs, or countryside. Each has unique benefits!",
      
      // Psychological nodes
      "executive-function": "Your ability to focus, plan ahead, and stay organized. Great for getting things done!",
      "working-memory": "How much information you can hold and use in your mind at once.",
      "cognitive-flexibility": "How easily you can switch between different ideas or adapt to new situations.",
      "emotional-regulation": "How well you can control and manage your emotions when things get intense.",
      "social-cognition": "Your ability to read social cues and understand what others are thinking.",
      "attention-control": "How well you can focus on what matters and ignore distractions.",
      "processing-speed": "How quickly your brain can work through information and make decisions.",
      "verbal-fluency": "How well you express yourself with words and communicate your ideas.",
      "memory-consolidation": "Your ability to form lasting memories and recall them when needed.",
      "stress-reactivity": "How your body and mind respond to stressful situations.",
      "reward-sensitivity": "How motivated you get by rewards and positive outcomes.",
      "impulse-control": "Your ability to resist temptation and think before acting."
    }
    
    return funDescriptions[nodeId] || originalDescription
  }

  // Gamification functions for fun mode
  const calculateXpNeeded = (level: number) => Math.floor(100 * Math.pow(1.5, level - 1))
  
  const addXp = (amount: number) => {
    if (mode !== "fun") return
    
    // Check for combo system
    const now = Date.now()
    const timeSinceLastAction = now - lastActionTime
    
    let comboMultiplier = 1
    if (timeSinceLastAction < 3000) { // 3 seconds for combo
      setComboCounter(prev => prev + 1)
      comboMultiplier = Math.min(2, 1 + (comboCounter * 0.1)) // Max 2x combo multiplier
      
      if (comboCounter >= 5) {
        setFunModeEffects(prev => ({ ...prev, celebration: true }))
        setTimeout(() => setFunModeEffects(prev => ({ ...prev, celebration: false })), 2000)
      }
    } else {
      setComboCounter(0)
    }
    setLastActionTime(now)
    
    const bonusXp = Math.floor(amount * multiplier * comboMultiplier)
    const newXp = userXp + bonusXp
    const xpNeeded = calculateXpNeeded(userLevel)
    
    setUserXp(newXp)
    
    // Trigger particle effects for big XP gains
    if (bonusXp > 20) {
      setFunModeEffects(prev => ({ ...prev, particles: true }))
      setTimeout(() => setFunModeEffects(prev => ({ ...prev, particles: false })), 1500)
    }
    
    if (newXp >= xpNeeded) {
      setUserLevel(prev => prev + 1)
      setUserXp(newXp - xpNeeded)
      
      // Level up effects
      setFunModeEffects(prev => ({ ...prev, levelUp: true }))
      setTimeout(() => setFunModeEffects(prev => ({ ...prev, levelUp: false })), 3000)
      
      toast({
        title: "🎉 LEVEL UP! 🎉",
        description: `Welcome to level ${userLevel + 1}! Bonus: 50 coins + special rewards!`,
      })
      
      setUserCoins(prev => prev + 50 + (userLevel * 5)) // Scaling bonus
    }
    
    if (bonusXp > amount || comboCounter > 0) {
      const effects = []
      if (bonusXp > amount) effects.push(`Streak: ${multiplier.toFixed(1)}x`)
      if (comboCounter > 0) effects.push(`Combo: x${comboCounter}`)
      
      toast({
        title: `Bonus XP! (+${bonusXp - amount})`,
        description: effects.join(' • '),
      })
    }
  }
  
  const addCoins = (amount: number) => {
    if (mode !== "fun") return
    
    const bonusCoins = Math.floor(amount * multiplier)
    setUserCoins(prev => prev + bonusCoins)
    
    if (bonusCoins > amount) {
      toast({
        title: `Bonus Coins! (+${bonusCoins - amount})`,
        description: `Streak multiplier: ${multiplier.toFixed(1)}x`,
      })
    }
  }
  
  const updateStreak = () => {
    if (mode !== "fun") return
    
    const today = new Date().toDateString()
    
    if (lastPlayDate) {
      const lastDate = new Date(lastPlayDate)
      const daysDiff = Math.floor((new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysDiff === 1) {
        // Consecutive day - increase streak
        setStreak(prev => {
          const newStreak = prev + 1
          setMultiplier(1.0 + (newStreak * 0.1)) // 10% bonus per streak day
          return newStreak
        })
        
        toast({
          title: `Daily Streak: ${streak + 1} days! 🔥`,
          description: `Multiplier bonus: ${(1.0 + ((streak + 1) * 0.1)).toFixed(1)}x`,
        })
      } else if (daysDiff > 1) {
        // Streak broken
        setStreak(0)
        setMultiplier(1.0)
      }
    } else {
      setStreak(1)
      setMultiplier(1.1)
    }
    
    setLastPlayDate(today)
  }

  // Function to refresh shop items
  const refreshShopItems = useCallback(() => {
    // This would typically fetch new items from an API
    // For now, we'll just show a toast notification
    toast({
      title: "Shop Refreshed!",
      description: "New items are now available in the shop",
    })

    // Give the user some bonus coins for logging in
    const dailyBonus = 25
    setUserCoins((prev) => prev + dailyBonus)

    toast({
      title: "Daily Bonus!",
      description: `You received ${dailyBonus} coins for logging in today`,
    })
  }, [toast])

  // Initialize localStorage safely after component mounts
  useEffect(() => {
    try {
      const stored = localStorage.getItem("shopLastUpdated")
      if (stored) {
        setShopLastUpdated(new Date(stored))
      } else {
        localStorage.setItem("shopLastUpdated", new Date().toString())
      }
    } catch (error) {
      console.error("Error accessing localStorage:", error)
    }
  }, [])

  // Check if user should see research tutorial
  useEffect(() => {
    if (mode === "scientist") {
      try {
        const tutorialCompleted = localStorage.getItem('research-tutorial-completed') === 'true'
        const interactiveTutorialCompleted = localStorage.getItem('interactive-research-tutorial-completed') === 'true'
        const tutorialSkipped = localStorage.getItem('research-tutorial-skipped') === 'true'
        const hasSeenTutorial = tutorialCompleted || interactiveTutorialCompleted || tutorialSkipped
        
        // Phones use the short phone guide instead of the interactive research tutorial
        const onPhone = window.matchMedia("(max-width: 767px)").matches
        setHasSeenResearchTutorial(hasSeenTutorial || onPhone)
        
        // Show tutorial if user hasn't seen it yet
        if (!hasSeenTutorial && !onPhone) {
          // Show welcome overlay instead of direct tutorial
          setTimeout(() => {
            setShowResearchWelcome(true)
          }, 1000)
        }
      } catch (error) {
        console.error('Error checking tutorial status:', error)
      }
    }
  }, [mode, toast])
  const [shopRefreshTime, setShopRefreshTime] = useState<string>("")

  // Filter nodes based on search term
  useEffect(() => {
    setFilteredGenetic(
      geneticNodes.filter(
        (node) =>
          node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (node.description && node.description.toLowerCase().includes(searchTerm.toLowerCase())),
      ),
    )
    setFilteredEnvironment(
      environmentNodes.filter(
        (node) =>
          node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (node.description && node.description.toLowerCase().includes(searchTerm.toLowerCase())),
      ),
    )
    setFilteredPsychological(
      psychologicalNodes.filter(
        (node) =>
          node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (node.description && node.description.toLowerCase().includes(searchTerm.toLowerCase())),
      ),
    )
  }, [searchTerm])

  // Initialize and check daily objectives
  useEffect(() => {
    try {
      // Check if we need to generate new objectives
      const lastGenerated = localStorage.getItem("objectivesGeneratedDate")
      const today = new Date().toDateString()

      let objectives = []

      if (lastGenerated !== today) {
        // Generate new objectives
        objectives = generateDailyObjectives()
        try {
          localStorage.setItem("dailyObjectives", JSON.stringify(objectives))
          localStorage.setItem("objectivesGeneratedDate", today)
        } catch (error) {
          console.error("Error saving to localStorage:", error)
        }
      } else {
        // Load existing objectives
        try {
          const savedObjectives = localStorage.getItem("dailyObjectives")
          objectives = savedObjectives ? JSON.parse(savedObjectives) : generateDailyObjectives()
        } catch (error) {
          console.error("Error loading from localStorage:", error)
          objectives = generateDailyObjectives()
        }
      }

      setDailyObjectives(objectives)

      // Check for unclaimed rewards
      const hasUnclaimed = objectives.some((obj) => obj.completed && !obj.claimed)
      setHasUnclaimedRewards(hasUnclaimed)

      // Load achievements
      try {
        const savedAchievements = localStorage.getItem("achievements")
        if (savedAchievements) {
          setAchievements(JSON.parse(savedAchievements))
        }
      } catch (error) {
        console.error("Error loading achievements:", error)
      }
    } catch (error) {
      console.error("Error in objectives initialization:", error)
      // Fallback to empty objectives to prevent app crash
      setDailyObjectives([])
    }
  }, [])

  // Initialize ReactFlow
  const onInit = useCallback((instance) => {
    console.log("ReactFlow initialized")
    setReactFlowInstance(instance)

    // Add a small delay before fitting the view to ensure proper initialization
    setTimeout(() => {
      if (instance) {
        instance.fitView({ padding: 0.2 })
      }
    }, 200)
  }, [])

  // Generate random daily objectives
  const generateDailyObjectives = useCallback(() => {
    const possibleObjectives = [
      // Basic objectives
      { id: "add-nodes", description: "Add 5 nodes to your DNA canvas", target: 5, reward: 30 },
      { id: "create-connections", description: "Create 3 connections between nodes", target: 3, reward: 25 },
      { id: "generate-life", description: "Generate a life simulation", target: 1, reward: 20 },
      { id: "use-trait", description: "Use a trait from the shop", target: 1, reward: 20 },

      // Trait-based objectives
      { id: "add-genetic-traits", description: "Add 3 genetic traits to your canvas", target: 3, reward: 25 },
      { id: "add-environment-traits", description: "Add 3 environment traits to your canvas", target: 3, reward: 25 },
      {
        id: "add-psychological-traits",
        description: "Add 3 psychological traits to your canvas",
        target: 3,
        reward: 25,
      },

      // Score-based objectives
      { id: "high-happiness", description: "Generate a life with 80+ happiness score", target: 1, reward: 50 },
      { id: "high-intelligence", description: "Generate a life with 85+ intelligence", target: 1, reward: 45 },
      { id: "high-creativity", description: "Generate a life with 85+ creativity", target: 1, reward: 45 },
      { id: "high-empathy", description: "Generate a life with 85+ empathy", target: 1, reward: 45 },
      { id: "high-career", description: "Generate a life with 85+ career score", target: 1, reward: 50 },
      { id: "high-relationship", description: "Generate a life with 85+ relationship score", target: 1, reward: 50 },
      { id: "high-mental-health", description: "Generate a life with 85+ mental health score", target: 1, reward: 50 },
      { id: "high-wealth", description: "Generate a life with 85+ wealth score", target: 1, reward: 55 },
      { id: "high-fame", description: "Generate a life with 80+ fame score", target: 1, reward: 55 },

      // Career-based objectives
      { id: "generate-doctor", description: "Generate a life with Doctor career", target: 1, reward: 60 },
      { id: "generate-artist", description: "Generate a life with Artist career", target: 1, reward: 60 },
      { id: "generate-scientist", description: "Generate a life with Scientist career", target: 1, reward: 60 },
      { id: "generate-entrepreneur", description: "Generate a life with Entrepreneur career", target: 1, reward: 60 },

      // Relationship-based objectives
      { id: "generate-married", description: "Generate a life with Married status", target: 1, reward: 40 },

      // Education-based objectives
      { id: "generate-graduate", description: "Generate a life with Graduate Degree", target: 1, reward: 45 },

      // Quantity objectives
      { id: "add-many-nodes", description: "Add 10 nodes to your DNA canvas", target: 10, reward: 50 },
      { id: "create-many-connections", description: "Create 8 connections between nodes", target: 8, reward: 45 },
      { id: "generate-multiple-lives", description: "Generate 3 different lives", target: 3, reward: 65 },

      // Complex objectives
      { id: "balanced-scores", description: "Generate a life with all scores above 70", target: 1, reward: 75 },
      { id: "complex-dna", description: "Create a DNA with at least 15 nodes", target: 15, reward: 70 },
      { id: "long-lived", description: "Generate a life with 85+ life expectancy", target: 1, reward: 55 },
      
      // Fun Mode Special Objectives
      { id: "streak-starter", description: "🔥 Start a 3-day login streak", target: 3, reward: 100 },
      { id: "mini-game-master", description: "🎮 Score 25+ points in mini-games", target: 25, reward: 80 },
      { id: "celebration-trigger", description: "🎉 Trigger 3 celebration animations", target: 3, reward: 60 },
      { id: "reaction-collector", description: "✨ Collect 10 positive reactions", target: 10, reward: 50 },
      { id: "shop-explorer", description: "🛍️ Purchase 2 items from the shop", target: 2, reward: 70 },
      { id: "booster-user", description: "⚡ Activate a booster item", target: 1, reward: 90 },
      { id: "legendary-life", description: "👑 Create a life with 90+ in any score", target: 1, reward: 100 },
      { id: "social-butterfly", description: "🦋 Generate 2 lives with 80+ relationship scores", target: 2, reward: 85 },
      { id: "speed-creator", description: "⚡ Generate 3 lives in under 10 minutes", target: 3, reward: 120 },
      { id: "trait-master", description: "🧬 Use 20 different traits in one session", target: 20, reward: 150 },
      { id: "achievement-hunter", description: "🏆 Unlock 2 achievements today", target: 2, reward: 200 },
    ]

    // In fun mode, prioritize fun objectives
    let selected
    if (mode === "fun") {
      const funObjectives = possibleObjectives.filter(obj => 
        obj.description.includes("🔥") || obj.description.includes("🎮") || 
        obj.description.includes("🎉") || obj.description.includes("✨") || 
        obj.description.includes("🛍️") || obj.description.includes("⚡") ||
        obj.description.includes("👑") || obj.description.includes("🦋") ||
        obj.description.includes("🧬") || obj.description.includes("🏆")
      )
      const regularObjectives = possibleObjectives.filter(obj => !funObjectives.includes(obj))
      
      // Pick 1-2 fun objectives and fill the rest with regular ones
      const shuffledFun = [...funObjectives].sort(() => 0.5 - Math.random())
      const shuffledRegular = [...regularObjectives].sort(() => 0.5 - Math.random())
      
      selected = [...shuffledFun.slice(0, 2), ...shuffledRegular.slice(0, 1)]
    } else {
      // For other modes, use regular selection
      const shuffled = [...possibleObjectives].sort(() => 0.5 - Math.random())
      selected = shuffled.slice(0, 3)
    }

    return selected.map((obj) => ({
      ...obj,
      completed: false,
      progress: 0,
    }))
  }, [])

  // Update objective progress
  const updateObjectiveProgress = useCallback(
    (objectiveId: string, increment = 1) => {
      setDailyObjectives((prev) => {
        const updated = prev.map((obj) => {
          if (obj.id === objectiveId && !obj.completed) {
            const newProgress = (obj.progress || 0) + increment
            const completed = newProgress >= (obj.target || 1)

            if (completed && !obj.completed) {
              toast({
                title: "Objective Completed!",
                description: `You've completed: ${obj.description}`,
              })
              setHasUnclaimedRewards(true)
            }

            return {
              ...obj,
              progress: newProgress,
              completed: completed,
            }
          }
          return obj
        })

        try {
          localStorage.setItem("dailyObjectives", JSON.stringify(updated))
        } catch (error) {
          console.error("Error saving objectives to localStorage:", error)
        }

        return updated
      })
    },
    [toast],
  )

  // Claim objective rewards
  const handleCompleteObjective = useCallback(
    (objectiveId: string) => {
      setDailyObjectives((prev) => {
        const updated = prev.map((obj) => {
          if (obj.id === objectiveId && obj.completed && !obj.claimed) {
            // Add coins
            setUserCoins((coins) => coins + obj.reward)

            toast({
              title: "Reward Claimed!",
              description: `You received ${obj.reward} coins`,
            })

            return {
              ...obj,
              claimed: true,
            }
          }
          return obj
        })

        // Check if there are still unclaimed rewards
        const stillHasUnclaimed = updated.some((obj) => obj.completed && !obj.claimed)
        setHasUnclaimedRewards(stillHasUnclaimed)

        try {
          localStorage.setItem("dailyObjectives", JSON.stringify(updated))
        } catch (error) {
          console.error("Error saving objectives to localStorage:", error)
        }

        return updated
      })
    },
    [toast],
  )

  // Handle node connections
  const onConnect = useCallback(
    (params: Connection | Edge) => {
      // Only allow connections from source to target if they're different nodes
      if (params.source !== params.target) {
        setEdges((eds) =>
          addEdge(
            {
              ...params,
              animated: true,
              style: {
                stroke: "url(#edge-gradient)",
                strokeWidth: 2,
                opacity: 0.8,
              },
            },
            eds,
          ),
        )

        // Add haptic feedback for mobile devices
        if (isMobile && window.navigator && window.navigator.vibrate) {
          window.navigator.vibrate(50) // Short vibration for feedback
        }

        // Add XP for creating connections
        if (modeConfig.showCoins) {
          setUserXp((prev) => prev + 5)
        }
      } else {
        // Previously this failed silently, which left users unsure whether the
        // app was broken. Explain the rule instead.
        toast({
          title: "Can't connect a node to itself",
          description: "Drag from this node's handle to a handle on a different node.",
          variant: "destructive",
        })
        return
      }
      updateObjectiveProgress("create-connections")
    },
    [setEdges, isMobile, updateObjectiveProgress, modeConfig.showCoins, toast],
  )

  // Handle drag over for node dropping
  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
  }, [])

  // Calculate node position when dropped
  const calculateNodePosition = useCallback(
    (type: string, clientX: number, clientY: number) => {
      if (!reactFlowWrapper.current || !reactFlowInstance) return { x: 0, y: 0 }

      try {
        const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect()
        const position = reactFlowInstance.screenToFlowPosition({
          x: clientX - reactFlowBounds.left,
          y: clientY - reactFlowBounds.top,
        })

        return position
      } catch (error) {
        console.error("Error calculating node position:", error)
        return { x: 0, y: 0 }
      }
    },
    [reactFlowInstance],
  )

  // Handle node dropping
  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault()

      const type = event.dataTransfer.getData("application/reactflow/type")
      let nodeData

      try {
        nodeData = JSON.parse(event.dataTransfer.getData("application/reactflow/data"))
      } catch (error) {
        console.error("Error parsing node data:", error)
        return
      }

      if (!type || !reactFlowInstance) {
        return
      }

      // Calculate position
      const position = calculateNodePosition(type, event.clientX, event.clientY)

      // Apply friendly label/description transforms for fun and educational modes.
      // Scientist mode intentionally keeps the raw research text.
      const transformedData = { ...nodeData }
      if (mode !== "scientist") {
        transformedData.label = getFunModeNodeName(nodeData.id, nodeData.label)
        transformedData.description = getFunModeDescription(nodeData.id, nodeData.description || "")
      }
      
      const newNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: transformedData,
      }

      setNodes((nds) => nds.concat(newNode))

      // Add XP for adding nodes
      if (modeConfig.showCoins) {
        setUserXp((prev) => prev + 10)
      }
      updateObjectiveProgress("add-nodes")
    },
    [reactFlowInstance, setNodes, calculateNodePosition, updateObjectiveProgress, modeConfig.showCoins, mode],
  )

  // Handle node drag start
  const onDragStart = useCallback(
    (event: React.DragEvent<HTMLDivElement>, nodeType: string, data: any) => {
      event.dataTransfer.setData("application/reactflow/type", nodeType)
      event.dataTransfer.setData("application/reactflow/data", JSON.stringify(data))
      event.dataTransfer.effectAllowed = "move"

      // Add touch feedback for mobile
      if (isMobile && window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(50) // Short vibration for feedback
      }
    },
    [isMobile],
  )

  // Tap-to-add fallback for touch devices.
  //
  // The palette uses HTML5 drag-and-drop, which never fires on touch screens,
  // so dragging a node onto the canvas is impossible on a phone or tablet.
  // Tapping places the node in the middle of the current viewport instead.
  // This is additive: desktop drag-and-drop is untouched.
  const addNodeFromPalette = useCallback(
    (nodeType: string, data: any) => {
      if (!reactFlowInstance || !reactFlowWrapper.current) return
      if (isMobile) setSidebarCollapsed(true)

      const bounds = reactFlowWrapper.current.getBoundingClientRect()
      // Small scatter so repeated taps don't stack exactly on top of each other
      const jitter = () => (Math.random() - 0.5) * 70
      const position = calculateNodePosition(
        nodeType,
        bounds.left + bounds.width / 2 + jitter(),
        bounds.top + bounds.height / 2 + jitter(),
      )

      const transformedData = { ...data }
      if (mode !== "scientist") {
        transformedData.label = getFunModeNodeName(data.id, data.label)
        transformedData.description = getFunModeDescription(data.id, data.description || "")
      }

      setNodes((nds) =>
        nds.concat({
          id: `${nodeType}-${Date.now()}`,
          type: nodeType,
          position,
          data: transformedData,
        }),
      )

      if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(30)
      }

      if (modeConfig.showCoins) {
        setUserXp((prev) => prev + 10)
      }
      updateObjectiveProgress("add-nodes")

      toast({
        title: "Node added",
        description: `"${transformedData.label}" was placed on your canvas.`,
      })
    },
    [reactFlowInstance, calculateNodePosition, setNodes, modeConfig.showCoins, updateObjectiveProgress, toast, mode],
  )

  // Add outcome nodes
  const addOutcomeNodes = useCallback(() => {
    const newNodes = outcomeNodeTemplates.map((template, index) => {
      // Apply friendly label/description transforms for fun and educational modes
      const transformedTemplate = { ...template }
      if (mode !== "scientist") {
        transformedTemplate.label = getFunModeNodeName(template.id, template.label)
        transformedTemplate.description = getFunModeDescription(template.id, template.description || "")
      }
      
      return {
        id: `outcomeNode-${template.id}-${Date.now()}`,
        type: "outcomeNode",
        position: { x: 800, y: 100 + index * 180 },
        data: transformedTemplate,
      }
    })

    setNodes((nds) => [...nds, ...newNodes])

    setTimeout(() => {
      if (reactFlowInstance) {
        reactFlowInstance.fitView({ padding: 0.2 })
      }
    }, 100)

    // Add XP for adding outcome nodes
    if (modeConfig.showCoins) {
      setUserXp((prev) => prev + 15)
    }

    toast({
      title: "Outcomes Added",
      description: "Outcome nodes have been added to your canvas",
    })
  }, [setNodes, reactFlowInstance, toast, modeConfig.showCoins, mode])

  // Show subscription modal instead of toggling premium directly
  const togglePremium = () => {
    setShowSubscriptionModal(true)
  }

  // Handle demo plan changes for testing
  const handleDemoPlanChange = (planType: 'basic' | 'premium' | 'pro') => {
    // Update premium manager
    premiumManager.setPlan(planType)
    setIsPremium(planType !== "basic")

    // Update user state based on the plan
    if (planType !== "basic") {
      // Give bonus coins for premium subscribers
      if (modeConfig.showCoins) {
        setUserCoins((prev) => prev + 500)
      }
    }
  }

  // Add a new function to handle successful subscription
  const handleSuccessfulSubscription = (planType: string) => {
    // Update premium manager
    premiumManager.setPlan(planType)
    setIsPremium(planType !== "basic")

    toast({
      title: "Subscription Updated",
      description: `You are now on the ${planType} plan!`,
    })

    // Update user state based on the plan
    if (planType !== "basic") {
      // Give bonus coins for premium subscribers
      if (modeConfig.showCoins) {
        setUserCoins((prev) => prev + 500)

        toast({
          title: "Premium Bonus!",
          description: "You received 500 coins as a premium subscriber!",
        })
      }
    }
  }

  // Tutorial modal handlers
  const handleCloseTutorial = () => {
    setShowResearchTutorial(false)
  }

  const handleCompleteTutorial = () => {
    setHasSeenResearchTutorial(true)
    toast({
      title: "🎓 Research Tutorial Completed! 🔬",
      description: "You're now ready to create scientifically accurate genetic models. Start by adding genetic variants from the sidebar!",
      duration: 5000,
    })
    
    // Small celebration effect for completing tutorial
    if (mode === "fun") {
      setFunModeEffects(prev => ({ ...prev, celebration: true }))
      setTimeout(() => setFunModeEffects(prev => ({ ...prev, celebration: false })), 2000)
    }
  }

  const handleApplyTemplate = useCallback(
    (template) => {
      // Clear existing nodes and edges if desired (optional)
      // setNodes([])
      // setEdges([])

      // Add the template nodes to the canvas
      const templateNodes = template.nodes || []
      const templateEdges = template.edges || []
      
      // Apply friendly transforms for fun and educational modes; scientist keeps raw text
      const transformedNodes = mode !== "scientist" ? templateNodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          label: getFunModeNodeName(node.data.id, node.data.label),
          description: getFunModeDescription(node.data.id, node.data.description || "")
        }
      })) : templateNodes

      setNodes((nds) => [...nds, ...transformedNodes])
      setEdges((eds) => [...eds, ...templateEdges])

      // Fit view to show the new nodes
      setTimeout(() => {
        if (reactFlowInstance) {
          reactFlowInstance.fitView({ padding: 0.2 })
        }
      }, 100)

      // Add XP for using templates (if in fun mode)
      if (modeConfig.showCoins) {
        const xpGained = template.isPremium ? 50 : 30
        setUserXp((prev) => prev + xpGained)

        toast({
          title: "Template Applied!",
          description: `Applied "${template.name}" template with ${templateNodes.length} nodes and ${templateEdges.length} connections. +${xpGained} XP!`,
        })
      } else {
        toast({
          title: "Template Applied",
          description: `Applied "${template.name}" template with ${templateNodes.length} connected nodes`,
        })
      }

      // Update objective progress
      updateObjectiveProgress("add-nodes", templateNodes.length)
      updateObjectiveProgress("create-connections", templateEdges.length)
    },
    [setNodes, setEdges, reactFlowInstance, toast, modeConfig.showCoins, updateObjectiveProgress],
  )

  // Handle using purchased items from the shop
  const handleUseShopItem = useCallback(
    (itemId: string, nodeType: string) => {
      // Get the traits associated with this item
      const traits = traitsForItem(itemId)

      if (!traits || !traits.length) {
        toast({
          title: "Item Error",
          description: "This item doesn't have any associated traits",
          variant: "destructive",
        })
        return
      }

      // Add each trait as a node to the canvas
      const newNodes = traits.map((trait, index) => {
        // Calculate a position for the new node
        // We'll place them in a row at the center of the viewport
        const position = reactFlowInstance
          ? reactFlowInstance.project({
              x: window.innerWidth / 2 - 100 + index * 50,
              y: window.innerHeight / 2 - 100,
            })
          : { x: 100 + index * 150, y: 100 }

        // Apply friendly transforms for fun and educational modes
        const transformedTraitData = { ...trait }
        if (mode !== "scientist") {
          transformedTraitData.label = getFunModeNodeName(trait.id, trait.label)
          transformedTraitData.description = getFunModeDescription(trait.id, trait.description || "")
        }
        
        return {
          id: `${nodeType}-${trait.id}-${Date.now()}`,
          type: nodeType,
          position,
          data: transformedTraitData,
        }
      })

      setNodes((nds) => [...nds, ...newNodes])

      // Fit view to show the new nodes
      setTimeout(() => {
        if (reactFlowInstance) {
          reactFlowInstance.fitView({ padding: 0.2 })
        }
      }, 100)

      // Add XP for using shop items
      if (modeConfig.showCoins) {
        setUserXp((prev) => prev + 20)
      }

      toast({
        title: "Traits Added",
        description: `${traits.length} new trait${traits.length > 1 ? "s" : ""} added to your canvas`,
      })
      updateObjectiveProgress("use-trait")
    },
    [reactFlowInstance, setNodes, toast, updateObjectiveProgress, modeConfig.showCoins],
  )

  // Generate life summary
  const generateLifeSummary = useCallback(() => {
    console.log("generateLifeSummary function called")

    // Check premium limits first
    if (!premiumManager.canGenerateLife()) {
      toast({
        title: "Daily Limit Reached",
        description: premiumManager.getUpgradeMessage("simulation_limit"),
        variant: "destructive",
        action: {
          altText: "Upgrade",
          action: () => setShowSubscriptionModal(true)
        }
      })
      return
    }

    // Check if we have enough nodes - RELAXED CONDITION FOR TESTING
    if (nodes.length < 1) {
      toast({
        title: "Not Enough Nodes",
        description: "Add at least one node to generate a life",
        variant: "destructive",
      })
      return
    }

    // Generate a life based on the nodes and connections
    const geneticNodes = nodes.filter((node) => node.type === "geneticNode")
    const environmentNodes = nodes.filter((node) => node.type === "environmentNode")
    const psychologicalNodes = nodes.filter((node) => node.type === "psychologicalNode")

    // Calculate trait scores based on nodes
    const calculateTraitScore = (traitId: string, nodeType: string) => {
      const relevantNodes = nodes.filter((node) => node.type === nodeType && node.data.id === traitId)
      if (relevantNodes.length === 0) return Math.floor(Math.random() * 40) + 30 // Default random value if trait not present
      return relevantNodes[0].data.value || Math.floor(Math.random() * 40) + 30
    }

    // Generate random name
    const firstNames = [
      "Emma",
      "Liam",
      "Olivia",
      "Noah",
      "Ava",
      "William",
      "Sophia",
      "James",
      "Isabella",
      "Oliver",
      "Charlotte",
      "Benjamin",
      "Amelia",
      "Elijah",
      "Mia",
      "Lucas",
      "Harper",
      "Mason",
      "Evelyn",
      "Logan",
    ]
    const lastNames = [
      "Smith",
      "Johnson",
      "Williams",
      "Brown",
      "Jones",
      "Garcia",
      "Miller",
      "Davis",
      "Rodriguez",
      "Martinez",
      "Hernandez",
      "Lopez",
      "Gonzalez",
      "Wilson",
      "Anderson",
      "Thomas",
      "Taylor",
      "Moore",
      "Jackson",
      "Martin",
    ]
    const name = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${
      lastNames[Math.floor(Math.random() * lastNames.length)]
    }`

    // Generate random location
    const locations = [
      "New York",
      "Los Angeles",
      "Chicago",
      "Houston",
      "Phoenix",
      "Philadelphia",
      "San Antonio",
      "San Diego",
      "Dallas",
      "San Jose",
      "Austin",
      "Jacksonville",
      "Fort Worth",
      "Columbus",
      "San Francisco",
      "Charlotte",
      "Indianapolis",
      "Seattle",
      "Denver",
      "Washington",
    ]
    const location = locations[Math.floor(Math.random() * locations.length)]

    // Generate traits
    const intelligence = calculateTraitScore("iq", "geneticNode")
    const creativity = calculateTraitScore("creativity", "geneticNode")
    const empathy = calculateTraitScore("empathy", "geneticNode")
    const mentalHealthPredisposition = calculateTraitScore("mental-health", "geneticNode")
    const selfEsteem = calculateTraitScore("self-esteem", "psychologicalNode")
    const ambition = calculateTraitScore("ambition", "psychologicalNode")
    const riskTaking = calculateTraitScore("risk-taking", "psychologicalNode")
    const adaptability = calculateTraitScore("adaptability", "psychologicalNode")
    const introversion = calculateTraitScore("introversion", "psychologicalNode")
    const morality = calculateTraitScore("morality", "psychologicalNode")
    const optimism = calculateTraitScore("optimism", "psychologicalNode")

    // Determine family background
    const familyWealthNode = nodes.find((node) => node.type === "environmentNode" && node.data.id === "family-wealth")
    const parentTypeNode = nodes.find((node) => node.type === "environmentNode" && node.data.id === "parent-type")
    const schoolQualityNode = nodes.find((node) => node.type === "environmentNode" && node.data.id === "school-quality")
    const locationNode = nodes.find((node) => node.type === "environmentNode" && node.data.id === "location")
    const bullyingNode = nodes.find((node) => node.type === "environmentNode" && node.data.id === "bullying")
    const traumaNode = nodes.find((node) => node.type === "environmentNode" && node.data.id === "trauma")
    const friendGroupNode = nodes.find((node) => node.type === "environmentNode" && node.data.id === "friend-group")

    const familyBackground = {
      wealth: familyWealthNode?.data.value || ["Low", "Middle", "High"][Math.floor(Math.random() * 3)],
      parentType:
        parentTypeNode?.data.value ||
        ["Supportive", "Neglectful", "Overprotective", "Abusive"][Math.floor(Math.random() * 4)],
      education:
        schoolQualityNode?.data.value || ["Public", "Private", "Elite", "Homeschool"][Math.floor(Math.random() * 4)],
      location:
        locationNode?.data.value || ["Urban", "Suburban", "Rural", "International"][Math.floor(Math.random() * 4)],
      bullying: bullyingNode?.data.value || "No",
      trauma: traumaNode?.data.value || "No",
      friendGroup:
        friendGroupNode?.data.value ||
        ["Supportive", "Competitive", "Negative", "Diverse", "Limited"][Math.floor(Math.random() * 5)],
    }

    // Calculate outcome scores
    const calculateCareerScore = () => {
      let score = 0
      score += intelligence * 0.3
      score += creativity * 0.2
      score += ambition * 0.3
      score += familyBackground.wealth === "High" ? 10 : familyBackground.wealth === "Middle" ? 5 : 0
      score += familyBackground.education === "Elite" ? 15 : familyBackground.education === "Private" ? 10 : 5
      // Add impact from risk-taking and adaptability
      score += riskTaking * 0.1
      score += adaptability * 0.1
      // Negative impact from trauma and bullying
      score -= familyBackground.trauma === "Yes" ? 10 : 0
      score -= familyBackground.bullying === "Yes" ? 5 : 0
      return Math.min(100, Math.max(0, Math.round(score)))
    }

    const calculateRelationshipScore = () => {
      let score = 0
      score += empathy * 0.4
      score += selfEsteem * 0.3
      score +=
        familyBackground.parentType === "Supportive" ? 15 : familyBackground.parentType === "Overprotective" ? 5 : -5
      // Add impact from introversion/extraversion
      score += (100 - introversion) * 0.1 // Higher extraversion helps relationships
      // Impact from friend group
      score +=
        familyBackground.friendGroup === "Supportive"
          ? 10
          : familyBackground.friendGroup === "Diverse"
            ? 5
            : familyBackground.friendGroup === "Negative"
              ? -10
              : 0
      return Math.min(100, Math.max(0, Math.round(score)))
    }

    const calculateMentalHealthScore = () => {
      let score = 0
      score += (100 - mentalHealthPredisposition) * 0.3 // Lower vulnerability is better
      score += selfEsteem * 0.3
      score += familyBackground.parentType === "Supportive" ? 15 : familyBackground.parentType === "Abusive" ? -15 : 0
      // Add impact from optimism and adaptability
      score += optimism * 0.2
      score += adaptability * 0.1
      // Negative impact from trauma and bullying
      score -= familyBackground.trauma === "Yes" ? 20 : 0
      score -= familyBackground.bullying === "Yes" ? 15 : 0
      return Math.min(100, Math.max(0, Math.round(score)))
    }

    // Calculate scores
    const careerScore = calculateCareerScore()
    const relationshipScore = calculateRelationshipScore()
    const mentalHealthScore = calculateMentalHealthScore()
    const satisfactionScore = Math.round((careerScore + relationshipScore + mentalHealthScore) / 3)
    const wealthScore = Math.round(careerScore * 0.7 + Math.random() * 30)
    const fameScore = Math.round(careerScore * 0.5 + Math.random() * 50)
    const happinessScore = Math.round(relationshipScore * 0.4 + mentalHealthScore * 0.4 + satisfactionScore * 0.2)

    // Determine career based on scores
    const determineCareer = () => {
      const careers = [
        { name: "Doctor", minIntelligence: 80, minAmbition: 70 },
        { name: "Artist", minCreativity: 80, maxAmbition: 70 },
        { name: "Engineer", minIntelligence: 75, minAmbition: 60 },
        { name: "Teacher", minEmpathy: 70 },
        { name: "Entrepreneur", minAmbition: 80, minCreativity: 60, minRisk: 70 },
        { name: "Writer", minCreativity: 75 },
        { name: "Scientist", minIntelligence: 85 },
        { name: "Therapist", minEmpathy: 80, minIntelligence: 70 },
        { name: "Manager", minAmbition: 70, minEmpathy: 60 },
        { name: "Programmer", minIntelligence: 70, minCreativity: 60 },
        { name: "Salesperson", minEmpathy: 65, minAmbition: 70 },
        { name: "Office Worker", minIntelligence: 50 },
        { name: "Service Worker", minEmpathy: 50 },
        { name: "Laborer", minAmbition: 50 },
        { name: "Adventurer", minRisk: 85, minAdaptability: 75 },
        { name: "Politician", minAmbition: 85, minEmpathy: 60, minMorality: 40 },
        { name: "Social Worker", minEmpathy: 85, minMorality: 70 },
        { name: "Performer", minCreativity: 70, minExtraversion: 75 },
      ]

      for (const career of careers) {
        if (
          (!career.minIntelligence || intelligence >= career.minIntelligence) &&
          (!career.minCreativity || creativity >= career.minCreativity) &&
          (!career.minEmpathy || empathy >= career.minEmpathy) &&
          (!career.minAmbition || ambition >= career.minAmbition) &&
          (!career.maxAmbition || ambition <= career.maxAmbition) &&
          (!career.minRisk || riskTaking >= career.minRisk) &&
          (!career.minAdaptability || adaptability >= career.minAdaptability) &&
          (!career.minMorality || morality >= career.minMorality) &&
          (!career.minExtraversion || 100 - introversion >= career.minExtraversion)
        ) {
          return career.name
        }
      }
      return "Office Worker" // Default
    }

    // Determine relationship status
    const determineRelationshipStatus = () => {
      const statuses = ["Single", "In a Relationship", "Married", "Divorced", "Widowed"]
      const weights = [
        relationshipScore < 40 ? 0.6 : relationshipScore < 60 ? 0.3 : 0.1, // Single
        relationshipScore < 40 ? 0.3 : relationshipScore < 60 ? 0.4 : 0.2, // In a Relationship
        relationshipScore < 40 ? 0.05 : relationshipScore < 60 ? 0.2 : 0.6, // Married
        relationshipScore < 40 ? 0.05 : relationshipScore < 60 ? 0.1 : 0.05, // Divorced
        0.05, // Widowed
      ]

      const random = Math.random()
      let cumulativeWeight = 0
      for (let i = 0; i < statuses.length; i++) {
        cumulativeWeight += weights[i]
        if (random <= cumulativeWeight) {
          return statuses[i]
        }
      }
      return "Single" // Default
    }

    // Determine education level
    const determineEducation = () => {
      if (intelligence > 80 || familyBackground.education === "Elite") {
        return "Graduate Degree"
      } else if (intelligence > 65 || familyBackground.education === "Private") {
        return "Bachelor's Degree"
      } else if (intelligence > 50) {
        return "Associate's Degree"
      } else {
        return "High School Diploma"
      }
    }

    // Determine life expectancy
    const determineLifeExpectancy = () => {
      let base = 75
      base += mentalHealthScore > 70 ? 5 : mentalHealthScore < 40 ? -5 : 0
      base += wealthScore > 70 ? 3 : wealthScore < 40 ? -3 : 0
      // Risk-taking behavior affects life expectancy
      base -= riskTaking > 80 ? 8 : riskTaking > 60 ? 4 : 0
      // Trauma and bullying can affect life expectancy
      base -= familyBackground.trauma === "Yes" ? 3 : 0
      base -= familyBackground.bullying === "Yes" ? 2 : 0
      return Math.round(base + (Math.random() * 10 - 5)) // Add some randomness
    }

    // Generate life events
    const generateLifeEvents = () => {
      const events = []

      // Early life events
      events.push({
        age: 5,
        event: "Started School",
        description: `Started ${familyBackground.education.toLowerCase()} school education.`,
      })

      // Add bullying event if applicable
      if (familyBackground.bullying === "Yes") {
        events.push({
          age: Math.floor(Math.random() * 5) + 8,
          event: "Bullying Experience",
          description: "Experienced significant bullying at school that shaped their social development.",
        })
      }

      // Add trauma event if applicable
      if (familyBackground.trauma === "Yes") {
        events.push({
          age: Math.floor(Math.random() * 15) + 5,
          event: "Traumatic Experience",
          description: "Experienced a significant traumatic event that had lasting psychological impact.",
        })
      }

      events.push({
        age: Math.floor(Math.random() * 5) + 10,
        event: "Discovered Passion",
        description:
          creativity > 70
            ? "Discovered a passion for the arts."
            : intelligence > 70
              ? "Developed a strong interest in academics."
              : "Found enjoyment in social activities and sports.",
      })

      // Teen events
      events.push({
        age: 16,
        event: "High School",
        description:
          intelligence > 70
            ? "Excelled academically in high school."
            : creativity > 70
              ? "Showed creative talent in high school."
              : "Had an average high school experience.",
      })

      // Early adulthood
      events.push({
        age: 18,
        event: "Graduation",
        description: `Graduated from high school and ${
          intelligence > 60 || familyBackground.wealth === "High" ? "went to college" : "started working"
        }.`,
      })

      // Career start
      const careerStartAge = intelligence > 75 ? 22 : 19
      events.push({
        age: careerStartAge,
        event: "Career Start",
        description: `Started career as a ${determineCareer()}.`,
      })

      // Relationship milestone
      if (relationshipScore > 50) {
        events.push({
          age: Math.floor(Math.random() * 5) + 25,
          event: "Relationship",
          description:
            relationshipScore > 75 ? "Found a loving, long-term partner." : "Entered a significant relationship.",
        })
      }

      // Risk-taking event for high risk-takers
      if (riskTaking > 75) {
        events.push({
          age: Math.floor(Math.random() * 10) + 25,
          event: "Major Risk",
          description: "Took a significant risk that changed the course of their life.",
        })
      }

      // Mid-life event
      events.push({
        age: Math.floor(Math.random() * 10) + 35,
        event: "Mid-life",
        description:
          careerScore > 70
            ? "Reached a significant career milestone."
            : "Experienced a period of self-reflection and change.",
      })

      // Later life
      events.push({
        age: Math.floor(Math.random() * 10) + 60,
        event: "Retirement",
        description:
          wealthScore > 70
            ? "Retired comfortably with significant savings."
            : "Entered retirement with adequate preparation.",
      })

      return events
    }

    // Create the life data object
    const lifeData = {
      name,
      age: Math.floor(Math.random() * 20) + 25, // Random age between 25-45
      location,
      career: determineCareer(),
      relationshipStatus: determineRelationshipStatus(),
      education: determineEducation(),
      lifeExpectancy: determineLifeExpectancy(),
      traits: {
        intelligence,
        creativity,
        empathy,
        mentalHealth: mentalHealthPredisposition,
        selfEsteem,
        ambition,
        risk: riskTaking,
        adaptability,
        introversion,
        morality,
        optimism,
        discipline: Math.floor(Math.random() * 40) + 30, // Default random values for new traits
        integrity: Math.floor(Math.random() * 40) + 30,
      },
      familyBackground,
      scores: {
        career: careerScore,
        relationship: relationshipScore,
        mentalHealth: mentalHealthScore,
        satisfaction: satisfactionScore,
        wealth: wealthScore,
        fame: fameScore,
        happiness: happinessScore,
      },
      lifeEvents: generateLifeEvents(),
      mode: mode, // Add the current mode to the life data
    }

    // Record simulation usage for premium tracking
    premiumManager.recordSimulation()
    
    // Set the generated life and show the panel
    setGeneratedLife(lifeData)
    setShowLifePanel(true)

    // Add XP and coins based on mode
    if (modeConfig.showCoins) {
      // Check first play of day for streak
      updateStreak()
      
      const baseXp = 20 + Math.floor(nodes.length * 3) // More nodes = more XP
      const baseCoins = 15 + Math.floor(nodes.length * 2) // More nodes = more coins
      
      // Bonus for high scores
      let bonusXp = 0
      let bonusCoins = 0
      
      if (happinessScore >= 90) {
        bonusXp += 25
        bonusCoins += 20
      } else if (happinessScore >= 80) {
        bonusXp += 15
        bonusCoins += 12
      }
      
      if (wealthScore >= 90) {
        bonusXp += 20
        bonusCoins += 25
      }
      
      if (careerScore >= 85) {
        bonusXp += 15
        bonusCoins += 15
      }
      
      // Achievement bonus for balanced life
      if (careerScore >= 70 && relationshipScore >= 70 && mentalHealthScore >= 70 && 
          wealthScore >= 70 && happinessScore >= 70) {
        bonusXp += 30
        bonusCoins += 25
      }
      
      // Total XP and coins with multiplier
      addXp(baseXp + bonusXp)
      addCoins(baseCoins + bonusCoins)

      let description = `Generated amazing life! 🎉`
      if (bonusXp > 0 || bonusCoins > 0) {
        description += ` Bonus rewards for exceptional scores!`
      }
      if (multiplier > 1.0) {
        description += ` 🔥 ${streak}-day streak bonus: ${multiplier.toFixed(1)}x`
      }

      toast({
        title: "Life Generated!",
        description,
      })
    } else {
      // Research and Educational pay a smaller flat reward so coins can be earned in every mode.
      const modeReward = (mode === "scientist" ? 25 : 15) + nodes.length * 3
      setUserCoins((prev) => prev + modeReward)
      toast({
        title: mode === "scientist" ? "Scientific Model Generated!" : "Learning Example Created!",
        description: `${
          mode === "scientist"
            ? "Your genetic model has been generated with scientific accuracy."
            : "Your educational example is ready for analysis."
        } You earned ${modeReward} coins.`,
      })
    }

    // Update objective progress
    updateObjectiveProgress("generate-life")

    // Check for high happiness score objective
    if (happinessScore >= 80) {
      updateObjectiveProgress("high-happiness")
    }

    // Check for career-based objectives
    const career = determineCareer()
    if (career === "Doctor") updateObjectiveProgress("generate-doctor")
    if (career === "Artist") updateObjectiveProgress("generate-artist")
    if (career === "Scientist") updateObjectiveProgress("generate-scientist")
    if (career === "Entrepreneur") updateObjectiveProgress("generate-entrepreneur")

    // Check for relationship status objectives
    if (determineRelationshipStatus() === "Married") updateObjectiveProgress("generate-married")

    // Check for education objectives
    if (determineEducation() === "Graduate Degree") updateObjectiveProgress("generate-graduate")

    // Check for balanced scores objective
    if (
      careerScore >= 70 &&
      relationshipScore >= 70 &&
      mentalHealthScore >= 70 &&
      wealthScore >= 70 &&
      happinessScore >= 70
    ) {
      updateObjectiveProgress("balanced-scores")
    }

    // Check for long life expectancy
    if (determineLifeExpectancy() >= 85) updateObjectiveProgress("long-lived")

    // Check for high score objectives
    if (intelligence >= 85) updateObjectiveProgress("high-intelligence")
    if (creativity >= 85) updateObjectiveProgress("high-creativity")
    if (empathy >= 85) updateObjectiveProgress("high-empathy")
    if (careerScore >= 85) updateObjectiveProgress("high-career")
    if (relationshipScore >= 85) updateObjectiveProgress("high-relationship")
    if (mentalHealthScore >= 85) updateObjectiveProgress("high-mental-health")
    if (wealthScore >= 85) updateObjectiveProgress("high-wealth")
    if (fameScore >= 80) updateObjectiveProgress("high-fame")
  }, [nodes, toast, updateObjectiveProgress, mode, modeConfig])

  // Handle closing the subscription modal
  const handleCloseSubscriptionModal = () => {
    setShowSubscriptionModal(false)
  }

  // Add these handler functions
  const handleCloseLifePanel = () => {
    setShowLifePanel(false)
  }

  const handleStartSimulation = () => {
    setShowLifePanel(false)
    setShowSimulation(true)
  }

  const handleCloseSimulation = () => {
    setShowSimulation(false)
  }

  const handleEarnCoins = (amount: number) => {
    if (modeConfig.showCoins) {
      setUserCoins((prev) => prev + amount)
      toast({
        title: "Coins Earned",
        description: `You earned ${amount} coins from your life simulation`,
      })
    }
  }

  // The server checks the price and your balance, so a purchase can't be faked from the browser.
  const handleBuy = async (itemId: string) => {
    const result = await purchase(itemId)
    if (!result.ok) {
      if (result.coins !== undefined) setUserCoins(result.coins)
      toast({ title: "Purchase failed", description: result.error, variant: "destructive" })
      return false
    }
    setUserCoins(result.coins)
    if (!result.alreadyOwned) {
      toast({
        title: "Purchase Successful",
        description: "Saved to your profile. You can use it in any mode.",
      })
    }
    return true
  }

  // Check if shop needs to be refreshed (once per day)
  useEffect(() => {
    const checkShopRefresh = () => {
      const now = new Date()
      const lastUpdated = new Date(shopLastUpdated)

      // Check if the last update was yesterday or earlier
      if (
        now.getDate() !== lastUpdated.getDate() ||
        now.getMonth() !== lastUpdated.getMonth() ||
        now.getFullYear() !== lastUpdated.getFullYear()
      ) {
        // Update the shop
        refreshShopItems()

        // Update the last updated time
        const newUpdateTime = new Date()
        setShopLastUpdated(newUpdateTime)
        localStorage.setItem("shopLastUpdated", newUpdateTime.toString())
      }

      // Calculate and set time until next refresh
      const tomorrow = new Date(now)
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(0, 0, 0, 0)

      // Calculate milliseconds until refresh
      const msUntilRefresh = tomorrow.getTime() - now.getTime()

      // Calculate hours and minutes more precisely
      const hoursUntilRefresh = Math.floor(msUntilRefresh / (1000 * 60 * 60))
      const minutesUntilRefresh = Math.floor((msUntilRefresh % (1000 * 60 * 60)) / (1000 * 60))

      setShopRefreshTime(`${hoursUntilRefresh}h ${minutesUntilRefresh}m`)
    }

    // Check immediately
    checkShopRefresh()

    // Then check every minute
    const interval = setInterval(checkShopRefresh, 60000)

    return () => clearInterval(interval)
  }, [shopLastUpdated, refreshShopItems])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Premium Demo Controls - Only show in fun mode for testing */}
      {mode === "fun" && showDemoControls && (
        <div className="p-3 bg-slate-900/95 border-b border-blue-500/20 max-h-[40dvh] overflow-y-auto">
          <PremiumDemoControls 
            currentPlan={premiumManager.getPlan()}
            onPlanChange={handleDemoPlanChange}
            className="max-w-4xl mx-auto"
          />
        </div>
      )}
      
      {/* Top menu */}
      <div className="p-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:p-3 bg-black/40 sm:backdrop-blur-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
        <div className="topbar-row spread gap-3 sm:gap-6">
          {/* Mode indicator */}
          <div className="flex items-center gap-3">
            <ModeSwitcher
              mode={mode}
              gradient={modeConfig.color}
              icon={modeConfig.icon}
              onSwitch={(next) => {
                saveProgress({ coins: userCoins, xp: userXp, level: userLevel })
                onSwitchMode?.(next)
              }}
            />
            <div className="hidden sm:flex flex-col">
              <span className="text-xs text-white/80">{modeConfig.title}</span>
              <span className="hidden sm:block text-xs text-slate-400">
                {mode === "scientist" && !hasSeenResearchTutorial 
                  ? "Take the tutorial to get started!" 
                  : modeConfig.subtitle
                }
              </span>
            </div>
          </div>

          {/* User Stats - only show in fun mode */}
          {modeConfig.showCoins && (
            <>
              {/* Level and XP */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center text-xs font-bold text-white">
                  {userLevel}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-white/80">Level {userLevel}</span>
                    {streak > 0 && (
                      <div className="flex items-center gap-1 px-1 py-0.5 bg-orange-500/20 rounded text-xs">
                        <span>🔥</span>
                        <span className="text-orange-300">{streak}</span>
                      </div>
                    )}
                  </div>
                  <div className="w-16 sm:w-24 h-1.5 bg-slate-800 rounded-full mt-1 relative">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full transition-all duration-300"
                      style={{ width: `${(userXp / calculateXpNeeded(userLevel)) * 100}%` }}
                    />
                    {multiplier > 1.0 && (
                      <div className="hidden sm:block absolute -top-4 right-0 text-xs text-green-400 font-bold">
                        {multiplier.toFixed(1)}x
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="h-8 w-px bg-purple-500/20 hidden sm:block"></div>

              {/* Coins */}
              <CoinBalance
                coins={userCoins}
                mode={mode}
                bonusPercent={multiplier > 1.0 ? Math.floor((multiplier - 1) * 100) : 0}
              />
            </>
          )}

          {!modeConfig.showCoins && <CoinBalance coins={userCoins} mode={mode} />}
        </div>

        {/* Action buttons - organized in two rows */}
        <div className="flex flex-col gap-2 min-w-0">
          {/* First row of buttons */}
          <div className="topbar-row spread">
            {/* Research Mode Tutorial Button */}
            {mode === "scientist" && (
              <Button
                variant="outline"
                size="sm"
                className={`px-3 relative transition-all duration-300 ${
                  !hasSeenResearchTutorial 
                    ? "bg-gradient-to-r from-blue-600/70 to-cyan-600/70 border-blue-400/50 hover:from-blue-600/80 hover:to-cyan-600/80 animate-pulse" 
                    : "bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                }`}
                onClick={() => {
                  if (window.matchMedia("(max-width: 767px)").matches) {
                    window.dispatchEvent(new Event(MOBILE_TUTORIAL_EVENT))
                    return
                  }
                  setShowInteractiveResearchTutorial(true)
                }}
                title={hasSeenResearchTutorial ? "Replay research mode tutorial" : "Start research mode tutorial"}
              >
                <BookOpen className={`w-4 h-4 mr-0 sm:mr-2 ${
                  !hasSeenResearchTutorial ? "text-white" : "text-blue-400"
                }`} />
                <span className={`sr-only sm:not-sr-only text-xs ${
                  !hasSeenResearchTutorial ? "text-white font-semibold" : "text-white"
                }`}>
                  {!hasSeenResearchTutorial ? "Start Tutorial" : "Tutorial"}
                </span>
                {!hasSeenResearchTutorial && (
                  <>
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-yellow-500 items-center justify-center">
                        <span className="text-xs font-bold text-white">!</span>
                      </span>
                    </span>
                    {/* Tooltip for new users */}
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
                      Click to learn Research Mode!
                    </div>
                  </>
                )}
              </Button>
            )}
            
            {/* Tutorial / Help button - available in fun and educational modes.
                Scientist mode has its own dedicated research tutorial above. */}
            {(mode === "fun" || mode === "educational") && (
              <Button
                variant="outline"
                size="sm"
                className="bg-slate-800/70 border-slate-700 hover:bg-slate-700 px-3 relative"
                onClick={handleReplayTutorial}
                title="Show the how-to-use guide again"
              >
                <HelpCircle className={`w-4 h-4 mr-0 sm:mr-2 ${mode === "fun" ? "text-purple-400" : "text-green-400"}`} />
                <span className="sr-only sm:not-sr-only text-xs text-white">Help</span>
                {!hasCompletedTutorial && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
                  </span>
                )}
              </Button>
            )}

            {mode === "educational" && (
              <Button
                variant="outline"
                size="sm"
                className="bg-slate-800/70 border-slate-700 hover:bg-slate-700 px-3"
                onClick={() => setShowEducationalPanel(true)}
                data-tutorial="learning-modules"
              >
                <BookOpen className="w-4 h-4 text-green-400 mr-0 sm:mr-2" />
                <span className="sr-only sm:not-sr-only text-xs text-white">Learning Modules</span>
              </Button>
            )}

            {modeConfig.showAchievements && (
              <Button
                variant="outline"
                size="sm"
                className="bg-slate-800/70 border-slate-700 hover:bg-slate-700 px-3 relative"
                onClick={() => setShowAchievementsPanel(true)}
                data-tutorial="achievements"
              >
                <Trophy className="w-4 h-4 text-yellow-400 mr-0 sm:mr-2" />
                <span className="sr-only sm:not-sr-only text-xs text-white">Achievements</span>
                {hasUnclaimedRewards && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
                  </span>
                )}
              </Button>
            )}

            {modeConfig.showShop && (
              <Button
                variant="outline"
                size="sm"
                className="bg-slate-800/70 border-slate-700 hover:bg-slate-700 px-3 relative"
                onClick={() => setShowShopPanel(true)}
                data-tutorial="shop"
              >
                <Gift className="w-4 h-4 text-pink-400 mr-0 sm:mr-2" />
                <span className="sr-only sm:not-sr-only text-xs text-white">Shop</span>
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
                </span>
              </Button>
            )}

            {/* Premium Status & Demo Toggle */}
            <div className="contents md:flex md:items-center md:gap-2">
              {mode === "fun" && (
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-slate-800/70 border-blue-500/30 hover:bg-blue-900/30 text-blue-300 px-2"
                  aria-label="Toggle demo controls"
                  onClick={() => setShowDemoControls(!showDemoControls)}
                  title={showDemoControls ? "Hide Demo Controls" : "Show Demo Controls"}
                >
                  <TestTube className="w-4 h-4" />
                </Button>
              )}
              
              {/* Current Plan Badge - Clickable to show status */}
              <Badge 
                variant="outline" 
                className={`hidden md:inline-flex border-amber-500/30 text-amber-400 text-xs cursor-pointer hover:opacity-80 ${
                  premiumManager.getPlan() === 'pro' 
                    ? 'bg-gradient-to-r from-amber-600/20 to-yellow-600/20' 
                    : premiumManager.getPlan() === 'premium'
                      ? 'bg-gradient-to-r from-purple-600/20 to-fuchsia-600/20'
                      : 'bg-gradient-to-r from-slate-600/20 to-slate-700/20'
                }`}
                onClick={() => setShowPremiumStatus(true)}
                title="Click to view plan details and feature status"
              >
                {premiumManager.getPlan() === 'pro' 
                  ? '👑 PRO' 
                  : premiumManager.getPlan() === 'premium' 
                    ? '⭐ PREMIUM' 
                    : '🆓 BASIC'
                }
              </Badge>
              
              <Button
                size="sm"
                className={`px-3 ${
                  premiumManager.getPlan() === 'basic'
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:opacity-90'
                    : 'bg-gradient-to-r from-slate-600 to-slate-700 hover:opacity-90'
                }`}
                onClick={togglePremium}
              >
                <CreditCard className="w-4 h-4 mr-0 sm:mr-2" />
                <span className="sr-only sm:not-sr-only text-xs">
                  {premiumManager.getPlan() === 'basic' ? 'Upgrade' : 'Manage'}
                </span>
              </Button>
            </div>
          </div>

          {/* Second row of buttons */}
          <div className="topbar-row desktop-only">
            <Button
              variant="outline"
              size="sm"
              className="border-slate-700 hover:bg-slate-700 px-3 bg-transparent-3 bg-gray-950"
              onClick={() => setShowTemplatePanel(true)}
            >
              <Zap className="w-4 h-4 text-yellow-400 mr-0 sm:mr-2" />
              <span className="sr-only sm:not-sr-only text-xs text-white">Templates</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="border-slate-700 hover:bg-slate-700 px-3 bg-black text-white"
              onClick={addOutcomeNodes}
            >
              <Lightbulb className="w-4 h-4 text-amber-400 mr-0 sm:mr-2" />
              <span className="sr-only sm:not-sr-only text-xs">Add Outcomes</span>
            </Button>

            {/* Generate Life button with mode-specific styling */}
            <Button
              size="sm"
              onClick={() => {
                console.log("Top menu Generate Life button clicked")
                generateLifeSummary()
              }}
              data-tutorial="generate-button"
              className={`bg-gradient-to-r ${modeConfig.color} hover:opacity-90 px-3 shadow-lg`}
            >
              {modeConfig.generateButtonIcon}
              <span className="text-xs">{modeConfig.generateButtonText}</span>
            </Button>
          </div>
        </div>
      </div>

            <div className="flex flex-1 overflow-hidden relative min-h-0">
        {/* Dim backdrop behind the open drawer (mobile only) */}
        {isMobile && !sidebarCollapsed && (
          <div className="absolute inset-0 z-20 bg-black/50" onClick={() => setSidebarCollapsed(true)} />
        )}

        {/* Bottom dock when the drawer is closed (mobile only): the main actions live here, within thumb reach */}
        {isMobile && sidebarCollapsed && (
          <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-2 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-black/80 via-black/50 to-transparent">
            <Button
              variant="outline"
              size="icon"
              aria-label="Templates"
              className="h-11 w-11 shrink-0 rounded-full border-slate-700 bg-slate-900/90"
              onClick={() => setShowTemplatePanel(true)}
            >
              <Zap className="w-5 h-5 text-yellow-400" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Add outcomes"
              className="h-11 w-11 shrink-0 rounded-full border-slate-700 bg-slate-900/90"
              onClick={addOutcomeNodes}
            >
              <Lightbulb className="w-5 h-5 text-amber-400" />
            </Button>
            <Button
              onClick={() => setSidebarCollapsed(false)}
              className={`h-11 flex-1 rounded-full shadow-xl bg-gradient-to-r ${modeConfig.color}`}
            >
              <Dna className="w-4 h-4 mr-2" />
              Add traits
            </Button>
            <Button
              size="icon"
              aria-label={modeConfig.generateButtonText}
              data-tutorial="generate-button"
              className={`h-11 w-11 shrink-0 rounded-full shadow-xl bg-gradient-to-r ${modeConfig.color}`}
              onClick={() => generateLifeSummary()}
            >
  {modeConfig.generateButtonIcon}
  </Button>
  </div>
        )}

  {/* Left sidebar */}
        <div
          className={`${
            sidebarCollapsed ? "hidden md:flex md:w-12" : "flex w-[85vw] max-w-sm md:max-w-none md:w-72"
          } absolute md:relative inset-y-0 left-0 bg-slate-950 md:bg-black/60 md:backdrop-blur-md border-r border-purple-500/20 flex-col transition-all duration-300 shadow-xl z-30 md:z-10 h-full overflow-hidden`}
          data-tutorial="sidebar"
        >
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center py-4 gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="text-purple-400 hover:text-purple-300 hover:bg-purple-950/50"
              >
                <Dna className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="text-green-400 hover:text-green-300 hover:bg-green-950/50"
              >
                <Globe className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="text-pink-400 hover:text-pink-300 hover:bg-pink-950/50"
              >
                <Brain className="w-5 h-5" />
              </Button>
              {modeConfig.showShop && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarCollapsed(false)}
                  className="text-amber-400 hover:text-amber-300 hover:bg-amber-950/50"
                >
                  <Gift className="w-5 h-5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="mt-auto text-slate-400 hover:text-slate-300 hover:bg-slate-800/50"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          ) : (
            <>
              <div className="p-3 border-b border-purple-500/20 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold text-white">{modeConfig.title}</h2>
                  <p className="text-xs text-slate-400">{modeConfig.subtitle}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarCollapsed(true)}
                  className="text-slate-400 hover:text-slate-300 hover:bg-slate-800/50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </div>

              {/* Generate Life button at the top of the sidebar with mode-specific explanation */}
              <div className="p-3 border-b border-purple-500/20">
                <div className="mb-2 text-xs text-slate-300">
                  {mode === "scientist" ? (
                    <>
                      <p className="mb-1">Create scientific genetic models with:</p>
                      <ul className="list-disc pl-4 text-slate-400 space-y-0.5">
                        <li>Research-based trait interactions</li>
                        <li>Statistical probability calculations</li>
                        <li>Peer-reviewed genetic correlations</li>
                      </ul>
                    </>
                  ) : mode === "educational" ? (
                    <>
                      <p className="mb-1">Learn genetics through examples with:</p>
                      <ul className="list-disc pl-4 text-slate-400 space-y-0.5">
                        <li>Step-by-step explanations</li>
                        <li>Educational trait descriptions</li>
                        <li>Learning-focused outcomes</li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="mb-1">Connect nodes to create a unique human life with:</p>
                      <ul className="list-disc pl-4 text-slate-400 space-y-0.5">
                        <li>Personal details (name, career, location)</li>
                        <li>Life statistics and personality traits</li>
                        <li>Interactive life simulation</li>
                      </ul>
                    </>
                  )}
                </div>
                <Button
                  onClick={() => {
                    console.log("Generate Life button clicked")
                    generateLifeSummary()
                  }}
                  className={`w-full bg-gradient-to-r ${modeConfig.color} hover:opacity-90 relative group`}
                  data-testid="generate-button"
                  title={
                    mode === "scientist"
                      ? "Generate a scientific genetic model based on your connected nodes"
                      : mode === "educational"
                        ? "Create a learning example based on your connected nodes"
                        : "Generate a human life based on your connected nodes"
                  }
                >
                  {modeConfig.generateButtonIcon}
                  {modeConfig.generateButtonText}
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
                  </span>
                </Button>
              </div>

              <div className="p-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                  <Input
                    type="text"
                    placeholder="Search variants, factors, traits..."
                    className="pl-8 bg-slate-800/50 border-slate-700 text-slate-300 placeholder:text-slate-500 focus-visible:ring-purple-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <Tabs defaultValue="genetic" className="flex-1 flex flex-col overflow-hidden">
                <TabsList 
                  ref={tabsListRef}
                  className="group flex mx-2 mt-1 bg-slate-800/70 p-0.5 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent scroll-smooth hover:scrollbar-thumb-slate-500 transition-all duration-300 relative" 
                  onWheel={(e) => {
                    e.preventDefault()
                    const scrollAmount = e.deltaY > 0 ? 80 : -80
                    const container = e.currentTarget
                    // Smooth scroll animation
                    container.scrollBy({
                      left: scrollAmount,
                      behavior: 'smooth'
                    })
                    // Add visual feedback
                    container.style.transform = 'scale(0.98)'
                    setTimeout(() => {
                      container.style.transform = 'scale(1)'
                    }, 100)
                  }}
                  onMouseEnter={(e) => {
                    // Show scroll hint on hover
                    e.currentTarget.title = "🖱️ Use mouse wheel to scroll • ⌘/Ctrl + Arrow keys to navigate"
                  }}
                >
                  {/* Scroll indicators */}
                  <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-800 via-slate-800/50 to-transparent pointer-events-none z-10 rounded-l opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="w-1 h-1 bg-slate-400 rounded-full animate-pulse"></div>
                  </div>
                  <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-800 via-slate-800/50 to-transparent pointer-events-none z-10 rounded-r opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="w-1 h-1 bg-slate-400 rounded-full animate-pulse"></div>
                  </div>
                  
                  <div className="flex gap-1 min-w-max px-1">
                  <TabsTrigger
                    value="genetic"
                    className="flex items-center gap-1.5 px-3 py-1.5 min-w-[120px] data-[state=active]:bg-purple-900/50 flex-shrink-0 whitespace-nowrap"
                    data-testid="genetic-tab"
                  >
                    <Dna className="w-4 h-4" /> {mode === "fun" ? "Variants" : "Genetic Variants"}
                  </TabsTrigger>
                  <TabsTrigger
                    value="environment"
                    className="flex items-center gap-1.5 px-3 py-1.5 min-w-[140px] data-[state=active]:bg-green-900/50 flex-shrink-0 whitespace-nowrap"
                    data-testid="environment-tab"
                  >
                    <Globe className="w-4 h-4" /> {mode === "fun" ? "Life Environment" : "Environmental"}
                  </TabsTrigger>
                  <TabsTrigger
                    value="psychological"
                    className="flex items-center gap-1.5 px-3 py-1.5 min-w-[140px] data-[state=active]:bg-pink-900/50 flex-shrink-0 whitespace-nowrap"
                  >
                    <Brain className="w-4 h-4" /> {mode === "fun" ? "Personality" : "Neurological"}
                  </TabsTrigger>
                  {modeConfig.showShop && (
                    <TabsTrigger
                      value="purchased"
                      className="flex items-center gap-1.5 px-3 py-1.5 min-w-[120px] data-[state=active]:bg-amber-900/50 flex-shrink-0 whitespace-nowrap"
                    >
                      <Gift className="w-4 h-4" /> {mode === "fun" ? "Bought Traits" : "Research Data"}
                    </TabsTrigger>
                  )}
                  
                  {/* Scroll hint indicator */}
                  <div className="flex items-center justify-center px-2 text-slate-400 opacity-60 group-hover:opacity-100 transition-opacity duration-300">
                    <Mouse className="w-3 h-3" />
                    <span className="text-xs ml-1 hidden sm:inline">Scroll</span>
                  </div>
                  </div>
                </TabsList>

                <ScrollArea className="flex-1 p-2 overflow-hidden scrollable">
                  <TabsContent value="genetic" className="mt-0 space-y-2 min-w-[200px]" data-tutorial="genetic-nodes">
                    {filteredGenetic.length === 0 ? (
                      <div className="text-center py-4 text-sm text-slate-500">No genetic variants found</div>
                    ) : (
                      <div className="space-y-2 pr-2">
                        {filteredGenetic.map((node) => (
                          <div
                            key={node.id}
                            className="p-3 min-h-[52px] bg-purple-900/30 border border-purple-500/30 rounded-md cursor-move hover:bg-purple-800/40 active:bg-purple-700/50 transition-colors hover:shadow-md hover:shadow-purple-900/30 group touch-manipulation"
                            onDragStart={(event) => onDragStart(event, "geneticNode", node)}
                            onClick={() => isTouchDevice && addNodeFromPalette("geneticNode", node)}
                            title={isTouchDevice ? "Tap to add to canvas" : "Drag onto the canvas"}
                            draggable
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-purple-500 group-hover:animate-pulse"></div>
                              <span className="text-sm font-medium text-purple-100">
                                {getFunModeNodeName(node.id, node.label)}
                              </span>
                              <span className="ml-auto text-xs bg-purple-600/30 px-1.5 py-0.5 rounded text-purple-300">
                                {mode === "fun" ? "DNA" : "SNP"}
                              </span>
                            </div>
                            {node.description && (
                              <p className="text-xs text-purple-300/70 mt-1 line-clamp-2">
                                {mode !== "scientist" ? getFunModeDescription(node.id, node.description) : (
                                  node.id === "iq" ? (
                                    <>Scientific basis: Polygenic trait influenced by variants in genes like COMT, BDNF, and CACNA1C. Heritability ~50-80%. Associated with working memory, processing speed, and executive function.</>
                                  ) : node.id === "creativity" ? (
                                    <>Scientific basis: Linked to dopaminergic pathways, particularly DRD2 and DRD4 variants. Associated with divergent thinking, cognitive flexibility, and reduced latent inhibition.</>
                                  ) : node.id === "empathy" ? (
                                    <>Scientific basis: Influenced by oxytocin receptor (OXTR) and vasopressin receptor variants. Correlates with mirror neuron activity and theory of mind capabilities.</>
                                  ) : node.id === "mental-health" ? (
                                    <>Scientific basis: Polygenic risk scores from GWAS studies. Key variants in serotonin transporter (5-HTTLPR), BDNF Val66Met, and HPA axis genes affect stress resilience.</>
                                  ) : node.id === "risk-taking" ? (
                                    <>Scientific basis: Associated with DRD4 7-repeat allele and COMT Val158Met polymorphism. Affects dopamine signaling in prefrontal cortex and reward processing.</>
                                  ) : node.description
                                )}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="environment" className="mt-0 space-y-2 min-w-[200px]" data-tutorial="environment-nodes">
                    {filteredEnvironment.length === 0 ? (
                      <div className="text-center py-4 text-sm text-slate-500">No environmental factors found</div>
                    ) : (
                      <div className="space-y-2 pr-2">
                        {filteredEnvironment.map((node) => (
                          <div
                            key={node.id}
                            className="p-3 min-h-[52px] bg-green-900/30 border border-green-500/30 rounded-md cursor-move hover:bg-green-800/40 active:bg-green-700/50 transition-colors hover:shadow-md hover:shadow-green-900/30 group touch-manipulation"
                            onDragStart={(event) => onDragStart(event, "environmentNode", node)}
                            onClick={() => isTouchDevice && addNodeFromPalette("environmentNode", node)}
                            title={isTouchDevice ? "Tap to add to canvas" : "Drag onto the canvas"}
                            draggable
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-green-500 group-hover:animate-pulse"></div>
                              <span className="text-sm font-medium text-green-100">
                                {getFunModeNodeName(node.id, node.label)}
                              </span>
                              <span className="ml-auto text-xs bg-green-600/30 px-1.5 py-0.5 rounded text-green-300">
                                {mode === "fun" ? "LIFE" : "ENV"}
                              </span>
                            </div>
                            {node.description && (
                              <p className="text-xs text-green-300/70 mt-1 line-clamp-2">
                                {mode !== "scientist" ? getFunModeDescription(node.id, node.description) : (
                                  node.id === "family-wealth" ? (
                                    <>Scientific basis: Socioeconomic status affects gene expression through epigenetic mechanisms. Chronic stress from poverty alters cortisol patterns and brain development.</>
                                  ) : node.id === "parent-type" ? (
                                    <>Scientific basis: Attachment theory supported by neuroimaging studies. Secure attachment correlates with healthy amygdala-prefrontal cortex connectivity patterns.</>
                                  ) : node.id === "school-quality" ? (
                                    <>Scientific basis: Educational enrichment promotes neuroplasticity and cognitive reserve. Quality education correlates with increased cortical thickness and white matter integrity.</>
                                  ) : node.description
                                )}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="psychological" className="mt-0 space-y-2 min-w-[200px]">
                    {filteredPsychological.length === 0 ? (
                      <div className="text-center py-4 text-sm text-slate-500">No neurological factors found</div>
                    ) : (
                      <div className="space-y-2 pr-2">
                        {filteredPsychological.map((node) => (
                          <div
                            key={node.id}
                            className="p-3 min-h-[52px] bg-pink-900/30 border border-pink-500/30 rounded-md cursor-move hover:bg-pink-800/40 active:bg-pink-700/50 transition-colors hover:shadow-md hover:shadow-pink-900/30 group touch-manipulation"
                            onDragStart={(event) => onDragStart(event, "psychologicalNode", node)}
                            onClick={() => isTouchDevice && addNodeFromPalette("psychologicalNode", node)}
                            title={isTouchDevice ? "Tap to add to canvas" : "Drag onto the canvas"}
                            draggable
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-pink-500 group-hover:animate-pulse"></div>
                              <span className="text-sm font-medium text-pink-100">
                                {getFunModeNodeName(node.id, node.label)}
                              </span>
                              <span className="ml-auto text-xs bg-pink-600/30 px-1.5 py-0.5 rounded text-pink-300">
                                {mode === "fun" ? "MIND" : "NEURO"}
                              </span>
                            </div>
                            {node.description && (
                              <p className="text-xs text-pink-300/70 mt-1 line-clamp-2">
                                {mode !== "scientist" ? getFunModeDescription(node.id, node.description) : (
                                  node.id === "self-esteem" ? (
                                    <>Scientific basis: Correlates with activity in medial prefrontal cortex and anterior cingulate. Influenced by serotonin system functioning and social feedback processing.</>
                                  ) : node.id === "ambition" ? (
                                    <>Scientific basis: Associated with dopaminergic reward pathways and goal-directed behavior networks. Correlates with striatal and prefrontal cortex activation patterns.</>
                                  ) : node.description
                                )}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  {modeConfig.showShop && (
                    <TabsContent value="purchased" className="mt-0 space-y-2 min-w-[200px]">
                      {purchasedTraits.length === 0 ? (
                        <div className="text-center py-4 text-sm text-slate-500">
                          <p>No research datasets available</p>
                          <p className="text-xs mt-2">Access premium genetic databases and rare variants!</p>
                        </div>
                      ) : (
                        <div className="space-y-2 pr-2">
                          {purchasedTraits.map((trait) => {
                            // Determine styling based on trait type
                            let bgClass = "bg-amber-900/30"
                            let borderClass = "border-amber-500/30"
                            let hoverBgClass = "hover:bg-amber-800/40"
                            let shadowClass = "hover:shadow-amber-900/30"
                            let dotClass = "bg-amber-500"
                            let textClass = "text-amber-100"
                            let descClass = "text-amber-300/70"
                            let badgeText = "DATASET"

                            if (trait.type === "geneticNode") {
                              bgClass = "bg-purple-900/30"
                              borderClass = "border-purple-500/30"
                              hoverBgClass = "hover:bg-purple-800/40"
                              shadowClass = "hover:shadow-purple-900/30"
                              dotClass = "bg-purple-500"
                              textClass = "text-purple-100"
                              descClass = "text-purple-300/70"
                              badgeText = "RARE-SNP"
                            } else if (trait.type === "environmentNode") {
                              bgClass = "bg-green-900/30"
                              borderClass = "border-green-500/30"
                              hoverBgClass = "hover:bg-green-800/40"
                              shadowClass = "hover:shadow-green-900/30"
                              dotClass = "bg-green-500"
                              textClass = "text-green-100"
                              descClass = "text-green-300/70"
                              badgeText = "ENV-DATA"
                            } else if (trait.type === "psychologicalNode") {
                              bgClass = "bg-pink-900/30"
                              borderClass = "border-pink-500/30"
                              hoverBgClass = "hover:bg-pink-800/40"
                              shadowClass = "hover:shadow-pink-900/30"
                              dotClass = "bg-pink-500"
                              textClass = "text-pink-100"
                              descClass = "text-pink-300/70"
                              badgeText = "NEURO-DATA"
                            }

                            return (
                              <div
                                key={`${trait.id}-${Date.now()}`}
                                className={`p-3 min-h-[52px] ${bgClass} border ${borderClass} rounded-md cursor-move ${hoverBgClass} transition-colors hover:shadow-md ${shadowClass} group touch-manipulation`}
                                onDragStart={(event) => onDragStart(event, trait.type, trait)}
                                onClick={() => isTouchDevice && addNodeFromPalette(trait.type, trait)}
                                title={isTouchDevice ? "Tap to add to canvas" : "Drag onto the canvas"}
                                draggable
                              >
                                <div className="flex items-center gap-2">
                                  <div className={`w-2 h-2 rounded-full ${dotClass} group-hover:animate-pulse`}></div>
                                  <span className={`text-sm font-medium ${textClass}`}>{trait.label}</span>
                                  <span className="ml-auto text-xs bg-yellow-600/30 px-1.5 py-0.5 rounded text-yellow-300">
                                    {badgeText}
                                  </span>
                                </div>
                                {trait.description && (
                                  <p className={`text-xs ${descClass} mt-1 line-clamp-2`}>{trait.description}</p>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </TabsContent>
                  )}
                </ScrollArea>
              </Tabs>
            </>
          )}
        </div>

        {/* React Flow Canvas */}
        <div className="flex-1 bg-black/40 relative" data-tutorial="canvas">
          {/* First-run guidance. Shown only while the canvas is empty and
              pointer-events are disabled so it never blocks the canvas. */}
          {nodes.length === 0 && (
            <div className="absolute inset-0 z-10 flex items-center justify-center p-4 pb-48 md:pb-4 pointer-events-none">
              <div className="max-w-sm w-full rounded-xl border border-purple-500/30 bg-slate-900/85 backdrop-blur-sm p-4 md:p-5 shadow-xl">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Start here
                </h3>
                <ol className="space-y-2.5">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      1
                    </span>
                    <span className="text-xs text-slate-300 leading-relaxed">
                      {isTouchDevice ? (
                        <>
                          <Hand className="w-3 h-3 inline mr-1 text-purple-400" />
                          Tap any trait in the sidebar to drop it here.
                        </>
                      ) : (
                        <>
                          <MousePointer2 className="w-3 h-3 inline mr-1 text-purple-400" />
                          Drag a trait from the sidebar onto this canvas.
                        </>
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      2
                    </span>
                    <span className="text-xs text-slate-300 leading-relaxed">
                      Drag between the small handles on two nodes to connect them.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      3
                    </span>
                    <span className="text-xs text-slate-300 leading-relaxed">
                      Press <span className="text-white font-medium">{modeConfig.generateButtonText}</span> at the top
                      when you're ready.
                    </span>
                  </li>
                </ol>
                <p className="text-[11px] text-slate-500 mt-3">
                  This tip disappears once you add your first node. Reopen the guide any time with Help.
                </p>
              </div>
            </div>
          )}
          <div className="h-full" ref={reactFlowWrapper}>
            {/* Add error handling wrapper */}
            <ErrorBoundary
              fallback={
                <div className="flex items-center justify-center h-full text-white">
                  Something went wrong with the flow editor. Please refresh the page.
                </div>
              }
            >
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={onInit}
                onDrop={onDrop}
                onDragOver={onDragOver}
                nodeTypes={nodeTypes}
                fitView
                attributionPosition="top-right"
                defaultEdgeOptions={{
                  animated: true,
                  style: { stroke: "url(#edge-gradient)", strokeWidth: 2 },
                  type: "smoothstep",
                }}
                connectionLineType={ConnectionLineType.SmoothStep}
                connectionLineStyle={{ stroke: "url(#edge-gradient)", strokeWidth: 2 }}
                style={{ background: "transparent" }}
                onError={(error) => {
                  // Suppress ResizeObserver errors
                  if (error.message?.includes("ResizeObserver")) {
                    return
                  }
                  console.error("ReactFlow error:", error)
                }}
              >
                <svg width="0" height="0">
                  <defs>
                    <linearGradient id="edge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                </svg>
                <Background color="rgba(139, 92, 246, 0.2)" gap={16} size={1} variant="dots" />
                <Controls />
                <MiniMap
                  nodeColor={(node) => {
                    switch (node.type) {
                      case "geneticNode":
                        return "#8b5cf6"
                      case "environmentNode":
                        return "#10b981"
                      case "psychologicalNode":
                        return "#ec4899"
                      case "outcomeNode":
                        return "#f43f5e"
                      default:
                        return "#64748b"
                    }
                  }}
                  maskColor="rgba(15, 23, 42, 0.7)"
                  className={isMobile ? "hidden" : "block"}
                />
                <EdgeTypes />
              </ReactFlow>
            </ErrorBoundary>
          </div>
        </div>
      </div>

      {/* Life Panel */}
      {showLifePanel && generatedLife && (
        <LifeGenerationPanel
          lifeData={generatedLife}
          onClose={handleCloseLifePanel}
          onSimulate={handleStartSimulation}
          mode={mode}
        />
      )}

      {/* Educational mode gets a biology readout instead of the life-sim game.
          Fun and Research modes keep the original simulation. */}
      {showSimulation && generatedLife && mode === "educational" && (
        <GenomeReportPanel lifeData={generatedLife} nodes={nodes} onClose={handleCloseSimulation} />
      )}

      {/* Life Simulation */}
      {showSimulation && generatedLife && mode !== "educational" && (
        <LifeSimulationPanel
          lifeData={generatedLife}
          onClose={handleCloseSimulation}
          onEarnCoins={handleEarnCoins}
          isPremium={isPremium}
          mode={mode}
        />
      )}

      {/* Subscription Modal */}
      {showSubscriptionModal && (
        <SubscriptionModal
          userId="demo-user-id"
          currentPlan={isPremium ? "premium" : "basic"}
          onClose={handleCloseSubscriptionModal}
          onSubscriptionSuccess={handleSuccessfulSubscription}
        />
      )}

      {/* Shop Panel - every mode has a shop, and owned items work in all modes */}
      {showShopPanel && modeConfig.showShop && (
        <ShopPanel
          coins={userCoins}
          mode={mode}
          ownedItemIds={ownedItemIds}
          onBuy={handleBuy}
          onClose={() => setShowShopPanel(false)}
          refreshTime={`Refreshes in ${shopRefreshTime}`}
          onUseItem={handleUseShopItem}
        />
      )}

      {/* Achievements Panel - show in fun and educational modes */}
      {showAchievementsPanel && modeConfig.showAchievements && (
        <AchievementsPanel
          achievements={achievements}
          dailyObjectives={dailyObjectives}
          onCompleteObjective={handleCompleteObjective}
          onClose={() => setShowAchievementsPanel(false)}
          refreshTime={shopRefreshTime}
        />
      )}

      {/* Template Panel */}
      {showTemplatePanel && (
        <TemplatePanel
          onApply={handleApplyTemplate}
          onClose={() => setShowTemplatePanel(false)}
          isPremium={isPremium}
          onUpgrade={() => {
            setShowTemplatePanel(false)
            setShowSubscriptionModal(true)
          }}
        />
      )}

      {/* Research Tutorial Modal */}
      <ResearchTutorialModal
        isOpen={showResearchTutorial}
        onClose={handleCloseTutorial}
        onComplete={handleCompleteTutorial}
      />
      
      {/* Fun Mode Tutorial Modal */}
      <TutorialModal
        isOpen={showTutorial}
        onClose={handleTutorialClose}
        onComplete={handleTutorialComplete}
        mode={mode}
      />
      
      {/* Premium Status Overlay */}
      {showPremiumStatus && (
        <PremiumStatusOverlay
          premiumManager={premiumManager}
          onClose={() => setShowPremiumStatus(false)}
        />
      )}

      {/* Research Mode Welcome Overlay */}
      {mode === "scientist" && showResearchWelcome && !isMobile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900 rounded-2xl border border-blue-500/30 shadow-2xl shadow-blue-500/20 p-6">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Microscope className="text-white w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Welcome to Research Mode!</h2>
              <p className="text-slate-300 text-sm mb-6">
                You're now in the professional genetic research environment. This mode provides scientific-grade genetic modeling with peer-reviewed accuracy.
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => {
                    setShowResearchWelcome(false)
                    setTimeout(() => setShowInteractiveResearchTutorial(true), 300)
                  }}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Start Interactive Tutorial
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowResearchWelcome(false)
                    // Mark as skipped so we don't show auto tutorial
                    try {
                      localStorage.setItem('research-tutorial-skipped', 'true')
                      setHasSeenResearchTutorial(true)
                    } catch (error) {
                      console.error('Error saving tutorial skip:', error)
                    }
                  }}
                  className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  Skip Tutorial (Start Creating)
                </Button>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                💡 You can always access the tutorial later from the Tutorial button in the top menu
              </p>
            </div>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500" />
          </div>
        </div>
      )}

      {/* Interactive Research Tutorial */}
      <InteractiveResearchTutorial
        isOpen={showInteractiveResearchTutorial}
        onClose={() => setShowInteractiveResearchTutorial(false)}
        onComplete={() => {
          setHasSeenResearchTutorial(true)
          toast({
            title: "🎉 Interactive Tutorial Completed!",
            description: "You're now ready to create professional genetic models. Happy researching!",
            duration: 5000,
          })
        }}
      />

      {/* Educational Welcome Modal */}
      {mode === "educational" && (
        <EducationalWelcomeModal
          isOpen={showEducationalWelcome}
          onClose={() => {
            setShowEducationalWelcome(false)
            const tutorialKey = `genomecraft_tutorial_completed_${mode}`
            localStorage.setItem(tutorialKey, 'true')
            setHasCompletedTutorial(true)
          }}
          onStartLearning={() => {
            setShowEducationalWelcome(false)
            setShowEducationalPanel(true)
            const tutorialKey = `genomecraft_tutorial_completed_${mode}`
            localStorage.setItem(tutorialKey, 'true')
            setHasCompletedTutorial(true)
          }}
        />
      )}

      {/* Educational Learning Panel */}
      {showEducationalPanel && mode === "educational" && (
        <EducationalLearningPanel
          onClose={() => setShowEducationalPanel(false)}
          initialProgress={educationalProgress}
          onProgressUpdate={(progress) => {
            setEducationalProgress(progress)
            // Save to localStorage
            try {
              localStorage.setItem('genomecraft_educational_progress', JSON.stringify(progress))
            } catch (error) {
              console.error('Error saving educational progress:', error)
            }
          }}
        />
      )}
    </div>
  )
}

// Define edge types
const EdgeTypes = () => (
  <svg style={{ position: "absolute", width: 0, height: 0 }}>
    <defs>
      <linearGradient id="edge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#f0abfc" stopOpacity={1} />
        <stop offset="100%" stopColor="#fde047" stopOpacity={1} />
      </linearGradient>
    </defs>
  </svg>
)
