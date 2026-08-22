"use client"

import { useState } from "react"
import { X, Download, Share2, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

interface SummaryPanelProps {
  onClose: () => void
  nodes: any[]
  outcomes: any[]
}

export default function SummaryPanel({ onClose, nodes, outcomes }: SummaryPanelProps) {
  const [activeTab, setActiveTab] = useState("overview")

  const geneticNodes = nodes.filter((node) => node.type === "geneticNode")
  const environmentNodes = nodes.filter((node) => node.type === "environmentNode")
  const psychologicalNodes = nodes.filter((node) => node.type === "psychologicalNode")

  const getImpactIcon = (value: number) => {
    if (value > 70) return <TrendingUp className="w-4 h-4 text-green-400" />
    if (value < 40) return <TrendingDown className="w-4 h-4 text-red-400" />
    return <Minus className="w-4 h-4 text-yellow-400" />
  }

  const getImpactColor = (value: number) => {
    if (value > 70) return "text-green-400"
    if (value < 40) return "text-red-400"
    return "text-yellow-400"
  }

  const handleExport = () => {
    const summaryData = {
      genetic: geneticNodes.map((node) => ({
        trait: node.data.label,
        value: node.data.value,
        description: node.data.description,
      })),
      environment: environmentNodes.map((node) => ({
        factor: node.data.label,
        value: node.data.value,
        description: node.data.description,
      })),
      psychological: psychologicalNodes.map((node) => ({
        trait: node.data.label,
        value: node.data.value,
        description: node.data.description,
      })),
      outcomes: outcomes,
    }

    const dataStr = JSON.stringify(summaryData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = "dna-simulation-summary.json"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <motion.div
      className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-purple-500/30 rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] flex flex-col"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-4 border-b border-purple-500/20 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-white">Life Simulation Summary</h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExport} className="bg-slate-800 border-slate-700">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700">
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800/50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex border-b border-purple-500/20">
          {["overview", "genetic", "environment", "psychological"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? "text-purple-400 border-b-2 border-purple-400" : "text-slate-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Key Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-800/50 p-4 rounded-lg">
                    <h4 className="text-purple-400 font-medium mb-2">Genetic Profile</h4>
                    <p className="text-sm text-slate-300">{geneticNodes.length} genetic factors analyzed</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-lg">
                    <h4 className="text-purple-400 font-medium mb-2">Environmental Factors</h4>
                    <p className="text-sm text-slate-300">{environmentNodes.length} environmental influences</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-lg">
                    <h4 className="text-purple-400 font-medium mb-2">Psychological Traits</h4>
                    <p className="text-sm text-slate-300">{psychologicalNodes.length} psychological factors</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Predicted Outcomes</h3>
                <div className="space-y-3">
                  {outcomes.map((outcome, index) => (
                    <div key={index} className="bg-slate-800/50 p-4 rounded-lg">
                      <div className="flex justify-between items-center">
                        <h4 className="text-white font-medium">{outcome.category}</h4>
                        <span className={`text-sm font-medium ${getImpactColor(outcome.score)}`}>{outcome.score}%</span>
                      </div>
                      <p className="text-sm text-slate-300 mt-1">{outcome.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "genetic" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Genetic Factors</h3>
              {geneticNodes.map((node, index) => (
                <div key={index} className="bg-slate-800/50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-white font-medium">{node.data.label}</h4>
                    <div className="flex items-center gap-2">
                      {getImpactIcon(node.data.value)}
                      <span className={`text-sm font-medium ${getImpactColor(node.data.value)}`}>
                        {node.data.value}%
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300">{node.data.description}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "environment" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Environmental Factors</h3>
              {environmentNodes.map((node, index) => (
                <div key={index} className="bg-slate-800/50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-white font-medium">{node.data.label}</h4>
                    <span className="text-sm text-purple-400 font-medium">
                      {typeof node.data.value === "number" ? `${node.data.value}%` : node.data.value}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">{node.data.description}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "psychological" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Psychological Traits</h3>
              {psychologicalNodes.map((node, index) => (
                <div key={index} className="bg-slate-800/50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-white font-medium">{node.data.label}</h4>
                    <div className="flex items-center gap-2">
                      {getImpactIcon(node.data.value)}
                      <span className={`text-sm font-medium ${getImpactColor(node.data.value)}`}>
                        {typeof node.data.value === "number" ? `${node.data.value}%` : node.data.value}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300">{node.data.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
