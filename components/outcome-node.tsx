"use client"

import { useEffect, useState } from "react"
import { Handle, Position, type NodeProps } from "reactflow"
import { Target, Star } from "lucide-react"
import { motion } from "framer-motion"

export default function OutcomeNode({ data, isConnectable }: NodeProps) {
  const [outcome, setOutcome] = useState(data.outcome || "Calculating...")
  const [confidence, setConfidence] = useState(data.confidence || 0)
  const [isNew, setIsNew] = useState(true)
  const [isHighlighted, setIsHighlighted] = useState(false)

  useEffect(() => {
    // Animation effect for new nodes
    const timer = setTimeout(() => setIsNew(false), 500)
    return () => clearTimeout(timer)
  }, [])

  // Simple static outcome for the fallback version
  useEffect(() => {
    const timer = setTimeout(() => {
      if (data.category === "career") {
        setOutcome("Successful Professional")
        setConfidence(75)
        setIsHighlighted(true)
      } else if (data.category === "relationship") {
        setOutcome("Balanced Relationships")
        setConfidence(65)
        setIsHighlighted(false)
      } else if (data.category === "mentalHealth") {
        setOutcome("Generally Balanced")
        setConfidence(70)
        setIsHighlighted(false)
      } else {
        setOutcome("Content & Satisfied")
        setConfidence(68)
        setIsHighlighted(false)
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [data.category])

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
