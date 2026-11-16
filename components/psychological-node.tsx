"use client"

import { useState, useEffect } from "react"
import { Handle, Position, type NodeProps } from "reactflow"
import { Brain } from "lucide-react"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { motion } from "framer-motion"

export default function PsychologicalNode({ data, isConnectable }: NodeProps) {
  const [value, setValue] = useState(data.value || (data.options ? data.options[0] : 50))
  const [isNew, setIsNew] = useState(true)

  useEffect(() => {
    // Animation effect for new nodes
    const timer = setTimeout(() => setIsNew(false), 500)
    return () => clearTimeout(timer)
  }, [])

  const handleValueChange = (newValue: number[] | string) => {
    setValue(Array.isArray(newValue) ? newValue[0] : newValue)
    data.value = Array.isArray(newValue) ? newValue[0] : newValue
  }

  const getValueLabel = (val: number) => {
    if (val < 33) return "Low"
    if (val < 66) return "Moderate"
    return "High"
  }

  return (
    <motion.div
      initial={isNew ? { scale: 0.8, opacity: 0 } : false}
      animate={isNew ? { scale: 1, opacity: 1 } : false}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="p-3 rounded-lg bg-gradient-to-br from-pink-950 to-pink-900 border border-pink-500/70 shadow-lg w-[260px] hover:shadow-pink-500/20 hover:border-pink-400/80 transition-all"
      whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(236, 72, 153, 0.3)" }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-full bg-pink-900 flex items-center justify-center flex-shrink-0">
          <Brain className="w-4 h-4 text-pink-400" />
        </div>
        <div className="text-sm font-medium text-pink-100 leading-snug">{data.label}</div>
      </div>

      {data.description && (
        <p className="text-xs text-pink-300/80 mb-3 line-clamp-3 leading-relaxed" title={data.description}>
          {data.description}
        </p>
      )}

      <div className="space-y-2">
        {data.type === "select" ? (
          <Select value={value as string} onValueChange={handleValueChange}>
            <SelectTrigger className="w-full bg-pink-900/50 border-pink-700 text-pink-100 focus:ring-pink-500">
              <SelectValue placeholder="Select option" />
            </SelectTrigger>
            <SelectContent>
              {data.options?.map((option: string) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <>
            <Slider
              value={[value as number]}
              min={0}
              max={100}
              step={1}
              onValueChange={handleValueChange as (value: number[]) => void}
              className="my-2"
            />
            <div className="flex justify-between text-xs text-pink-300/80">
              <span>Low</span>
              <span className="font-medium text-pink-100 px-2 py-0.5 bg-pink-800/50 rounded-full">
                {getValueLabel(value as number)}
              </span>
              <span>High</span>
            </div>
          </>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id="right"
        isConnectable={isConnectable}
        className="w-3 h-3 bg-pink-500 border-2 border-pink-900"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        isConnectable={isConnectable}
        className="w-3 h-3 bg-pink-500 border-2 border-pink-900"
      />
    </motion.div>
  )
}
