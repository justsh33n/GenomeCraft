"use client"

import { useState, useEffect } from "react"
import { Handle, Position, type NodeProps } from "reactflow"
import { Dna } from "lucide-react"
import { Slider } from "@/components/ui/slider"
import { motion } from "framer-motion"

export default function GeneticNode({ data, isConnectable }: NodeProps) {
  const [value, setValue] = useState(data.value || 50)
  const [isNew, setIsNew] = useState(true)

  useEffect(() => {
    // Animation effect for new nodes
    const timer = setTimeout(() => setIsNew(false), 500)
    return () => clearTimeout(timer)
  }, [])

  const handleValueChange = (newValue: number[]) => {
    setValue(newValue[0])
    data.value = newValue[0]
  }

  const getValueLabel = (val: number) => {
    if (val < 33) return "Low"
    if (val < 66) return "Average"
    return "High"
  }

  return (
    <motion.div
      initial={isNew ? { scale: 0.8, opacity: 0 } : false}
      animate={isNew ? { scale: 1, opacity: 1 } : false}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="p-3 rounded-lg bg-gradient-to-br from-purple-950 to-purple-900 border border-purple-500/70 shadow-lg w-[260px] hover:shadow-purple-500/20 hover:border-purple-400/80 transition-all group"
      whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(139, 92, 246, 0.3)" }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-full bg-purple-900 flex items-center justify-center flex-shrink-0">
          <Dna className="w-4 h-4 text-purple-400" />
        </div>
        <div className="text-sm font-medium text-purple-100 leading-snug">{data.label}</div>
      </div>

      {data.description && (
        <p className="text-xs text-purple-300/80 mb-3 line-clamp-3 leading-relaxed" title={data.description}>
          {data.description}
        </p>
      )}

      <div className="space-y-2">
        <Slider value={[value]} min={0} max={100} step={1} onValueChange={handleValueChange} className="my-2" />
        <div className="flex justify-between text-xs text-purple-300/80">
          <span>Low</span>
          <span className="font-medium text-purple-100 px-2 py-0.5 bg-purple-800/50 rounded-full">
            {getValueLabel(value)}
          </span>
          <span>High</span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id="right"
        isConnectable={isConnectable}
        className="w-3 h-3 bg-purple-500 border-2 border-purple-900 transition-all duration-300 hover:w-4 hover:h-4 hover:bg-purple-400 hover:border-purple-800 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] group-hover:animate-pulse"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        isConnectable={isConnectable}
        className="w-3 h-3 bg-purple-500 border-2 border-purple-900 transition-all duration-300 hover:w-4 hover:h-4 hover:bg-purple-400 hover:border-purple-800 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] group-hover:animate-pulse"
      />
    </motion.div>
  )
}
