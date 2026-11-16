"use client"

import { useState } from "react"
import { X, Plus, Dna, TreePine, Brain, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { motion } from "framer-motion"

interface NodeSidebarProps {
  onClose: () => void
  onAddNode: (nodeType: string, nodeData: any) => void
}

const geneticTraits = [
  { id: "iq", label: "Intelligence", description: "Cognitive ability and problem-solving skills", value: 70 },
  { id: "creativity", label: "Creativity", description: "Artistic and innovative thinking", value: 60 },
  { id: "empathy", label: "Empathy", description: "Ability to understand others' emotions", value: 75 },
  { id: "risk-taking", label: "Risk-taking", description: "Tendency to take risks", value: 50 },
  { id: "mental-health", label: "Mental Health", description: "Genetic predisposition to mental health", value: 80 },
]

const environmentalFactors = [
  {
    id: "family-wealth",
    label: "Family Wealth",
    description: "Economic status of family",
    type: "select",
    options: ["Low", "Middle", "High"],
    value: "Middle",
  },
  {
    id: "school-quality",
    label: "School Quality",
    description: "Quality of education received",
    type: "select",
    options: ["Public", "Private", "Elite", "Homeschool"],
    value: "Public",
  },
  {
    id: "parent-type",
    label: "Parent Type",
    description: "Parenting style experienced",
    type: "select",
    options: ["Supportive", "Neglectful", "Abusive", "Overprotective"],
    value: "Supportive",
  },
  {
    id: "bullying",
    label: "Bullying Experience",
    description: "Experience of bullying during school years",
    type: "toggle",
    value: "No",
  },
  {
    id: "social-media",
    label: "Social Media Exposure",
    description: "Level of social media influence",
    value: 50,
  },
]

const psychologicalTraits = [
  { id: "self-esteem", label: "Self-esteem", description: "Level of self-worth", value: 70 },
  { id: "ambition", label: "Ambition", description: "Drive to achieve goals", value: 60 },
  {
    id: "attachment",
    label: "Attachment Style",
    description: "Pattern of relating to others",
    type: "select",
    options: ["Secure", "Anxious", "Avoidant", "Disorganized"],
    value: "Secure",
  },
  {
    id: "coping",
    label: "Coping Mechanisms",
    description: "Methods of handling stress",
    type: "select",
    options: ["Healthy", "Avoidant", "Destructive", "Mixed"],
    value: "Healthy",
  },
]

export default function NodeSidebar({ onClose, onAddNode }: NodeSidebarProps) {
  const [activeTab, setActiveTab] = useState("genetic")

  const handleAddNode = (nodeType: string, data: any) => {
    onAddNode(nodeType, data)
  }

  return (
    <motion.div
      className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-purple-500/30 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-4 border-b border-purple-500/20 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-white">Add Node</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800/50">
            <X className="w-5 h-5" />
          </button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <span className="hidden sm:inline">…</span>
          <TabsList className="grid w-full grid-cols-4 mx-4 bg-slate-800/50 m-4 mb-0">
          <span className="hidden sm:inline">…</span>
            <TabsTrigger value="genetic" className="flex items-center gap-2">
              <span className="hidden sm:inline">…</span>
              <Dna className="w-4 h-4" />
              Genetic
            </TabsTrigger>
            <span className="hidden sm:inline">…</span>
            <TabsTrigger value="environment" className="flex items-center gap-2">
              <span className="hidden sm:inline">…</span>
              <TreePine className="w-4 h-4" />
              Environment
            </TabsTrigger>
            <span className="hidden sm:inline">…</span>
            <TabsTrigger value="psychological" className="flex items-center gap-2">
              <span className="hidden sm:inline">…</span>
              <Brain className="w-4 h-4" />
              Psychology
            </TabsTrigger>
            <span className="hidden sm:inline">…</span>
            <TabsTrigger value="outcome" className="flex items-center gap-2">
              <span className="hidden sm:inline">…</span>
              <Target className="w-4 h-4" />
              Outcome
            </TabsTrigger>
            <span className="hidden sm:inline">…</span>
          </TabsList>
          <span className="hidden sm:inline">…</span>

          <div className="flex-1 overflow-y-auto p-4">
            <TabsContent value="genetic" className="space-y-3 mt-0">
              <span className="hidden sm:inline">…</span>
              {geneticTraits.map((trait) => (
                <div
                  key={trait.id}
                  className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-white font-medium">{trait.label}</h3>
                    <Button
                      size="sm"
                      onClick={() => handleAddNode("geneticNode", trait)}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-slate-300 mb-2">{trait.description}</p>
                  <div className="text-xs text-purple-400">Default: {trait.value}%</div>
                </div>
              ))}
            </TabsContent>
            <span className="hidden sm:inline">…</span>

            <TabsContent value="environment" className="space-y-3 mt-0">
              <span className="hidden sm:inline">…</span>
              {environmentalFactors.map((factor) => (
                <div
                  key={factor.id}
                  className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-white font-medium">{factor.label}</h3>
                    <Button
                      size="sm"
                      onClick={() => handleAddNode("environmentNode", factor)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-slate-300 mb-2">{factor.description}</p>
                  <div className="text-xs text-green-400">
                    Default: {typeof factor.value === "number" ? `${factor.value}%` : factor.value}
                  </div>
                </div>
              ))}
            </TabsContent>
            <span className="hidden sm:inline">…</span>

            <TabsContent value="psychological" className="space-y-3 mt-0">
              <span className="hidden sm:inline">…</span>
              {psychologicalTraits.map((trait) => (
                <div
                  key={trait.id}
                  className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-white font-medium">{trait.label}</h3>
                    <Button
                      size="sm"
                      onClick={() => handleAddNode("psychologicalNode", trait)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-slate-300 mb-2">{trait.description}</p>
                  <div className="text-xs text-blue-400">
                    Default: {typeof trait.value === "number" ? `${trait.value}%` : trait.value}
                  </div>
                </div>
              ))}
            </TabsContent>
            <span className="hidden sm:inline">…</span>

            <TabsContent value="outcome" className="space-y-3 mt-0">
              <span className="hidden sm:inline">…</span>
              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white font-medium">Career Outcome</h3>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleAddNode("outcomeNode", {
                        id: "career",
                        label: "Career Outcome",
                        category: "career",
                      })
                    }
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-slate-300">Professional success and career satisfaction</p>
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white font-medium">Relationship Outcome</h3>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleAddNode("outcomeNode", {
                        id: "relationship",
                        label: "Relationship Outcome",
                        category: "relationship",
                      })
                    }
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-slate-300">Quality of personal relationships and social connections</p>
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white font-medium">Mental Health Outcome</h3>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleAddNode("outcomeNode", {
                        id: "mental-health",
                        label: "Mental Health Outcome",
                        category: "mentalHealth",
                      })
                    }
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-slate-300">Overall psychological well-being and mental health</p>
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white font-medium">Life Satisfaction</h3>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleAddNode("outcomeNode", {
                        id: "satisfaction",
                        label: "Life Satisfaction",
                        category: "satisfaction",
                      })
                    }
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-slate-300">Overall happiness and life fulfillment</p>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </motion.div>
    </motion.div>
  )
}
