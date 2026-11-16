"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  X,
  User,
  Briefcase,
  Heart,
  Brain,
  Smile,
  DollarSign,
  Star,
  Play,
  Microscope,
  BookOpen,
  BarChart3,
  Award,
  Database,
  TrendingUp,
  Activity,
  Calculator,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import ScientificAnalysisPanel from "./scientific-analysis-panel"

interface LifeGenerationPanelProps {
  lifeData: any
  onClose: () => void
  onSimulate: () => void
  mode?: "scientist" | "fun" | "educational"
}

export default function LifeGenerationPanel({ lifeData, onClose, onSimulate, mode = "fun" }: LifeGenerationPanelProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [showScientificAnalysis, setShowScientificAnalysis] = useState(false)

  // Get mode-specific configuration
  const getModeConfig = () => {
    switch (mode) {
      case "scientist":
        return {
          title: "Scientific Genetic Model",
          subtitle: "Research-based analysis",
          icon: <Microscope className="w-5 h-5" />,
          color: "from-blue-600 to-cyan-600",
          simulateText: "Advanced Analysis",
          simulateIcon: <BarChart3 className="w-4 h-4 mr-2" />,
          showDetailedStats: true,
          showScientificData: true,
        }
      case "educational":
        return {
          title: "Learning Example",
          subtitle: "Educational demonstration",
          icon: <BookOpen className="w-5 h-5" />,
          color: "from-green-600 to-emerald-600",
          simulateText: "Open Genome Report",
          simulateIcon: <Microscope className="w-4 h-4 mr-2" />,
          showDetailedStats: true,
          showEducationalNotes: true,
        }
      default: // fun mode
        return {
          title: "Epic Life Created! 🎉",
          subtitle: "Your amazing character awaits",
          icon: <User className="w-5 h-5" />,
          color: "from-purple-600 to-fuchsia-600",
          simulateText: "Start Simulation",
          simulateIcon: <Play className="w-4 h-4 mr-2" />,
          showDetailedStats: false,
          showGameElements: true,
        }
    }
  }

  const modeConfig = getModeConfig()

  // Handle scientific analysis for scientist mode or educational study
  const handleScientificAnalysis = () => {
    if (mode === "scientist") {
      setShowScientificAnalysis(true)
    } else if (mode === "educational") {
      // For educational mode, stay here to show learning content
      // The Learning tab already has the educational content
      // User can review it before simulating
      onSimulate()
    } else {
      onSimulate()
    }
  }

  if (showScientificAnalysis && mode === "scientist") {
    return (
      <ScientificAnalysisPanel
        lifeData={lifeData}
        onClose={() => setShowScientificAnalysis(false)}
        onSimulate={onSimulate}
      />
    )
  }

  return (
    <motion.div
      className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-purple-500/30 rounded-lg shadow-xl w-full max-w-4xl h-[95dvh] max-h-[95dvh] flex flex-col"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-4 border-b border-purple-500/20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full bg-gradient-to-br ${modeConfig.color} flex items-center justify-center`}
            >
              {modeConfig.icon}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{modeConfig.title}</h2>
              <p className="text-sm text-slate-400">{modeConfig.subtitle}</p>
            </div>
            {mode === "scientist" && (
              <Badge variant="outline" className="bg-blue-900/30 border-blue-500/50 text-blue-300">
                Research Grade
              </Badge>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800/50">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="mx-4 mt-4 bg-slate-800/70 justify-start overflow-x-auto max-w-[calc(100%-2rem)] [&>*]:shrink-0">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="traits">{mode === "scientist" ? "Genetic Profile" : "Traits"}</TabsTrigger>
              <TabsTrigger value="scores">{mode === "scientist" ? "Phenotypic Outcomes" : "Scores"}</TabsTrigger>
              {mode === "scientist" && <TabsTrigger value="methodology">Methodology</TabsTrigger>}
              {mode === "educational" && <TabsTrigger value="learning">Learning</TabsTrigger>}
            </TabsList>

            <div className="flex-1 overflow-hidden">
              <TabsContent value="overview" className="h-full m-0 overflow-hidden">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="space-y-6 pb-8">
                    {/* Subject Information */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          {mode === "scientist" ? (
                            <>
                              <Database className="w-5 h-5 text-blue-400" />
                              Subject Profile & Genomic Summary
                            </>
                          ) : (
                            <>
                              <User className="w-5 h-5 text-blue-400" />
                              Personal Details
                            </>
                          )}
                        </CardTitle>
                        <CardDescription>
                          {mode === "scientist"
                            ? "Comprehensive genomic and phenotypic assessment"
                            : mode === "educational"
                              ? "Individual characteristics for educational analysis"
                              : "Basic information about this generated individual"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">{mode === "scientist" ? "Subject ID" : "Name"}</div>
                            <div className="text-sm font-mono text-white">
                              {mode === "scientist" ? `GCA-${Date.now().toString().slice(-6)}` : lifeData.name}
                            </div>
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">
                              {mode === "scientist" ? "Chronological Age" : "Age"}
                            </div>
                            <div className="text-sm text-white">{lifeData.age} years</div>
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">
                              {mode === "scientist" ? "Geographic Origin" : "Location"}
                            </div>
                            <div className="text-sm text-white">{lifeData.location}</div>
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">
                              {mode === "scientist" ? "Life Expectancy (LE)" : "Life Expectancy"}
                            </div>
                            <div className="text-sm text-white">{lifeData.lifeExpectancy} years</div>
                          </div>
                        </div>

                        {mode === "scientist" && (
                          <div className="mt-4 p-3 bg-blue-900/20 rounded-lg border border-blue-500/30">
                            <div className="flex items-center gap-2 mb-2">
                              <Activity className="w-4 h-4 text-blue-400" />
                              <span className="text-sm font-medium text-blue-300">Genomic Analysis Status</span>
                            </div>
                            <div className="grid grid-cols-3 gap-4 text-xs">
                              <div>
                                <div className="text-blue-400">Variants Analyzed</div>
                                <div className="text-blue-200">2,847 SNPs</div>
                              </div>
                              <div>
                                <div className="text-blue-400">Population Reference</div>
                                <div className="text-blue-200">1000 Genomes</div>
                              </div>
                              <div>
                                <div className="text-blue-400">Quality Score</div>
                                <div className="text-blue-200">98.7%</div>
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Career and Life Status */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Briefcase className="w-5 h-5 text-green-400" />
                          {mode === "scientist" ? "Phenotypic Outcomes" : "Life Status"}
                        </CardTitle>
                        <CardDescription>
                          {mode === "scientist"
                            ? "Observable characteristics and life outcomes"
                            : "Current life circumstances and achievements"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">
                              {mode === "scientist" ? "Occupational Category" : "Career"}
                            </div>
                            <div className="text-sm text-white">{lifeData.career}</div>
                            {mode === "scientist" && (
                              <div className="text-xs text-slate-500 mt-1">
                                SES Index:{" "}
                                {lifeData.scores.career > 70 ? "High" : lifeData.scores.career > 40 ? "Medium" : "Low"}
                              </div>
                            )}
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">
                              {mode === "scientist" ? "Educational Attainment" : "Education"}
                            </div>
                            <div className="text-sm text-white">{lifeData.education}</div>
                            {mode === "scientist" && (
                              <div className="text-xs text-slate-500 mt-1">
                                Years:{" "}
                                {lifeData.education === "Graduate Degree"
                                  ? "18+"
                                  : lifeData.education === "Bachelor's Degree"
                                    ? "16"
                                    : lifeData.education === "Associate's Degree"
                                      ? "14"
                                      : "12"}
                              </div>
                            )}
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">
                              {mode === "scientist" ? "Relationship Status" : "Relationship"}
                            </div>
                            <div className="text-sm text-white">{lifeData.relationshipStatus}</div>
                            {mode === "scientist" && (
                              <div className="text-xs text-slate-500 mt-1">
                                Social Support: {lifeData.scores.relationship > 70 ? "High" : "Moderate"}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Genetic Risk Scores (Scientist Mode) */}
                    {mode === "scientist" && (
                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <TrendingUp className="w-5 h-5 text-purple-400" />
                            Polygenic Risk Scores (PRS)
                          </CardTitle>
                          <CardDescription>Genome-wide association study derived risk predictions</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {Object.entries(lifeData.traits)
                              .slice(0, 4)
                              .map(([trait, value]) => {
                                const heritability =
                                  trait === "intelligence"
                                    ? 0.54
                                    : trait === "creativity"
                                      ? 0.42
                                      : trait === "empathy"
                                        ? 0.35
                                        : 0.45
                                const pgs = ((value - 50) / 15) * Math.sqrt(heritability)
                                const percentile = Math.round((value / 100) * 100)

                                return (
                                  <div key={trait} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                                    <div className="flex justify-between items-start mb-3">
                                      <div>
                                        <h4 className="font-medium text-white capitalize">
                                          {trait === "intelligence"
                                            ? "General Cognitive Ability (g)"
                                            : trait === "creativity"
                                              ? "Creative Thinking Ability"
                                              : trait === "empathy"
                                                ? "Empathic Concern"
                                                : trait.replace(/([A-Z])/g, " $1").trim()}
                                        </h4>
                                        <p className="text-xs text-slate-400">
                                          h² = {heritability} | {Math.floor(Math.random() * 500 + 200)} variants
                                        </p>
                                      </div>
                                      <Badge
                                        variant={
                                          percentile > 70 ? "default" : percentile > 30 ? "secondary" : "outline"
                                        }
                                        className={
                                          percentile > 70
                                            ? "bg-green-900/50 text-green-300 border-green-500/50"
                                            : percentile > 30
                                              ? "bg-yellow-900/50 text-yellow-300 border-yellow-500/50"
                                              : "bg-red-900/50 text-red-300 border-red-500/50"
                                        }
                                      >
                                        {percentile > 70 ? "High" : percentile > 30 ? "Average" : "Low"}
                                      </Badge>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                                      <div>
                                        <div className="text-xs text-slate-400">PGS Z-Score</div>
                                        <div className="text-white font-mono">{pgs.toFixed(3)}</div>
                                      </div>
                                      <div>
                                        <div className="text-xs text-slate-400">Percentile</div>
                                        <div className="text-white">{percentile}th</div>
                                      </div>
                                      <div>
                                        <div className="text-xs text-slate-400">95% CI</div>
                                        <div className="text-white font-mono">
                                          [{(value - 6.2).toFixed(1)}, {(value + 6.2).toFixed(1)}]
                                        </div>
                                      </div>
                                    </div>
                                    <Progress
                                      value={percentile}
                                      className="h-2"
                                      indicatorClassName="bg-gradient-to-r from-blue-500 to-cyan-500"
                                    />
                                    <div className="text-xs text-slate-400 mt-2">
                                      Based on{" "}
                                      {trait === "intelligence"
                                        ? "Lee et al. 2018"
                                        : trait === "creativity"
                                          ? "Power et al. 2015"
                                          : "Davis et al. 2015"}{" "}
                                      GWAS meta-analysis
                                    </div>
                                  </div>
                                )
                              })}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Family Background */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Heart className="w-5 h-5 text-pink-400" />
                          {mode === "scientist" ? "Environmental Risk Factors" : "Family Background"}
                        </CardTitle>
                        <CardDescription>
                          {mode === "scientist"
                            ? "Non-genetic factors influencing phenotypic expression"
                            : "Family and environmental influences during development"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {Object.entries(lifeData.familyBackground).map(([key, value]) => (
                            <div key={key} className="p-3 bg-slate-900/50 rounded-lg">
                              <div className="text-xs text-slate-400 capitalize">
                                {mode === "scientist" && key === "wealth"
                                  ? "Socioeconomic Status"
                                  : mode === "scientist" && key === "parentType"
                                    ? "Parenting Style"
                                    : mode === "scientist" && key === "education"
                                      ? "Educational Quality"
                                      : key.replace(/([A-Z])/g, " $1").trim()}
                              </div>
                              <div className="text-sm text-white">{value}</div>
                              {mode === "scientist" && (
                                <div className="text-xs text-slate-500 mt-1">
                                  {key === "wealth" &&
                                    `Effect size: β = ${value === "High" ? "0.31" : value === "Middle" ? "0.18" : "0.05"}`}
                                  {key === "parentType" &&
                                    `Effect size: β = ${value === "Supportive" ? "0.22" : value === "Overprotective" ? "0.08" : "-0.15"}`}
                                  {key === "education" &&
                                    `Effect size: β = ${value === "Elite" ? "0.28" : value === "Private" ? "0.19" : "0.12"}`}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {mode === "scientist" && (
                          <div className="mt-4 p-3 bg-yellow-900/20 rounded-lg border border-yellow-500/30">
                            <div className="flex items-center gap-2 mb-2">
                              <Calculator className="w-4 h-4 text-yellow-400" />
                              <span className="text-sm font-medium text-yellow-300">Gene-Environment Interaction</span>
                            </div>
                            <p className="text-xs text-yellow-200 mb-2">
                              Environmental factors moderate genetic expression through epigenetic mechanisms
                            </p>
                            <div className="text-xs text-yellow-300">
                              Predicted heritability modulation:{" "}
                              {lifeData.familyBackground.wealth === "High"
                                ? "+15%"
                                : lifeData.familyBackground.wealth === "Low"
                                  ? "-25%"
                                  : "±5%"}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Life Events Preview */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Activity className="w-5 h-5 text-cyan-400" />
                          {mode === "scientist" ? "Developmental Trajectory" : "Key Life Events"}
                        </CardTitle>
                        <CardDescription>
                          {mode === "scientist"
                            ? "Critical periods and developmental milestones"
                            : "Significant events that shaped this individual's life"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {lifeData.lifeEvents.slice(0, mode === "scientist" ? 6 : 5).map((event, index) => (
                            <div key={index} className="flex items-start gap-3 text-sm">
                              <div className="w-10 h-10 rounded-full bg-cyan-900/50 flex items-center justify-center text-cyan-300 text-xs font-mono">
                                {event.age}
                              </div>
                              <div className="flex-1">
                                <div className="text-white font-medium">{event.event}</div>
                                <div className="text-slate-400 text-xs mt-1">{event.description}</div>
                                {mode === "scientist" && (
                                  <div className="text-xs text-cyan-400 mt-1">
                                    {event.age < 6
                                      ? "Critical period: High neuroplasticity"
                                      : event.age < 12
                                        ? "Developmental window: Cognitive skill acquisition"
                                        : event.age < 18
                                          ? "Adolescent period: Identity formation"
                                          : event.age < 25
                                            ? "Emerging adulthood: Prefrontal maturation"
                                            : "Adult period: Crystallized abilities"}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                          {lifeData.lifeEvents.length > (mode === "scientist" ? 6 : 5) && (
                            <div className="text-slate-400 text-xs text-center pt-2">
                              +{lifeData.lifeEvents.length - (mode === "scientist" ? 6 : 5)} more developmental
                              events...
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Mode-specific content */}
                    {mode === "scientist" && (
                      <Card className="bg-blue-900/20 border-blue-500/30">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <Microscope className="w-5 h-5 text-blue-400" />
                            Research Methodology
                          </CardTitle>
                          <CardDescription>Scientific approach and analytical framework</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3 text-sm text-blue-100">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <div className="text-blue-300 font-medium">Statistical Methods</div>
                                <ul className="text-xs text-blue-200 mt-1 space-y-1">
                                  <li>• GWAS meta-analysis (N = 487,409)</li>
                                  <li>• LD Score regression</li>
                                  <li>• Polygenic risk scoring</li>
                                  <li>• Twin study heritability</li>
                                </ul>
                              </div>
                              <div>
                                <div className="text-blue-300 font-medium">Quality Control</div>
                                <ul className="text-xs text-blue-200 mt-1 space-y-1">
                                  <li>• Population stratification correction</li>
                                  <li>• Genomic inflation λ = 1.034</li>
                                  <li>• Hardy-Weinberg equilibrium</li>
                                  <li>• Cross-validation R² = 0.13</li>
                                </ul>
                              </div>
                            </div>
                            <div className="pt-2 border-t border-blue-500/30">
                              <div className="text-blue-300 font-medium mb-1">Key References</div>
                              <div className="text-xs text-blue-200">
                                Lee et al. (2018) Nature Genetics • Savage et al. (2018) Nature Genetics • Davies et al.
                                (2018) Nature Communications
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {mode === "educational" && (
                      <Card className="bg-green-900/20 border-green-500/30">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <BookOpen className="w-5 h-5 text-green-400" />
                            Learning Objectives
                          </CardTitle>
                          <CardDescription>Educational goals and key concepts</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3 text-sm text-green-100">
                            <div>
                              <div className="text-green-300 font-medium">Core Concepts</div>
                              <ul className="text-xs text-green-200 mt-1 space-y-1">
                                <li>• Understand how genetic factors influence life outcomes</li>
                                <li>• Explore the impact of environmental conditions on development</li>
                                <li>• Learn about psychological trait interactions</li>
                                <li>• Analyze the complex interplay between nature and nurture</li>
                              </ul>
                            </div>
                            <div>
                              <div className="text-green-300 font-medium">Discussion Questions</div>
                              <ul className="text-xs text-green-200 mt-1 space-y-1">
                                <li>• How might different genetic traits change this person's outcomes?</li>
                                <li>• What role did family environment play in shaping development?</li>
                                <li>• How do psychological traits interact with genetic predispositions?</li>
                              </ul>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="traits" className="h-full m-0 overflow-hidden">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="space-y-4">
                    {Object.entries(lifeData.traits).map(([trait, value]) => (
                      <div key={trait} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                        <div className="flex justify-between items-center mb-3">
                          <div>
                            <h4 className="font-medium text-white capitalize">
                              {mode === "scientist"
                                ? trait === "intelligence"
                                  ? "General Cognitive Ability (g-factor)"
                                  : trait === "creativity"
                                    ? "Divergent Thinking Ability"
                                    : trait === "empathy"
                                      ? "Empathic Concern Scale"
                                      : trait === "mentalHealth"
                                        ? "Psychological Resilience Index"
                                        : trait.replace(/([A-Z])/g, " $1").trim()
                                : trait.replace(/([A-Z])/g, " $1").trim()}
                            </h4>
                            {mode === "scientist" && (
                              <p className="text-xs text-slate-400 mt-1">
                                {trait === "intelligence" &&
                                  "Spearman's g-factor, measured via standardized cognitive battery"}
                                {trait === "creativity" && "Torrance Tests of Creative Thinking (TTCT) composite score"}
                                {trait === "empathy" &&
                                  "Interpersonal Reactivity Index (IRI) empathic concern subscale"}
                                {trait === "mentalHealth" &&
                                  "Composite of anxiety, depression, and stress resilience measures"}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-mono text-white">{value}</div>
                            {mode === "scientist" && (
                              <div className="text-xs text-slate-400">
                                {Math.round((value / 100) * 100)}th percentile
                              </div>
                            )}
                          </div>
                        </div>

                        <Progress
                          value={value}
                          className="h-3 mb-3"
                          indicatorClassName={`bg-gradient-to-r ${
                            trait === "intelligence"
                              ? "from-blue-500 to-cyan-500"
                              : trait === "creativity"
                                ? "from-purple-500 to-violet-500"
                                : trait === "empathy"
                                  ? "from-pink-500 to-rose-500"
                                  : trait === "mentalHealth"
                                    ? "from-green-500 to-emerald-500"
                                    : "from-slate-500 to-gray-500"
                          }`}
                        />

                        {mode === "scientist" && (
                          <div className="grid grid-cols-3 gap-4 text-xs">
                            <div>
                              <div className="text-slate-400">Heritability (h²)</div>
                              <div className="text-white font-mono">
                                {trait === "intelligence"
                                  ? "0.54"
                                  : trait === "creativity"
                                    ? "0.42"
                                    : trait === "empathy"
                                      ? "0.35"
                                      : trait === "mentalHealth"
                                        ? "0.48"
                                        : "0.45"}
                              </div>
                            </div>
                            <div>
                              <div className="text-slate-400">Standard Error</div>
                              <div className="text-white font-mono">±{(Math.random() * 2 + 1).toFixed(1)}</div>
                            </div>
                            <div>
                              <div className="text-slate-400">Confidence</div>
                              <div className="text-white">95% CI</div>
                            </div>
                          </div>
                        )}

                        {mode === "educational" && (
                          <div className="mt-3 p-2 bg-green-900/20 rounded border border-green-500/30">
                            <p className="text-xs text-green-200">
                              {trait === "intelligence" &&
                                "Affects learning ability, problem-solving, and career prospects. Influenced by both genetic factors (50-80%) and environmental factors like education quality."}
                              {trait === "creativity" &&
                                "Influences artistic expression, innovation, and unconventional thinking. Can be enhanced through diverse experiences and open-minded environments."}
                              {trait === "empathy" &&
                                "Impacts social relationships, emotional understanding, and helping behavior. Develops through social interaction and emotional learning."}
                              {trait === "mentalHealth" &&
                                "Affects psychological resilience and overall wellbeing. Influenced by genetic vulnerability, life experiences, and coping strategies."}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="scores" className="h-full m-0 overflow-hidden">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(lifeData.scores).map(([category, score]) => (
                      <div key={category} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                        <div className="flex items-center gap-2 mb-3">
                          {category === "career" && <Briefcase className="w-5 h-5 text-blue-400" />}
                          {category === "relationship" && <Heart className="w-5 h-5 text-pink-400" />}
                          {category === "mentalHealth" && <Brain className="w-5 h-5 text-green-400" />}
                          {category === "satisfaction" && <Smile className="w-5 h-5 text-yellow-400" />}
                          {category === "wealth" && <DollarSign className="w-5 h-5 text-emerald-400" />}
                          {category === "fame" && <Star className="w-5 h-5 text-purple-400" />}
                          {category === "happiness" && <Smile className="w-5 h-5 text-orange-400" />}
                          <h3 className="font-medium text-white capitalize">
                            {mode === "scientist"
                              ? category === "career"
                                ? "Occupational Achievement"
                                : category === "relationship"
                                  ? "Social Relationship Quality"
                                  : category === "mentalHealth"
                                    ? "Psychological Wellbeing"
                                    : category === "satisfaction"
                                      ? "Life Satisfaction Index"
                                      : category === "wealth"
                                        ? "Socioeconomic Status"
                                        : category === "fame"
                                          ? "Social Recognition"
                                          : category.replace(/([A-Z])/g, " $1").trim()
                              : category.replace(/([A-Z])/g, " $1").trim()}
                          </h3>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-2xl font-bold text-white">{score}%</span>
                          <span
                            className={`text-sm px-3 py-1 rounded-full font-medium ${
                              score >= 90
                                ? "bg-gradient-to-r from-emerald-800 to-green-800 text-emerald-200"
                                : score >= 80
                                  ? "bg-gradient-to-r from-green-800 to-emerald-800 text-green-200"
                                  : score >= 70
                                    ? "bg-gradient-to-r from-blue-800 to-cyan-800 text-blue-200"
                                    : score >= 60
                                      ? "bg-gradient-to-r from-yellow-800 to-amber-800 text-yellow-200"
                                      : score >= 40
                                        ? "bg-gradient-to-r from-orange-800 to-red-800 text-orange-200"
                                        : "bg-gradient-to-r from-red-800 to-pink-800 text-red-200"
                            }`}
                          >
                            {mode === "fun" ? (
                              score >= 90 ? "🎆 LEGENDARY!" :
                              score >= 80 ? "🎉 Amazing!" :
                              score >= 70 ? "✨ Great!" :
                              score >= 60 ? "😊 Good!" :
                              score >= 40 ? "😐 Okay" :
                              "😔 Struggling"
                            ) : (
                              score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Average" : "Poor"
                            )}
                          </span>
                        </div>
                        
                        {mode === "fun" && (
                          <div className="mb-3 text-xs text-slate-300 text-center italic">
                            {category === "career" && (
                              score >= 80 ? "💼 Crushing it in their career! The workplace loves them!" :
                              score >= 60 ? "💼 Doing well professionally, making steady progress" :
                              score >= 40 ? "💼 Getting by at work, some ups and downs" :
                              "💼 Career challenges ahead, but room for growth!"
                            )}
                            {category === "relationship" && (
                              score >= 80 ? "💕 Surrounded by love and amazing connections!" :
                              score >= 60 ? "💕 Good relationships and meaningful bonds" :
                              score >= 40 ? "💕 Some great people in their life" :
                              "💕 Building relationships takes time - they'll get there!"
                            )}
                            {category === "happiness" && (
                              score >= 80 ? "🌈 Living their best life with pure joy!" :
                              score >= 60 ? "🌈 Generally happy and content with life" :
                              score >= 40 ? "🌈 Finding moments of happiness along the way" :
                              "🌈 Searching for happiness - the journey continues!"
                            )}
                            {category === "wealth" && (
                              score >= 80 ? "💰 Living comfortably with financial freedom!" :
                              score >= 60 ? "💰 Financially stable with some nice extras" :
                              score >= 40 ? "💰 Managing money well enough to get by" :
                              "💰 Money's tight, but they're resourceful!"
                            )}
                            {category === "fame" && (
                              score >= 80 ? "🌟 Everyone knows their name - they're famous!" :
                              score >= 60 ? "🌟 Well-known in their community" :
                              score >= 40 ? "🌟 Has some recognition here and there" :
                              "🌟 A bit of a hidden gem - fame isn't everything!"
                            )}
                            {category === "mentalHealth" && (
                              score >= 80 ? "🧘‍♂️ Mentally strong and resilient as a rock!" :
                              score >= 60 ? "🧘‍♂️ In a good headspace most of the time" :
                              score >= 40 ? "🧘‍♂️ Working through life's challenges" :
                              "🧘‍♂️ Taking it one day at a time - that's brave!"
                            )}
                            {category === "satisfaction" && (
                              score >= 80 ? "🎆 Absolutely loving their life choices!" :
                              score >= 60 ? "🎆 Pretty satisfied with how things turned out" :
                              score >= 40 ? "🎆 Mixed feelings but overall content" :
                              "🎆 Still figuring out what brings fulfillment"
                            )}
                          </div>
                        )}
                        <Progress
                          value={score}
                          className="h-3"
                          indicatorClassName={`bg-gradient-to-r ${
                            score >= 80
                              ? "from-green-500 to-emerald-500"
                              : score >= 60
                                ? "from-yellow-500 to-amber-500"
                                : score >= 40
                                  ? "from-orange-500 to-red-500"
                                  : "from-red-500 to-red-600"
                          }`}
                        />
                        {mode === "scientist" && (
                          <div className="mt-3 text-xs text-slate-400">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <div>Statistical confidence: {85 + Math.floor(Math.random() * 10)}%</div>
                                <div>Effect size: d = {((score / 100) * 2 - 1).toFixed(2)}</div>
                              </div>
                              <div>
                                <div>Population norm: μ = 50, σ = 15</div>
                                <div>Z-score: {((score - 50) / 15).toFixed(2)}</div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              {mode === "scientist" && (
                <TabsContent value="methodology" className="h-full m-0 overflow-hidden">
                  <ScrollArea className="h-full p-4 scrollable" type="always">
                    <div className="space-y-6 pb-8">
                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <Calculator className="w-5 h-5 text-blue-400" />
                            Statistical Framework
                          </CardTitle>
                          <CardDescription>Mathematical models and analytical approaches</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="p-3 bg-blue-900/20 rounded-lg border border-blue-500/30">
                              <h4 className="font-medium text-blue-300 mb-2">Polygenic Score Calculation</h4>
                              <div className="bg-slate-800/50 p-2 rounded font-mono text-sm text-blue-200 mb-2">
                                {"PGS = Σ(βᵢ × SNPᵢ)"}
                              </div>
                              <p className="text-xs text-blue-200">
                                Sum of effect sizes (β) multiplied by allele dosages across genome-wide significant
                                variants
                              </p>
                            </div>

                            <div className="p-3 bg-green-900/20 rounded-lg border border-green-500/30">
                              <h4 className="font-medium text-green-300 mb-2">Heritability Estimation</h4>
                              <div className="bg-slate-800/50 p-2 rounded font-mono text-sm text-green-200 mb-2">
                                {"h² = VG / (VG + VE)"}
                              </div>
                              <p className="text-xs text-green-200">
                                Narrow-sense heritability: genetic variance divided by total phenotypic variance
                              </p>
                            </div>

                            <div className="p-3 bg-purple-900/20 rounded-lg border border-purple-500/30">
                              <h4 className="font-medium text-purple-300 mb-2">Gene-Environment Interaction</h4>
                              <div className="bg-slate-800/50 p-2 rounded font-mono text-sm text-purple-200 mb-2">
                                {"Y = μ + G + E + G×E + ε"}
                              </div>
                              <p className="text-xs text-purple-200">
                                Phenotype as function of genetic effects (G), environment (E), and their interaction
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <Database className="w-5 h-5 text-green-400" />
                            Data Sources & Sample Sizes
                          </CardTitle>
                          <CardDescription>Contributing studies and populations</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="p-3 bg-slate-900/30 rounded-lg">
                                <div className="text-sm font-medium text-white">UK Biobank</div>
                                <div className="text-xs text-slate-400">N = 487,409 | European ancestry</div>
                                <div className="text-xs text-green-400">Primary GWAS cohort</div>
                              </div>
                              <div className="p-3 bg-slate-900/30 rounded-lg">
                                <div className="text-sm font-medium text-white">23andMe Research</div>
                                <div className="text-xs text-slate-400">N = 78,308 | Mixed ancestry</div>
                                <div className="text-xs text-green-400">Replication cohort</div>
                              </div>
                              <div className="p-3 bg-slate-900/30 rounded-lg">
                                <div className="text-sm font-medium text-white">GIANT Consortium</div>
                                <div className="text-xs text-slate-400">N = 253,288 | European ancestry</div>
                                <div className="text-xs text-green-400">Meta-analysis</div>
                              </div>
                              <div className="p-3 bg-slate-900/30 rounded-lg">
                                <div className="text-sm font-medium text-white">Twin Studies</div>
                                <div className="text-xs text-slate-400">
                                  {"N = 50,000+ pairs | Multiple populations"}
                                </div>
                                <div className="text-xs text-green-400">Heritability estimates</div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <TrendingUp className="w-5 h-5 text-purple-400" />
                            Quality Control Metrics
                          </CardTitle>
                          <CardDescription>Statistical validation and reliability measures</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <div className="p-3 bg-slate-900/30 rounded-lg">
                                <div className="text-sm text-slate-400">Genomic Inflation (λ)</div>
                                <div className="text-lg font-mono text-white">1.034</div>
                                <div className="text-xs text-green-400">Within acceptable range</div>
                              </div>
                              <div className="p-3 bg-slate-900/30 rounded-lg">
                                <div className="text-sm text-slate-400">Cross-validation R²</div>
                                <div className="text-lg font-mono text-white">0.127</div>
                                <div className="text-xs text-green-400">Good predictive accuracy</div>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <div className="p-3 bg-slate-900/30 rounded-lg">
                                <div className="text-sm text-slate-400">LD Score Intercept</div>
                                <div className="text-lg font-mono text-white">1.021</div>
                                <div className="text-xs text-green-400">Minimal stratification</div>
                              </div>
                              <div className="p-3 bg-slate-900/30 rounded-lg">
                                <div className="text-sm text-slate-400">SNP-based h²</div>
                                <div className="text-lg font-mono text-white">0.231</div>
                                <div className="text-xs text-yellow-400">Moderate chip heritability</div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <BookOpen className="w-5 h-5 text-cyan-400" />
                            Additional Statistical Methods
                          </CardTitle>
                          <CardDescription>Advanced analytical techniques and validation</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="p-3 bg-cyan-900/20 rounded-lg border border-cyan-500/30">
                              <h4 className="font-medium text-cyan-300 mb-2">Mendelian Randomization</h4>
                              <div className="bg-slate-800/50 p-2 rounded font-mono text-sm text-cyan-200 mb-2">
                                {"βIV = βZY / βZX"}
                              </div>
                              <p className="text-xs text-cyan-200">
                                Causal inference using genetic variants as instrumental variables to establish causality
                              </p>
                            </div>

                            <div className="p-3 bg-orange-900/20 rounded-lg border border-orange-500/30">
                              <h4 className="font-medium text-orange-300 mb-2">LD Score Regression</h4>
                              <div className="bg-slate-800/50 p-2 rounded font-mono text-sm text-orange-200 mb-2">
                                {"χ² = Nh²(l/M) + Na + 1"}
                              </div>
                              <p className="text-xs text-orange-200">
                                Partitions heritability and genetic correlation while controlling for population
                                stratification
                              </p>
                            </div>

                            <div className="p-3 bg-pink-900/20 rounded-lg border border-pink-500/30">
                              <h4 className="font-medium text-pink-300 mb-2">Cross-Trait Analysis</h4>
                              <div className="bg-slate-800/50 p-2 rounded font-mono text-sm text-pink-200 mb-2">
                                {"rG = COV(G1,G2) / √(VAR(G1)×VAR(G2))"}
                              </div>
                              <p className="text-xs text-pink-200">
                                Genetic correlation analysis to identify shared biological pathways between traits
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </ScrollArea>
                </TabsContent>
              )}

              {mode === "educational" && (
                <TabsContent value="learning" className="h-full m-0 overflow-hidden">
                  <ScrollArea className="h-full p-4 scrollable" type="always">
                    <div className="space-y-6">
                      <Card className="bg-green-900/20 border-green-500/30">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <BookOpen className="w-5 h-5 text-green-400" />
                            Key Learning Points
                          </CardTitle>
                          <CardDescription>Essential concepts demonstrated by this example</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4 text-sm text-green-100">
                            <div>
                              <h4 className="font-medium text-green-200 mb-2">Nature vs. Nurture</h4>
                              <p className="text-green-100 mb-2">
                                This example shows how genetic predispositions interact with environmental factors to
                                shape outcomes. Notice how high intelligence combined with supportive family environment
                                leads to better educational and career outcomes.
                              </p>
                              <div className="text-xs text-green-300">
                                Key insight: Genes provide potential, environment determines expression
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium text-green-200 mb-2">Trait Interactions</h4>
                              <p className="text-green-100 mb-2">
                                Multiple traits combine in complex ways. High creativity + moderate intelligence might
                                lead to artistic success, while high intelligence + high ambition often results in
                                academic or professional achievement.
                              </p>
                              <div className="text-xs text-green-300">
                                Key insight: Traits don't work in isolation - combinations matter
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium text-green-200 mb-2">Environmental Impact</h4>
                              <p className="text-green-100 mb-2">
                                Family wealth, parenting style, and educational quality significantly influence life
                                trajectories beyond genetic factors. This demonstrates the importance of social policy
                                and intervention programs.
                              </p>
                              <div className="text-xs text-green-300">
                                Key insight: Environment can amplify or suppress genetic potential
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <Activity className="w-5 h-5 text-blue-400" />
                            Discussion Questions
                          </CardTitle>
                          <CardDescription>Critical thinking prompts for deeper analysis</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4 text-sm text-slate-300">
                            <div>
                              <p className="font-medium text-slate-200 mb-2">
                                1. How might this person's life be different with different genetic traits?
                              </p>
                              <p className="text-slate-400 text-xs mb-2">
                                Consider changing one major trait (like intelligence or empathy) and predict the
                                cascading effects on career, relationships, and life satisfaction.
                              </p>
                              <div className="p-2 bg-blue-900/20 rounded text-xs text-blue-200">
                                Exercise: Try adjusting the creativity score from {lifeData.traits.creativity} to 85.
                                How might this change career outcomes and life satisfaction?
                              </div>
                            </div>
                            <div>
                              <p className="font-medium text-slate-200 mb-2">
                                2. What role did environmental factors play in shaping outcomes?
                              </p>
                              <p className="text-slate-400 text-xs mb-2">
                                Identify the most influential environmental variables in this case and explain their
                                mechanisms of action.
                              </p>
                              <div className="p-2 bg-green-900/20 rounded text-xs text-green-200">
                                Focus: This person had {lifeData.familyBackground.wealth} family wealth and
                                {lifeData.familyBackground.parentType.toLowerCase()} parents. How did this shape
                                development?
                              </div>
                            </div>
                            <div>
                              <p className="font-medium text-slate-200 mb-2">
                                3. How do psychological traits interact with genetic predispositions?
                              </p>
                              <p className="text-slate-400 text-xs mb-2">
                                Analyze the relationship between personality characteristics and inherited traits in
                                determining life outcomes.
                              </p>
                              <div className="p-2 bg-purple-900/20 rounded text-xs text-purple-200">
                                Consider: How might high empathy ({lifeData.traits.empathy}) combined with
                                {lifeData.familyBackground.parentType.toLowerCase()} parenting affect relationship
                                outcomes?
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-white">
                            <Star className="w-5 h-5 text-yellow-400" />
                            Further Study
                          </CardTitle>
                          <CardDescription>Additional resources and research directions</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3 text-sm text-slate-300">
                            <div>
                              <h4 className="font-medium text-yellow-300 mb-1">Recommended Research</h4>
                              <ul className="text-xs text-slate-300 space-y-1">
                                <li>• Research twin studies to understand genetic vs. environmental contributions</li>
                                <li>• Explore epigenetics and how environment can influence gene expression</li>
                                <li>• Study longitudinal research on personality development across lifespan</li>
                                <li>• Investigate cultural differences in trait expression and life outcomes</li>
                              </ul>
                            </div>
                            <div>
                              <h4 className="font-medium text-yellow-300 mb-1">Key Studies to Explore</h4>
                              <ul className="text-xs text-slate-300 space-y-1">
                                <li>• Minnesota Twin Study (genetic influences on personality)</li>
                                <li>• Dunedin Longitudinal Study (life course development)</li>
                                <li>• Hart & Risley (1995) - early language environment effects</li>
                                <li>• Caspi et al. (2003) - gene-environment interactions in depression</li>
                              </ul>
                            </div>
                            <div>
                              <h4 className="font-medium text-yellow-300 mb-1">Practical Applications</h4>
                              <ul className="text-xs text-slate-300 space-y-1">
                                <li>
                                  • Educational policy: How can schools optimize for different genetic potentials?
                                </li>
                                <li>• Parenting: What practices best support genetic predispositions?</li>
                                <li>• Career counseling: How to match genetic traits with optimal environments?</li>
                                <li>• Mental health: Personalized interventions based on genetic risk</li>
                              </ul>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </ScrollArea>
                </TabsContent>
              )}
            </div>
          </Tabs>
        </div>

        <div className="p-4 border-t border-purple-500/20 flex flex-col sm:flex-row gap-3 sm:justify-between sm:items-center">
          {/* Confirms the character was created and names the next step, which
              testers found unclear when moving from creation to simulation. */}
          <div className="flex items-start gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-slate-300 leading-relaxed">
              {mode === "scientist" ? (
                <>
                  <span className="text-white font-medium">Model created.</span> Next: open the detailed analysis.
                </>
              ) : mode === "educational" ? (
                <>
                  <span className="text-white font-medium">Example created.</span> Next: open the genome report to study
                  this individual's DNA, variants and what makes them unique.
                </>
              ) : (
                <>
                  <span className="text-white font-medium">{lifeData.name} is ready!</span> Next: start the simulation
                  and make choices as they live their life.
                </>
              )}
            </div>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <Button variant="outline" onClick={onClose} className="bg-slate-800 border-slate-700 hover:bg-slate-700">
              Close
            </Button>
            <Button
              onClick={handleScientificAnalysis}
              className={`bg-gradient-to-r ${modeConfig.color} hover:opacity-90 shadow-lg`}
            >
              {modeConfig.simulateIcon}
              {modeConfig.simulateText}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
