"use client"

import { useState, useEffect } from "react"
import { Handle, Position, type NodeProps } from "reactflow"
import { Globe } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { motion } from "framer-motion"

export default function EnvironmentNode({ data, isConnectable }: NodeProps) {
  const [value, setValue] = useState(data.value || data.options?.[0] || "Default")
  const [isNew, setIsNew] = useState(true)

  useEffect(() => {
    // Animation effect for new nodes
    const timer = setTimeout(() => setIsNew(false), 500)
    return () => clearTimeout(timer)
  }, [])

  const handleValueChange = (newValue: string) => {
    setValue(newValue)
    data.value = newValue
  }

  const handleToggleChange = (checked: boolean) => {
    const newValue = checked ? "Yes" : "No"
    setValue(newValue)
    data.value = newValue
  }

  return (
    <motion.div
      initial={isNew ? { scale: 0.8, opacity: 0 } : false}
      animate={isNew ? { scale: 1, opacity: 1 } : false}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="p-3 rounded-lg bg-gradient-to-br from-green-950 to-green-900 border border-green-500/70 shadow-lg w-[260px] hover:shadow-green-500/20 hover:border-green-400/80 transition-all"
      whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(16, 185, 129, 0.3)" }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-full bg-green-900 flex items-center justify-center flex-shrink-0">
          <Globe className="w-4 h-4 text-green-400" />
        </div>
        <div className="text-sm font-medium text-green-100 leading-snug">{data.label}</div>
      </div>

      {data.description && (
        <p className="text-xs text-green-300/80 mb-3 line-clamp-3 leading-relaxed" title={data.description}>
          {data.description}
        </p>
      )}

      <div className="space-y-2">
        {data.type === "toggle" ? (
          <div className="flex items-center justify-between">
            <Label htmlFor={`toggle-${data.id}`} className="text-xs text-green-300">
              {value === "Yes" ? "Enabled" : "Disabled"}
            </Label>
            <Switch
              id={`toggle-${data.id}`}
              checked={value === "Yes"}
              onCheckedChange={handleToggleChange}
              className="data-[state=checked]:bg-green-600"
            />
          </div>
        ) : (
          <Select value={value} onValueChange={handleValueChange}>
            <SelectTrigger className="w-full bg-green-900/50 border-green-700 text-green-100 focus:ring-green-500">
              <SelectValue placeholder="Select option" />
            </SelectTrigger>
            <SelectContent className="bg-green-900 border-green-700 text-green-100">
              {data.options?.map((option: string) => (
                <SelectItem key={option} value={option} className="focus:bg-green-800 focus:text-green-100">
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id="right"
        isConnectable={isConnectable}
        className="w-3 h-3 bg-green-500 border-2 border-green-900"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        isConnectable={isConnectable}
        className="w-3 h-3 bg-green-500 border-2 border-green-900"
      />
    </motion.div>
  )
}
