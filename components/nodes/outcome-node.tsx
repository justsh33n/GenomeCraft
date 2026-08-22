"use client"

import { useEffect, useState } from "react"
import { Handle, Position, type NodeProps, useNodes, useEdges } from "reactflow"
import { Target, Star } from "lucide-react"
import { motion } from "framer-motion"

export default function OutcomeNode({ data, isConnectable }: NodeProps) {
  const [outcome, setOutcome] = useState(data.outcome || "Calculating...")
  const [confidence, setConfidence] = useState(data.confidence || 0)
  const [isNew, setIsNew] = useState(true)
  const [isHighlighted, setIsHighlighted] = useState(false)
  const nodes = useNodes()
  const edges = useEdges()

  useEffect(() => {
    // Animation effect for new nodes
    const timer = setTimeout(() => setIsNew(false), 500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    // More sophisticated algorithm to calculate outcomes based on connected nodes
    const calculateOutcome = () => {
      try {
        // Find nodes that are connected to this outcome node
        const connectedEdges = edges.filter((edge) => edge.target === data.id)
        const connectedNodeIds = connectedEdges.map((edge) => edge.source)
        const connectedNodes = nodes.filter((node) => connectedNodeIds.includes(node.id))

        if (connectedNodes.length === 0) {
          setOutcome("Connect to factors")
          setConfidence(0)
          setIsHighlighted(false)
          return
        }

        // Calculate outcome based on node type and category
        let outcomeResult = ""
        let confidenceScore = Math.min(Math.floor((connectedNodes.length / 5) * 100), 95)

        // Get values from connected nodes
        const geneticNodes = connectedNodes.filter((node) => node.type === "geneticNode")
        const environmentNodes = connectedNodes.filter((node) => node.type === "environmentNode")
        const psychologicalNodes = connectedNodes.filter((node) => node.type === "psychologicalNode")

        // Calculate different outcomes based on the node category
        if (data.category === "career") {
          // Career outcomes based on intelligence, creativity, and ambition
          const intelligence = geneticNodes.find((n) => n.data.label === "IQ")?.data.value || 50
          const creativity = geneticNodes.find((n) => n.data.label === "Creativity")?.data.value || 50
          const ambition = psychologicalNodes.find((n) => n.data.label === "Ambition")?.data.value || 50

          const careerScore = (intelligence * 0.4 + creativity * 0.3 + ambition * 0.3) / 100

          if (careerScore > 0.8) {
            outcomeResult = intelligence > creativity ? "Executive Leadership" : "Creative Innovator"
            setIsHighlighted(true)
          } else if (careerScore > 0.6) {
            outcomeResult = "Successful Professional"
            setIsHighlighted(careerScore > 0.75)
          } else if (careerScore > 0.4) {
            outcomeResult = "Steady Career Path"
            setIsHighlighted(false)
          } else {
            outcomeResult = "Career Challenges"
            setIsHighlighted(false)
          }

          confidenceScore = Math.min(Math.round(careerScore * 100), 95)
        } else if (data.category === "relationship") {
          // Relationship outcomes based on empathy and attachment style
          const empathy = geneticNodes.find((n) => n.data.label === "Empathy Level")?.data.value || 50
          const attachment = psychologicalNodes.find((n) => n.data.label === "Attachment Style")?.data.value || "Secure"

          if (empathy > 70) {
            if (attachment === "Secure") {
              outcomeResult = "Deep & Fulfilling Bonds"
              setIsHighlighted(true)
            } else if (attachment === "Anxious") {
              outcomeResult = "Caring but Insecure"
              setIsHighlighted(false)
            } else {
              outcomeResult = "Empathetic but Guarded"
              setIsHighlighted(false)
            }
          } else if (empathy > 40) {
            if (attachment === "Secure") {
              outcomeResult = "Balanced Relationships"
              setIsHighlighted(empathy > 60)
            } else {
              outcomeResult = "Mixed Relationship Success"
              setIsHighlighted(false)
            }
          } else {
            outcomeResult = "Relationship Difficulties"
            setIsHighlighted(false)
          }

          confidenceScore = Math.min(
            Math.round(((empathy / 100) * 0.7 + (attachment === "Secure" ? 0.3 : 0.1)) * 100),
            95,
          )
        } else if (data.category === "mentalHealth") {
          // Mental health outcomes
          const mentalVulnerability =
            geneticNodes.find((n) => n.data.label === "Mental Health Vulnerability")?.data.value || 50
          const bullying = environmentNodes.find((n) => n.data.label === "Bullying")?.data.value === "Yes"
          const selfEsteem = psychologicalNodes.find((n) => n.data.label === "Self-esteem")?.data.value || 50

          const mentalHealthScore =
            ((100 - mentalVulnerability) * 0.4 + (bullying ? 30 : 70) * 0.3 + selfEsteem * 0.3) / 100

          if (mentalHealthScore > 0.8) {
            outcomeResult = "Exceptional Resilience"
            setIsHighlighted(true)
          } else if (mentalHealthScore > 0.6) {
            outcomeResult = "Generally Balanced"
            setIsHighlighted(mentalHealthScore > 0.75)
          } else if (mentalHealthScore > 0.4) {
            outcomeResult = "Occasional Struggles"
            setIsHighlighted(false)
          } else {
            outcomeResult = "Significant Challenges"
            setIsHighlighted(false)
          }

          confidenceScore = Math.min(Math.round(mentalHealthScore * 100), 95)
        } else if (data.category === "satisfaction") {
          // Overall life satisfaction
          const intelligence = geneticNodes.find((n) => n.data.label === "IQ")?.data.value || 50
          const creativity = geneticNodes.find((n) => n.data.label === "Creativity")?.data.value || 50
          const familyWealth = environmentNodes.find((n) => n.data.label === "Family Wealth")?.data.value || "Middle"
          const selfEsteem = psychologicalNodes.find((n) => n.data.label === "Self-esteem")?.data.value || 50

          const wealthFactor = familyWealth === "High" ? 80 : familyWealth === "Middle" ? 60 : 40

          const satisfactionScore =
            (intelligence * 0.2 + creativity * 0.2 + wealthFactor * 0.3 + selfEsteem * 0.3) / 100

          if (satisfactionScore > 0.8) {
            outcomeResult = "Extraordinary Fulfillment"
            setIsHighlighted(true)
          } else if (satisfactionScore > 0.6) {
            outcomeResult = "Content & Satisfied"
            setIsHighlighted(satisfactionScore > 0.75)
          } else if (satisfactionScore > 0.4) {
            outcomeResult = "Mixed Life Satisfaction"
            setIsHighlighted(false)
          } else {
            outcomeResult = "Seeking Greater Meaning"
            setIsHighlighted(false)
          }

          confidenceScore = Math.min(Math.round(satisfactionScore * 100), 95)
        } else {
          // Default outcome if category is not specified
          const options = ["Successful Path", "Balanced Journey", "Complex Life", "Challenging Path"]
          outcomeResult = options[Math.floor(Math.random() * options.length)]
        }

        setOutcome(outcomeResult)
        setConfidence(confidenceScore)
      } catch (error) {
        console.error("Error calculating outcome:", error)
        setOutcome("Calculation Error")
        setConfidence(0)
        setIsHighlighted(false)
      }
    }

    // Delay calculation to allow for animations and prevent excessive recalculations
    const timer = setTimeout(calculateOutcome, 500)
    return () => clearTimeout(timer)
  }, [nodes, edges, data])

  return (
    <motion.div
      initial={isNew ? { scale: 0.8, opacity: 0 } : false}
      animate={isNew ? { scale: 1, opacity: 1 } : false}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={`p-3 rounded-lg ${
        isHighlighted
          ? "bg-gradient-to-br from-rose-900 to-fuchsia-900 border border-fuchsia-400/70"
          : "bg-gradient-to-br from-rose-950 to-rose-900 border border-rose-500/70"
      } shadow-lg min-w-[200px] hover:shadow-rose-500/20 hover:border-rose-400/80 transition-all`}
      whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(244, 63, 94, 0.3)" }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-full bg-rose-900 flex items-center justify-center">
          {isHighlighted ? <Star className="w-4 h-4 text-yellow-400" /> : <Target className="w-4 h-4 text-rose-400" />}
        </div>
        <div className="text-sm font-medium text-rose-100">{data.label}</div>
      </div>

      <div className="space-y-3">
        <div
          className={`${
            isHighlighted
              ? "bg-fuchsia-900/30 border border-fuchsia-500/30"
              : "bg-rose-900/30 border border-rose-500/30"
          } p-2 rounded`}
        >
          <div className="text-xs text-rose-300 mb-1">Outcome:</div>
          <div className="text-sm font-medium text-white">{outcome}</div>
        </div>

        <div>
          <div className="flex justify-between text-xs text-rose-300 mb-1">
            <span>Confidence</span>
            <span>{confidence}%</span>
          </div>
          <div className="w-full bg-rose-900/30 rounded-full h-1.5">
            <div
              className={`${
                isHighlighted ? "bg-gradient-to-r from-rose-500 to-fuchsia-500" : "bg-rose-500"
              } h-1.5 rounded-full transition-all duration-500`}
              style={{ width: `${confidence}%` }}
            ></div>
          </div>
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        id="left"
        isConnectable={isConnectable}
        className={`w-3 h-3 ${
          isHighlighted ? "bg-fuchsia-500 border-2 border-fuchsia-900" : "bg-rose-500 border-2 border-rose-900"
        }`}
      />
    </motion.div>
  )
}
