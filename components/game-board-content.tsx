"use client"

import type React from "react"
import { useState, useCallback, useRef, useEffect } from "react"
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type NodeTypes,
  Panel,
  ConnectionLineType,
} from "reactflow"
import "reactflow/dist/style.css"
import {
  Sparkles,
  Zap,
  HelpCircle,
  Lightbulb,
  Trophy,
  Gift,
  Coins,
  User,
  CreditCard,
  Menu,
  Dna,
  Globe,
  Brain,
} from "lucide-react"

import GeneticNode from "./nodes/genetic-node"
import EnvironmentNode from "./nodes/environment-node"
import PsychologicalNode from "./psychological-node"
import OutcomeNode from "./outcome-node"
import { Button } from "@/components/ui/button"
import { outcomeNodeTemplates, geneticNodes, environmentNodes, psychologicalNodes } from "@/lib/node-data"
import { useMobile } from "@/hooks/use-mobile"
import { useToast } from "@/hooks/use-toast"
import { Confetti } from "./confetti"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import UtilityNode from "./nodes/utility-node"
import PaletteNode from "./nodes/palette-node"

// Define custom node types
const nodeTypes: NodeTypes = {
  geneticNode: GeneticNode,
  environmentNode: EnvironmentNode,
  psychologicalNode: PsychologicalNode,
  outcomeNode: OutcomeNode,
  utilityNode: UtilityNode,
  paletteNode: PaletteNode,
}

export default function GameBoardContent() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null)
  const [showSummary, setShowSummary] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [showShop, setShowShop] = useState(false)
  const [showAchievements, setShowAchievements] = useState(false)
  const [showTips, setShowTips] = useState(true)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showLifeSimulation, setShowLifeSimulation] = useState(false)
  const [userLevel, setUserLevel] = useState(1)
  const [userXp, setUserXp] = useState(0)
  const [userCoins, setUserCoins] = useState(100)
  const [achievements, setAchievements] = useState<string[]>([])
  const [viewportY, setViewportY] = useState(0)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [lifeData, setLifeData] = useState<any>(null)
  const [wheelEnabled, setWheelEnabled] = useState(true)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const isMobile = useMobile()
  const { toast } = useToast()
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false)

  // Add this near the top of the GameBoardContent component
  const [nodesDraggable, setNodesDraggable] = useState(true)
  const [nodesConnectable, setNodesConnectable] = useState(true)
  const [elementsSelectable, setElementsSelectable] = useState(true)

  // Add this near the top of the GameBoardContent component
  const [debugMode, setDebugMode] = useState(false)

  // Add this function to toggle debug mode
  const toggleDebugMode = useCallback(() => {
    setDebugMode(!debugMode)

    toast({
      title: !debugMode ? "Debug Mode Enabled" : "Debug Mode Disabled",
      description: !debugMode ? "Additional information will be shown" : "Debug information hidden",
    })
  }, [debugMode, toast])

  // Add this function near the top of the GameBoardContent component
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

  const addCoins = useCallback(
    (amount: number) => {
      setUserCoins(userCoins + amount)
    },
    [userCoins],
  )

  const addXp = useCallback(
    (amount: number) => {
      const newXp = userXp + amount
      const xpForNextLevel = userLevel * 100

      if (newXp >= xpForNextLevel) {
        // Level up!
        setUserLevel(userLevel + 1)
        setUserXp(newXp - xpForNextLevel)

        // Reward coins for leveling up
        addCoins(userLevel * 25)

        toast({
          title: "Level Up!",
          description: `You've reached level ${userLevel + 1}! Earned ${userLevel * 25} coins.`,
        })

        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 3000)
      } else {
        setUserXp(newXp)
      }
    },
    [userXp, userLevel, addCoins, toast],
  )

  const unlockAchievement = useCallback(
    (id: string, title: string, description: string) => {
      if (!achievements.includes(id)) {
        setAchievements([...achievements, id])

        // Reward XP and coins for achievement
        addXp(30)
        addCoins(25)

        toast({
          title: `Achievement Unlocked: ${title}`,
          description: description,
        })
      }
    },
    [achievements, addXp, addCoins, toast, setAchievements],
  )

  // Function to calculate better node positions with improved spacing
  const calculateNodePosition = useCallback(
    (type: string, clientX: number, clientY: number) => {
      if (!reactFlowWrapper.current || !reactFlowInstance) return { x: 0, y: 0 }

      try {
        const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect()
        const position = reactFlowInstance.screenToFlowPosition({
          x: clientX - reactFlowBounds.left,
          y: clientY - reactFlowBounds.top,
        })

        if (!position) return { x: 0, y: 0 }

        // Get existing nodes of the same type to ensure better spacing
        const sameTypeNodes = nodes.filter((node) => node.type === type)

        // If there are existing nodes of the same type, ensure proper spacing
        if (sameTypeNodes.length > 0) {
          // Check for overlaps and adjust position if needed
          const spacing = type === "environmentNode" || type === "psychologicalNode" ? 180 : 150
          let overlapping = true
          let attempts = 0
          const maxAttempts = 10

          while (overlapping && attempts < maxAttempts) {
            overlapping = sameTypeNodes.some(
              (node) =>
                Math.abs(node.position.x - position.x) < spacing && Math.abs(node.position.y - position.y) < spacing,
            )

            if (overlapping) {
              // Adjust position to avoid overlap
              position.y += spacing / 2
              attempts++
            }
          }
        }

        return position
      } catch (error) {
        console.error("Error calculating node position:", error)
        return { x: 0, y: 0 }
      }
    },
    [reactFlowInstance, nodes],
  )

  const addOutcomeNodes = useCallback(() => {
    const newNodes = outcomeNodeTemplates.map((template, index) => {
      // Position outcome nodes on the right side of the canvas with better spacing
      return {
        id: `outcomeNode-${template.id}-${Date.now()}`,
        type: "outcomeNode",
        position: { x: 800, y: 100 + index * 180 }, // Increased spacing
        data: { ...template },
      }
    })

    setNodes((nds) => [...nds, ...newNodes])

    setTimeout(() => {
      if (reactFlowInstance) {
        reactFlowInstance.fitView({ padding: 0.2 })
      }
    }, 100)

    // Add XP for adding outcome nodes
    addXp(15)
  }, [setNodes, reactFlowInstance, addXp])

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
        addXp(5)

        // Check for achievements
        if (edges.length === 4 && !achievements.includes("first-connections")) {
          unlockAchievement("first-connections", "Connected Thinker", "Create your first 5 connections")
        }
      }
    },
    [setEdges, edges, achievements, addXp, unlockAchievement, isMobile],
  )

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
  }, [])

  // Function to handle node click for palette nodes
  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: any) => {
      // Only handle clicks for palette nodes
      if (!node.data.isPalette) return

      // Create a new node based on the palette node type
      const nodeType = node.data.nodeType
      const nodeData = { ...node.data.originalData }

      // Calculate position - place it in the center of the viewport
      const position = reactFlowInstance
        ? reactFlowInstance.screenToFlowPosition({
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
          })
        : { x: 300, y: 300 }

      // Add some random offset to avoid perfect stacking
      position.x += Math.random() * 100 - 50
      position.y += Math.random() * 100 - 50

      const newNode = {
        id: `${nodeType}-${Date.now()}`,
        type: nodeType,
        position,
        data: nodeData,
      }

      setNodes((nds) => [...nds, newNode])

      // Add haptic feedback for mobile devices
      if (isMobile && window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(50) // Short vibration for feedback
      }

      // Add XP for adding nodes
      addXp(10)

      // Check for achievements
      if (nodes.filter((n) => !n.data.isPalette).length === 0 && !achievements.includes("first-node")) {
        unlockAchievement("first-node", "DNA Pioneer", "Add your first genetic trait")
      }

      if (nodes.filter((n) => !n.data.isPalette).length === 9 && !achievements.includes("dna-architect")) {
        unlockAchievement("dna-architect", "DNA Architect", "Create a complex DNA with 10 traits")
      }
    },
    [reactFlowInstance, setNodes, nodes, achievements, addXp, unlockAchievement, isMobile],
  )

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

      // Calculate position with improved spacing
      const position = calculateNodePosition(type, event.clientX, event.clientY)

      if (!position) {
        console.error("Failed to calculate position")
        return
      }

      const newNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { ...nodeData },
      }

      setNodes((nds) => nds.concat(newNode))

      // Add haptic feedback for mobile devices
      if (isMobile && window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(50) // Short vibration for feedback
      }

      // Add XP for adding nodes
      addXp(10)

      // Check for achievements
      if (nodes.length === 0 && !achievements.includes("first-node")) {
        unlockAchievement("first-node", "DNA Pioneer", "Add your first genetic trait")
      }

      if (nodes.length === 9 && !achievements.includes("dna-architect")) {
        unlockAchievement("dna-architect", "DNA Architect", "Create a complex DNA with 10 traits")
      }

      // If we have enough nodes, automatically add outcome nodes if none exist
      setTimeout(() => {
        const currentNodes = [...nodes, newNode]
        const hasOutcomeNodes = currentNodes.some((node) => node.type === "outcomeNode")

        if (currentNodes.length >= 5 && !hasOutcomeNodes) {
          addOutcomeNodes()
        }

        // Fit view after adding nodes
        setTimeout(() => {
          if (reactFlowInstance) {
            reactFlowInstance.fitView({ padding: 0.2 })
          }
        }, 100)
      }, 100)
    },
    [
      reactFlowInstance,
      setNodes,
      nodes,
      achievements,
      addXp,
      unlockAchievement,
      addOutcomeNodes,
      calculateNodePosition,
      isMobile,
    ],
  )

  const generateLifeSummary = useCallback(() => {
    // Generate life data based on nodes and edges
    const geneticNodes = nodes.filter((node) => node.type === "geneticNode" && !node.data.isPalette)
    const environmentNodes = nodes.filter((node) => node.type === "environmentNode" && !node.data.isPalette)
    const psychologicalNodes = nodes.filter((node) => node.type === "psychologicalNode" && !node.data.isPalette)

    // Extract key traits for simulation
    const intelligence = geneticNodes.find((n) => n.data.label === "IQ")?.data.value || 50
    const creativity = geneticNodes.find((n) => n.data.label === "Creativity")?.data.value || 50
    const empathy = geneticNodes.find((n) => n.data.label === "Empathy Level")?.data.value || 50
    const mentalHealth = geneticNodes.find((n) => n.data.label === "Mental Health Vulnerability")?.data.value || 50
    const familyWealth = environmentNodes.find((n) => n.data.label === "Family Wealth")?.data.value || "Middle"
    const parentType = environmentNodes.find((n) => n.data.label === "Parent Type")?.data.value || "Supportive"
    const selfEsteem = psychologicalNodes.find((n) => n.data.label === "Self-esteem")?.data.value || 50
    const ambition = psychologicalNodes.find((n) => n.data.label === "Ambition")?.data.value || 50

    // Calculate life metrics
    const careerScore = Math.min(
      Math.round(((intelligence * 0.3 + creativity * 0.3 + ambition * 0.4) / 100) * 100),
      100,
    )
    const relationshipScore = Math.min(Math.round(((empathy * 0.6 + selfEsteem * 0.4) / 100) * 100), 100)
    const mentalHealthScore = Math.min(Math.round((((100 - mentalHealth) * 0.6 + selfEsteem * 0.4) / 100) * 100), 100)
    const satisfactionScore = Math.min(
      Math.round(careerScore * 0.3 + relationshipScore * 0.3 + mentalHealthScore * 0.4),
      100,
    )

    // Calculate additional life metrics
    const wealthFactor = familyWealth === "High" ? 30 : familyWealth === "Middle" ? 15 : 5
    const wealthScore = Math.min(Math.round(careerScore * 0.7 + wealthFactor), 100)
    const fameScore = Math.min(Math.round(careerScore * 0.5 + creativity * 0.3 + (intelligence > 80 ? 20 : 0)), 100)
    const happinessScore = Math.min(
      Math.round(relationshipScore * 0.4 + mentalHealthScore * 0.4 + satisfactionScore * 0.2),
      100,
    )
    const lifeExpectancy = Math.round(
      75 +
        (mentalHealthScore > 70 ? 5 : mentalHealthScore > 40 ? 2 : -3) +
        (familyWealth === "High" ? 3 : familyWealth === "Low" ? -2 : 0) +
        (happinessScore > 80 ? 4 : happinessScore > 60 ? 2 : happinessScore > 40 ? 0 : -2),
    )

    // Generate random name
    const firstNames = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Sophia", "Jackson", "Isabella", "Lucas"]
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
    ]
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
    const name = `${firstName} ${lastName}`

    // Generate random age
    const age = Math.floor(Math.random() * 60) + 18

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
    ]
    const location = locations[Math.floor(Math.random() * locations.length)]

    // Generate career based on scores
    let career = ""
    if (careerScore > 80) {
      if (intelligence > creativity) {
        const careers = ["CEO", "Surgeon", "Professor", "Research Scientist", "Judge"]
        career = careers[Math.floor(Math.random() * careers.length)]
      } else {
        const careers = ["Film Director", "Renowned Artist", "Bestselling Author", "Music Producer", "Fashion Designer"]
        career = careers[Math.floor(Math.random() * careers.length)]
      }
    } else if (careerScore > 60) {
      const careers = ["Marketing Manager", "Software Developer", "Teacher", "Accountant", "Nurse"]
      career = careers[Math.floor(Math.random() * careers.length)]
    } else if (careerScore > 40) {
      const careers = ["Sales Representative", "Office Manager", "Retail Supervisor", "Technician", "Customer Service"]
      career = careers[Math.floor(Math.random() * careers.length)]
    } else {
      const careers = ["Cashier", "Delivery Driver", "Warehouse Worker", "Food Service", "Retail Associate"]
      career = careers[Math.floor(Math.random() * careers.length)]
    }

    // Generate relationship status
    let relationshipStatus = ""
    if (relationshipScore > 80) {
      relationshipStatus = "Happily Married"
    } else if (relationshipScore > 60) {
      const statuses = ["Married", "Long-term Relationship", "Engaged"]
      relationshipStatus = statuses[Math.floor(Math.random() * statuses.length)]
    } else if (relationshipScore > 40) {
      const statuses = ["Dating", "Recently Single", "Complicated"]
      relationshipStatus = statuses[Math.floor(Math.random() * statuses.length)]
    } else {
      const statuses = ["Single", "Recently Divorced", "Multiple Failed Relationships"]
      relationshipStatus = statuses[Math.floor(Math.random() * statuses.length)]
    }

    // Store life data for simulation
    const lifeData = {
      name,
      age,
      location,
      career,
      relationshipStatus,
      traits: {
        intelligence,
        creativity,
        empathy,
        mentalHealth,
        selfEsteem,
        ambition,
      },
      scores: {
        career: careerScore,
        relationship: relationshipScore,
        mentalHealth: mentalHealthScore,
        satisfaction: satisfactionScore,
        wealth: wealthScore,
        fame: fameScore,
        happiness: happinessScore,
      },
      lifeExpectancy,
      familyBackground: {
        wealth: familyWealth,
        parentType,
      },
      // Add simulation events
      lifeEvents: [
        {
          age: 0,
          event: "Born",
          description: `Born to a ${familyWealth.toLowerCase()} income family with ${parentType.toLowerCase()} parents.`,
        },
        { age: 5, event: "Started School", description: "Began formal education." },
        {
          age: 18,
          event: "Graduated High School",
          description: intelligence > 70 ? "Graduated with honors." : "Completed basic education.",
        },
        { age: 22, event: "Career Start", description: `Started career path in ${career}.` },
        {
          age: 25,
          event: "Relationship",
          description:
            relationshipScore > 60 ? "Found a meaningful relationship." : "Experienced relationship challenges.",
        },
        {
          age: 30,
          event: "Career Development",
          description: careerScore > 70 ? "Received a major promotion." : "Continued steady career progress.",
        },
        {
          age: 35,
          event: "Mid-life",
          description: satisfactionScore > 70 ? "Feeling fulfilled and accomplished." : "Reassessing life priorities.",
        },
        {
          age: 45,
          event: "Later Career",
          description: careerScore > 80 ? "Reached the peak of career." : "Settled into career routine.",
        },
        {
          age: 60,
          event: "Retirement Planning",
          description: wealthScore > 70 ? "Well-prepared for retirement." : "Working on financial security.",
        },
        { age: lifeExpectancy, event: "End of Life", description: `Lived to age ${lifeExpectancy}.` },
      ],
    }

    setLifeData(lifeData)
    setShowSummary(true)
    setShowConfetti(true)

    // Add haptic feedback for mobile devices
    if (isMobile && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate([100, 50, 100]) // Pattern for success
    }

    // Add XP for generating life summary
    addXp(25)

    // Check for achievements
    if (!achievements.includes("first-life")) {
      unlockAchievement("first-life", "Life Creator", "Generate your first life summary")
    }

    // Add coins for generating life
    addCoins(50)

    setTimeout(() => setShowConfetti(false), 3000)
  }, [nodes, achievements, addXp, unlockAchievement, addCoins, isMobile])

  const startLifeSimulation = useCallback(() => {
    if (lifeData) {
      setShowSummary(false)
      setShowLifeSimulation(true)

      // Add XP for starting simulation
      addXp(20)

      // Check for achievements
      if (!achievements.includes("life-simulator")) {
        unlockAchievement("life-simulator", "Life Simulator", "Experience a life simulation")
      }
    }
  }, [lifeData, addXp, unlockAchievement, achievements])

  const applyTemplate = useCallback(
    (templateNodes: any[], templateName: string) => {
      // Clear existing nodes and edges
      const paletteNodes = nodes.filter((node) => node.data.isPalette)
      setNodes(paletteNodes)
      setEdges([])

      // Add template nodes with proper positioning and improved spacing
      setTimeout(() => {
        // Adjust template node positions for better spacing
        const adjustedNodes = templateNodes.map((node) => {
          // Increase vertical spacing for environment and psychological nodes
          if (node.type === "environmentNode" || node.type === "psychologicalNode") {
            return {
              ...node,
              position: {
                ...node.position,
                y: node.position.y * 1.2, // Increase vertical spacing by 20%
              },
            }
          }
          return node
        })

        setNodes((nds) => [...paletteNodes, ...adjustedNodes])

        setTimeout(() => {
          if (reactFlowInstance) {
            reactFlowInstance.fitView({ padding: 0.2 })
          }
        }, 100)

        // Add XP for using a template
        addXp(20)

        toast({
          title: "Template Applied",
          description: `You've applied the ${templateName} template`,
        })
      }, 100)
    },
    [setNodes, setEdges, reactFlowInstance, toast, addXp, nodes],
  )

  // Handle scroll down functionality
  const handleScrollDown = useCallback(() => {
    if (reactFlowInstance) {
      try {
        // Get current viewport
        const viewport = reactFlowInstance.getViewport()
        if (!viewport) return

        const { x, y, zoom } = viewport

        // Scroll down by 300 units in the flow space
        const newY = y - 300 / zoom

        // Update viewport
        reactFlowInstance.setViewport({ x, y: newY, zoom }, { duration: 800 })

        // Update stored viewport Y position
        setViewportY(newY)
      } catch (error) {
        console.error("Error scrolling:", error)
      }
    }
  }, [reactFlowInstance])

  // Handle scroll to bottom
  const handleScrollToBottom = useCallback(() => {
    if (reactFlowInstance && nodes.length > 0) {
      try {
        // Find the lowest node on the canvas
        const lowestNode = [...nodes].sort((a, b) => b.position.y - a.position.y)[0]

        if (lowestNode && lowestNode.position) {
          // Get current viewport
          const viewport = reactFlowInstance.getViewport()
          if (!viewport) return

          // Scroll to the lowest node with some padding
          reactFlowInstance.setViewport(
            {
              x: viewport.x,
              y: -lowestNode.position.y + 100,
              zoom: viewport.zoom,
            },
            { duration: 800 },
          )
        }
      } catch (error) {
        console.error("Error scrolling to bottom:", error)
      }
    }
  }, [reactFlowInstance, nodes])

  // Toggle wheel scrolling
  const toggleWheelEnabled = useCallback(() => {
    setWheelEnabled(!wheelEnabled)
    toast({
      title: wheelEnabled ? "Wheel Scrolling Disabled" : "Wheel Scrolling Enabled",
      description: wheelEnabled ? "Canvas will not respond to mouse wheel" : "You can now scroll with the mouse wheel",
    })
  }, [wheelEnabled, toast])

  // Monitor viewport changes to show/hide scroll button
  const onViewportChange = useCallback(
    (viewport: { x: number; y: number; zoom: number }) => {
      if (viewport) {
        setViewportY(viewport.y)

        // Show scroll button if there are nodes and we're not at the bottom
        if (nodes.length > 0) {
          setShowScrollButton(true)
        } else {
          setShowScrollButton(false)
        }
      }
    },
    [nodes],
  )

  // Auto-fit view on initial load and window resize
  useEffect(() => {
    const handleResize = () => {
      setTimeout(() => {
        if (reactFlowInstance) {
          reactFlowInstance.fitView({ padding: 0.2 })
        }
      }, 100)
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [reactFlowInstance])

  const handleSubscribeClick = useCallback(() => {
    setShowSubscriptionModal(true)
  }, [])

  // Mobile menu toggle
  const toggleMobileMenu = useCallback(() => {
    setShowMobileMenu(!showMobileMenu)
  }, [showMobileMenu])

  // Add this function to toggle performance mode
  const togglePerformanceMode = useCallback(() => {
    // In performance mode, disable some features to improve performance
    const isPerformanceMode = nodesDraggable
    setNodesDraggable(!isPerformanceMode)
    setNodesConnectable(!isPerformanceMode)
    setElementsSelectable(!isPerformanceMode)

    toast({
      title: isPerformanceMode ? "Performance Mode Enabled" : "Performance Mode Disabled",
      description: isPerformanceMode ? "Some features disabled to improve performance" : "All features enabled",
    })
  }, [nodesDraggable, toast])

  // First, let's add a new function to create utility button nodes
  // Add this function after the other node creation functions

  const createUtilityNodes = useCallback(() => {
    const buttonNodes = [
      {
        id: "utility-scroll-toggle",
        type: "utilityNode",
        position: { x: 50, y: 50 },
        data: {
          label: wheelEnabled ? "Disable Scroll" : "Enable Scroll",
          icon: "Scroll",
          onClick: toggleWheelEnabled,
          color: "slate",
        },
      },
      {
        id: "utility-performance",
        type: "utilityNode",
        position: { x: 200, y: 50 },
        data: {
          label: nodesDraggable ? "Performance Mode" : "Normal Mode",
          icon: "Zap",
          onClick: togglePerformanceMode,
          color: "amber",
        },
      },
      {
        id: "utility-debug",
        type: "utilityNode",
        position: { x: 350, y: 50 },
        data: {
          label: debugMode ? "Disable Debug" : "Enable Debug",
          icon: "Bug",
          onClick: toggleDebugMode,
          color: "rose",
        },
      },
    ]

    return buttonNodes
  }, [wheelEnabled, nodesDraggable, debugMode, toggleWheelEnabled, togglePerformanceMode, toggleDebugMode])

  // Create palette nodes for genetic traits, environment factors, and psychological traits
  const createPaletteNodes = useCallback(() => {
    const paletteNodes = []

    // Create genetic trait palette nodes
    geneticNodes.forEach((node, index) => {
      paletteNodes.push({
        id: `palette-genetic-${node.id}`,
        type: "paletteNode",
        position: { x: -250, y: 150 + index * 80 },
        data: {
          isPalette: true,
          nodeType: "geneticNode",
          type: "genetic",
          label: node.label,
          description: node.description,
          originalData: { ...node },
        },
        draggable: true,
      })
    })

    // Create environment factor palette nodes
    environmentNodes.forEach((node, index) => {
      paletteNodes.push({
        id: `palette-environment-${node.id}`,
        type: "paletteNode",
        position: { x: -250, y: 600 + index * 80 },
        data: {
          isPalette: true,
          nodeType: "environmentNode",
          type: "environment",
          label: node.label,
          description: node.description,
          originalData: { ...node },
        },
        draggable: true,
      })
    })

    // Create psychological trait palette nodes
    psychologicalNodes.forEach((node, index) => {
      paletteNodes.push({
        id: `palette-psychological-${node.id}`,
        type: "paletteNode",
        position: { x: -250, y: 1200 + index * 80 },
        data: {
          isPalette: true,
          nodeType: "psychologicalNode",
          type: "psychological",
          label: node.label,
          description: node.description,
          originalData: { ...node },
        },
        draggable: true,
      })
    })

    return paletteNodes
  }, [])

  // Add this effect to create utility nodes and palette nodes on initial load
  useEffect(() => {
    if (reactFlowInstance) {
      const utilityNodes = createUtilityNodes()
      const paletteNodes = createPaletteNodes()
      \
      setNodes([..., ...paletteNodes])

      // Fit view after adding nodes
      setTimeout(() =>
      if (reactFlowInstance) {
        reactFlowInstance.fitView({ padding: 0.2 })
      }
      , 100)
    }
  }, [reactFlowInstance, createUtilityNodes, createPaletteNodes])

  // Add this effect to update utility nodes when their state changes
  useEffect(() => {
    if (reactFlowInstance) {
      const utilityNodes = createUtilityNodes()

      // Keep all nodes except utility nodes, then add the updated utility nodes
      setNodes((nodes) => {
        const nonUtilityNodes = nodes.filter((node) => !node.id.startsWith("utility-"))
        return [...nonUtilityNodes, ...utilityNodes]
      })
    }
  }, [wheelEnabled, nodesDraggable, debugMode, createUtilityNodes])

  // Create category headers for the palette
  const createCategoryHeaders = useCallback(() => {
    return [
      {
        id: "header-genetic",
        type: "utilityNode",
        position: { x: -250, y: 100 },
        data: {
          label: "Genetic Traits",
          icon: "Dna",
          color: "purple",
        },
        draggable: false,
      },
      {
        id: "header-environment",
        type: "utilityNode",
        position: { x: -250, y: 550 },
        data: {
          label: "Environment Factors",
          icon: "Globe",
          color: "green",
        },
        draggable: false,
      },
      {
        id: "header-psychological",
        type: "utilityNode",
        position: { x: -250, y: 1150 },
        data: {
          label: "Psychological Traits",
          icon: "Brain",
          color: "pink",
        },
        draggable: false,
      },
    ]
  }, [])

  // Add category headers to initial nodes
  useEffect(() => {
    if (reactFlowInstance) {
      const headers = createCategoryHeaders()

      setNodes((nodes) => {
        // Filter out any existing headers
        const noHeaders = nodes.filter((node) => !node.id.startsWith("header-"))
        return [...noHeaders, ...headers]
      })
    }
  }, [reactFlowInstance, createCategoryHeaders])

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={onInit}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onMove={onViewportChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.2}
          maxZoom={1.5}
          defaultEdgeOptions={{
            animated: true,
            style: { stroke: "url(#edge-gradient)", strokeWidth: 2 },
            type: "smoothstep", // Smoother connections
          }}
          connectionLineType={ConnectionLineType.SmoothStep} // Smoother connection lines while dragging
          connectionLineStyle={{ stroke: "url(#edge-gradient)", strokeWidth: 2 }}
          panOnScroll={wheelEnabled}
          zoomOnScroll={false}
          panOnDrag={true}
          snapToGrid={true} // Enable grid snapping for smoother positioning
          snapGrid={[15, 15]} // Grid size for snapping
          nodesDraggable={nodesDraggable}
          nodesConnectable={nodesConnectable}
          elementsSelectable={elementsSelectable}
          touchZoomFactor={1.5} // Better touch zoom for mobile
          zoomOnDoubleClick={true} // Enable double-click to zoom
        >
          <svg width="0" height="0">
            <defs>
              <linearGradient id="edge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
          <Background color="#8b5cf6" gap={16} size={1} variant="dots" />
          <Controls showInteractive={!isMobile} /> {/* Simplified controls for mobile */}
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
                case "paletteNode":
                  if (node.data.type === "genetic") return "#8b5cf6"
                  if (node.data.type === "environment") return "#10b981"
                  if (node.data.type === "psychological") return "#ec4899"
                  return "#64748b"
                default:
                  return "#64748b"
              }
            }}
            maskColor="rgba(15, 23, 42, 0.7)"
            className={isMobile ? "hidden" : "block"} // Hide minimap on mobile
          />
          {/* Mobile controls - simplified and touch-friendly */}
          {isMobile && (
            <Panel position="top-right" className="flex gap-2 mt-3 mr-3">
              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-black/60 border-purple-500/30 hover:bg-slate-800 w-10 h-10 rounded-full shadow-lg"
                  >
                    <Menu className="w-5 h-5 text-white" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="bg-slate-900 border-slate-700 p-4 overflow-y-auto">
                  <div className="flex flex-col gap-4 mt-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-white">GenomeCraft</h2>
                        <p className="text-xs text-gray-400">DNA Life Simulator</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between bg-black/30 rounded-lg p-3 border border-purple-500/20">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 flex items-center justify-center text-sm font-bold text-white">
                          {userLevel}
                        </div>
                        <div>
                          <p className="text-xs text-gray-400">Level</p>
                          <div className="w-20 h-1.5 bg-slate-800 rounded-full mt-1">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full"
                              style={{ width: `${(userXp / (userLevel * 100)) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Coins className="w-5 h-5 text-yellow-400" />
                        <span className="text-lg font-medium text-white">{userCoins}</span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium text-purple-400 uppercase tracking-wider mb-2 px-1">
                          Game Actions
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            variant="outline"
                            className="justify-start bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                            onClick={() => {
                              setShowTemplates(true)
                              setShowMobileMenu(false)
                            }}
                          >
                            <Zap className="w-4 h-4 mr-2 text-yellow-400" />
                            <span>Templates</span>
                          </Button>
                          <Button
                            variant="outline"
                            className="justify-start bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                            onClick={() => {
                              addOutcomeNodes()
                              setShowMobileMenu(false)
                            }}
                          >
                            <Lightbulb className="w-4 h-4 mr-2 text-amber-400" />
                            <span>Add Outcomes</span>
                          </Button>
                          <Button
                            className="justify-start bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 col-span-2"
                            onClick={() => {
                              generateLifeSummary()
                              setShowMobileMenu(false)
                            }}
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            <span>Generate Life</span>
                          </Button>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-purple-400 uppercase tracking-wider mb-2 px-1">
                          Features
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            variant="outline"
                            className="justify-start bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                            onClick={() => {
                              setShowAchievements(true)
                              setShowMobileMenu(false)
                            }}
                          >
                            <Trophy className="w-4 h-4 mr-2 text-yellow-400" />
                            <span>Achievements</span>
                          </Button>
                          <Button
                            variant="outline"
                            className="justify-start bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                            onClick={() => {
                              setShowShop(true)
                              setShowMobileMenu(false)
                            }}
                          >
                            <Gift className="w-4 h-4 mr-2 text-pink-400" />
                            <span>Shop</span>
                          </Button>
                          <Button
                            variant="outline"
                            className="justify-start bg-slate-800/70 border-slate-700 hover:bg-slate-700 col-span-2"
                            onClick={() => {
                              lifeData && setShowLifeSimulation(true)
                              setShowMobileMenu(false)
                            }}
                            disabled={!lifeData}
                          >
                            <User className="w-4 h-4 mr-2 text-cyan-400" />
                            <span>Simulate Life</span>
                          </Button>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-purple-400 uppercase tracking-wider mb-2 px-1">
                          Settings
                        </h3>
                        <div className="space-y-2">
                          <Button
                            className="w-full justify-start bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                            onClick={() => {
                              handleSubscribeClick()
                              setShowMobileMenu(false)
                            }}
                          >
                            <CreditCard className="w-4 h-4 mr-2" />
                            <span>Upgrade Account</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </Panel>
          )}
          {/* Welcome popup */}
          {showTips &&
            nodes.filter(
              (node) => !node.data?.isPalette && !node.id.startsWith("utility-") && !node.id.startsWith("header-"),
            ).length === 0 && (
              <Panel position="center" className="max-w-md">
                <div className="bg-black/80 backdrop-blur-md p-6 rounded-lg border border-purple-500/30 shadow-xl">
                  <div className="flex flex-col items-center text-center">
                    <HelpCircle className="w-6 h-6 mb-2 text-purple-500" />
                    <h2 className="text-xl font-bold text-white mb-2">Welcome to GENOMECRAFT</h2>
                  </div>
                  <p className="text-purple-300 mb-4">
                    Create unique lives by combining genetic traits, environmental factors, and psychological elements.
                  </p>
                  <ul className="space-y-3 text-sm text-slate-300 mb-4">
                    <li className="flex items-start gap-2">
                      <Dna className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                      <span>Click on traits from the left palette to add them to your DNA blueprint</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Globe className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>Add environmental factors that shape development</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Brain className="w-4 h-4 text-pink-400 mt-0.5 flex-shrink-0" />
                      <span>Include psychological traits that develop from genetics and environment</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                      <span>Connect nodes by dragging from one handle to another</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                      <span>Generate a life story based on your DNA blueprint</span>
                    </li>
                  </ul>
                  <Button
                    className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                    onClick={() => setShowTips(false)}
                  >
                    Start Creating
                  </Button>
                </div>
              </Panel>
            )}
          {/* Debug panel */}
          {debugMode && (
            <Panel position="bottom-left" className="bg-black/80 p-2 rounded text-xs text-white">
              <div>
                Nodes:{" "}
                {
                  nodes.filter((n) => !n.data?.isPalette && !n.id.startsWith("utility-") && !n.id.startsWith("header-"))
                    .length
                }{" "}
                | Edges: {edges.length}
              </div>
              <div>
                Viewport: x={viewportY.toFixed(2)} y={viewportY.toFixed(2)}
              </div>
              <div>
                Mobile: {isMobile ? "Yes" : "No"} | Wheel: {wheelEnabled ? "Enabled" : "Disabled"}
              </div>
              <div>Performance: {nodesDraggable ? "Normal" : "Performance Mode"}</div>
            </Panel>
          )}
        </ReactFlow>
      </div>

      {showSummary && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-black/90 border border-purple-500/30 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-1">{lifeData.name}</h2>
              <div className="flex items-center gap-2 text-sm text-slate-300 mb-4">
                <span>Age {lifeData.age}</span>
                <span>•</span>
                <span>{lifeData.location}</span>
                <span>•</span>
                <span>{lifeData.career}</span>
              </div>

              <div className="space-y-4 mb-6">{/* Life metrics would go here */}</div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                  onClick={() => setShowSummary(false)}
                >
                  Back to Editor
                </Button>
                <Button
                  className="flex-1 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                  onClick={startLifeSimulation}
                >
                  Simulate Life
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showTemplates && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-black/90 border border-purple-500/30 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-4">DNA Templates</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">{/* Template options would go here */}</div>

              <Button
                variant="outline"
                className="w-full bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                onClick={() => setShowTemplates(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {showShop && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-black/90 border border-purple-500/30 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-4">DNA Shop</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">{/* Shop items would go here */}</div>

              <Button
                variant="outline"
                className="w-full bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                onClick={() => setShowShop(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {showAchievements && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-black/90 border border-purple-500/30 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-4">Achievements</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">{/* Achievements would go here */}</div>

              <Button
                variant="outline"
                className="w-full bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                onClick={() => setShowAchievements(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {showLifeSimulation && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-black/90 border border-purple-500/30 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-4">Life Simulation</h2>

              <div className="space-y-4 mb-6">{/* Life simulation content would go here */}</div>

              <Button
                variant="outline"
                className="w-full bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                onClick={() => setShowLifeSimulation(false)}
              >
                Back to Editor
              </Button>
            </div>
          </div>
        </div>
      )}

      {showSubscriptionModal && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-black/90 border border-purple-500/30 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-4">Upgrade Your Account</h2>

              <div className="space-y-4 mb-6">{/* Subscription options would go here */}</div>

              <Button
                variant="outline"
                className="w-full bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                onClick={() => setShowSubscriptionModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {showConfetti && <Confetti />}
    </div>
  )
}
