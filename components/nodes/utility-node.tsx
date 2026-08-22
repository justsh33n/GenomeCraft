"use client"

import type React from "react"

import type { NodeProps } from "reactflow"
import { motion } from "framer-motion"
import { Scroll, Zap, Bug, MousePointer, Settings } from "lucide-react"

// Map of icon names to components
const iconMap: Record<string, React.ElementType> = {
  Scroll,
  Zap,
  Bug,
  MousePointer,
  Settings,
}

export default function UtilityNode({ data }: NodeProps) {
  const Icon = iconMap[data.icon] || Settings
  const colorClass = getColorClass(data.color || "slate")

  return (
    <motion.div
      className={`px-3 py-2 rounded-lg ${colorClass} shadow-lg min-w-[120px] border border-${data.color || "slate"}-500/50`}
      whileHover={{ y: -2, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={data.onClick}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-white" />
        <span className="text-sm font-medium text-white">{data.label}</span>
      </div>
    </motion.div>
  )
}

// Helper function to get the appropriate color class
function getColorClass(color: string): string {
  switch (color) {
    case "purple":
      return "bg-purple-900/80 hover:bg-purple-800/90"
    case "green":
      return "bg-green-900/80 hover:bg-green-800/90"
    case "pink":
      return "bg-pink-900/80 hover:bg-pink-800/90"
    case "amber":
      return "bg-amber-900/80 hover:bg-amber-800/90"
    case "rose":
      return "bg-rose-900/80 hover:bg-rose-800/90"
    case "blue":
      return "bg-blue-900/80 hover:bg-blue-800/90"
    case "cyan":
      return "bg-cyan-900/80 hover:bg-cyan-800/90"
    default:
      return "bg-slate-900/80 hover:bg-slate-800/90"
  }
}
