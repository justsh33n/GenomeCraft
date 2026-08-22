"use client"

import type { NodeProps } from "reactflow"
import { motion } from "framer-motion"
import { Dna, Globe, Brain } from "lucide-react"

export default function PaletteNode({ data }: NodeProps) {
  const { type, label, description, icon } = data

  // Determine styling based on node type
  const getNodeStyle = () => {
    switch (type) {
      case "genetic":
        return {
          bg: "bg-purple-900/80 hover:bg-purple-800/90",
          border: "border-purple-500/50",
          icon: <Dna className="w-4 h-4 text-purple-300" />,
          textColor: "text-purple-100",
        }
      case "environment":
        return {
          bg: "bg-green-900/80 hover:bg-green-800/90",
          border: "border-green-500/50",
          icon: <Globe className="w-4 h-4 text-green-300" />,
          textColor: "text-green-100",
        }
      case "psychological":
        return {
          bg: "bg-pink-900/80 hover:bg-pink-800/90",
          border: "border-pink-500/50",
          icon: <Brain className="w-4 h-4 text-pink-300" />,
          textColor: "text-pink-100",
        }
      default:
        return {
          bg: "bg-slate-900/80 hover:bg-slate-800/90",
          border: "border-slate-500/50",
          icon: <Dna className="w-4 h-4 text-slate-300" />,
          textColor: "text-slate-100",
        }
    }
  }

  const style = getNodeStyle()

  return (
    <motion.div
      className={`px-3 py-2 rounded-lg ${style.bg} shadow-lg min-w-[150px] border ${style.border}`}
      whileHover={{ y: -2, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      <div className="flex items-center gap-2">
        {style.icon}
        <span className={`text-sm font-medium ${style.textColor}`}>{label}</span>
      </div>
      {description && <p className="text-xs text-white/70 mt-1 line-clamp-1">{description}</p>}
    </motion.div>
  )
}
