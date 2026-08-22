"use client"

import { useState, useCallback } from "react"
import {
  Sparkles,
  Dna,
  Globe,
  Brain,
  Trophy,
  Gift,
  Coins,
  CreditCard,
  Zap,
  Lightbulb,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useToast } from "@/hooks/use-toast"
import { useMobile } from "@/hooks/use-mobile"
import { geneticNodes, environmentNodes, psychologicalNodes } from "@/lib/node-data"

export default function FallbackGame() {
  const [traits, setTraits] = useState({
    intelligence: 50,
    creativity: 50,
    empathy: 50,
    mentalHealth: 50,
  })

  const [environment, setEnvironment] = useState({
    familyWealth: "Middle",
    education: "Average",
    location: "Suburban",
  })

  const [psychological, setPsychological] = useState({
    selfEsteem: 50,
    ambition: 50,
    attachment: "Secure",
  })

  const [lifeGenerated, setLifeGenerated] = useState(false)
  const [lifeData, setLifeData] = useState<any>(null)
  const [userCoins, setUserCoins] = useState(100)
  const [userLevel, setUserLevel] = useState(1)
  const [userXp, setUserXp] = useState(0)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredGenetic, setFilteredGenetic] = useState(geneticNodes)
  const [filteredEnvironment, setFilteredEnvironment] = useState(environmentNodes)
  const [filteredPsychological, setFilteredPsychological] = useState(psychologicalNodes)
  const isMobile = useMobile()
  const { toast } = useToast()

  // Filter nodes based on search term
  const filterNodes = useCallback(() => {
    setFilteredGenetic(
      geneticNodes.filter(
        (node) =>
          node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (node.description && node.description.toLowerCase().includes(searchTerm.toLowerCase())),
      ),
    )
    setFilteredEnvironment(
      environmentNodes.filter(
        (node) =>
          node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (node.description && node.description.toLowerCase().includes(searchTerm.toLowerCase())),
      ),
    )
    setFilteredPsychological(
      psychologicalNodes.filter(
        (node) =>
          node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (node.description && node.description.toLowerCase().includes(searchTerm.toLowerCase())),
      ),
    )
  }, [searchTerm])

  // Update filtered nodes when search term changes
  useState(() => {
    filterNodes()
  }, [searchTerm, filterNodes])

  const handleTraitChange = (trait: string, value: number) => {
    setTraits((prev) => ({
      ...prev,
      [trait]: value,
    }))
  }

  const handleEnvironmentChange = (factor: string, value: string) => {
    setEnvironment((prev) => ({
      ...prev,
      [factor]: value,
    }))
  }

  const handlePsychologicalChange = (factor: string, value: any) => {
    setPsychological((prev) => ({
      ...prev,
      [factor]: value,
    }))
  }

  const generateLife = () => {
    // Simple life generation algorithm
    const careerScore = Math.min(
      Math.round(((traits.intelligence * 0.3 + traits.creativity * 0.3 + psychological.ambition * 0.4) / 100) * 100),
      100,
    )

    const relationshipScore = Math.min(
      Math.round(((traits.empathy * 0.6 + psychological.selfEsteem * 0.4) / 100) * 100),
      100,
    )

    const mentalHealthScore = Math.min(
      Math.round((((100 - traits.mentalHealth) * 0.6 + psychological.selfEsteem * 0.4) / 100) * 100),
      100,
    )

    const satisfactionScore = Math.min(
      Math.round(careerScore * 0.3 + relationshipScore * 0.3 + mentalHealthScore * 0.4),
      100,
    )

    // Calculate additional life metrics
    const wealthFactor = environment.familyWealth === "High" ? 30 : environment.familyWealth === "Middle" ? 15 : 5
    const wealthScore = Math.min(Math.round(careerScore * 0.7 + wealthFactor), 100)
    const fameScore = Math.min(
      Math.round(careerScore * 0.5 + traits.creativity * 0.3 + (traits.intelligence > 80 ? 20 : 0)),
      100,
    )
    const happinessScore = Math.min(
      Math.round(relationshipScore * 0.4 + mentalHealthScore * 0.4 + satisfactionScore * 0.2),
      100,
    )

    // Generate random name
    const firstNames = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Sophia", "Jackson", "Isabella", "Lucas"]
    const lastNames = [
      "Smith",
      "Johnson",
      "Williams",
      "Brown",
      "Jones",
      "Garcia",
      "Miller",
      "Davis",
      "Rodriguez",
      "Martinez",
    ]
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
    const name = `${firstName} ${lastName}`

    // Generate random age
    const age = Math.floor(Math.random() * 60) + 18

    // Generate random location
    const locations = [
      "New York",
      "Los Angeles",
      "Chicago",
      "Houston",
      "Phoenix",
      "Philadelphia",
      "San Antonio",
      "San Diego",
      "Dallas",
      "San Jose",
    ]
    const location = locations[Math.floor(Math.random() * locations.length)]

    // Generate career based on scores
    let career = ""
    if (careerScore > 80) {
      if (traits.intelligence > traits.creativity) {
        const careers = ["CEO", "Surgeon", "Professor", "Research Scientist", "Judge"]
        career = careers[Math.floor(Math.random() * careers.length)]
      } else {
        const careers = ["Film Director", "Renowned Artist", "Bestselling Author", "Music Producer", "Fashion Designer"]
        career = careers[Math.floor(Math.random() * careers.length)]
      }
    } else if (careerScore > 60) {
      const careers = ["Marketing Manager", "Software Developer", "Teacher", "Accountant", "Nurse"]
      career = careers[Math.floor(Math.random() * careers.length)]
    } else if (careerScore > 40) {
      const careers = ["Sales Representative", "Office Manager", "Retail Supervisor", "Technician", "Customer Service"]
      career = careers[Math.floor(Math.random() * careers.length)]
    } else {
      const careers = ["Cashier", "Delivery Driver", "Warehouse Worker", "Food Service", "Retail Associate"]
      career = careers[Math.floor(Math.random() * careers.length)]
    }

    // Generate relationship status
    let relationshipStatus = ""
    if (relationshipScore > 80) {
      relationshipStatus = "Happily Married"
    } else if (relationshipScore > 60) {
      const statuses = ["Married", "Long-term Relationship", "Engaged"]
      relationshipStatus = statuses[Math.floor(Math.random() * statuses.length)]
    } else if (relationshipScore > 40) {
      const statuses = ["Dating", "Recently Single", "Complicated"]
      relationshipStatus = statuses[Math.floor(Math.random() * statuses.length)]
    } else {
      const statuses = ["Single", "Recently Divorced", "Multiple Failed Relationships"]
      relationshipStatus = statuses[Math.floor(Math.random() * statuses.length)]
    }

    // Generate life narrative
    let narrative = ""

    // Genetic narrative
    if (traits.intelligence > 70) {
      narrative += "Born with exceptional intellectual capabilities, "
    } else if (traits.intelligence > 40) {
      narrative += "Possessing average intellectual abilities, "
    } else {
      narrative += "Having some challenges with traditional academic learning, "
    }

    if (traits.creativity > 70) {
      narrative += "and blessed with remarkable creative talent, "
    } else if (traits.creativity > 40) {
      narrative += "with a moderate creative inclination, "
    } else {
      narrative += "and a practical rather than creative mindset, "
    }

    if (traits.empathy > 70) {
      narrative += `${name} was naturally empathetic and attuned to others' emotions. `
    } else if (traits.empathy > 40) {
      narrative += `${name} had a balanced sense of empathy toward others. `
    } else {
      narrative += `${name} often struggled to understand others' emotional states. `
    }

    // Environmental narrative
    narrative += `They grew up in a ${environment.familyWealth.toLowerCase()} income household with ${
      psychological.attachment === "Secure" ? "supportive" : "challenging"
    } family dynamics in ${environment.location}. `

    // Psychological narrative
    if (psychological.selfEsteem > 70) {
      narrative += "These experiences fostered high self-esteem and confidence, "
    } else if (psychological.selfEsteem > 40) {
      narrative += "These experiences led to moderate self-esteem, "
    } else {
      narrative += "These experiences contributed to struggles with self-worth, "
    }

    if (psychological.ambition > 70) {
      narrative += "along with strong ambition and drive. "
    } else if (psychological.ambition > 40) {
      narrative += "with a balanced approach to setting and pursuing goals. "
    } else {
      narrative += "with a tendency to be content with their current situation rather than striving for more. "
    }

    // Outcome narrative
    narrative += `Professionally, ${name} became a ${career.toLowerCase()}. `
    narrative += `In personal relationships, ${name} is ${relationshipStatus.toLowerCase()}. `

    if (mentalHealthScore > 80) {
      narrative += "They maintained excellent psychological resilience throughout life's challenges. "
    } else if (mentalHealthScore > 60) {
      narrative += "They experienced typical ups and downs but generally maintained good mental health. "
    } else if (mentalHealthScore > 40) {
      narrative += "They faced recurring mental health challenges that required ongoing management. "
    } else {
      narrative +=
        "They struggled significantly with mental health issues that substantially impacted their quality of life. "
    }

    // Wealth and fame outcomes
    if (wealthScore > 80) {
      narrative += "They accumulated significant wealth and lived in luxury. "
    } else if (wealthScore > 60) {
      narrative += "They achieved financial comfort and stability. "
    } else if (wealthScore > 40) {
      narrative += "They maintained a modest but adequate financial situation. "
    } else {
      narrative += "They faced ongoing financial challenges throughout life. "
    }

    if (fameScore > 80) {
      narrative += "Their work gained widespread recognition, making them a household name. "
    } else if (fameScore > 60) {
      narrative += "They achieved notable recognition within their field. "
    } else if (fameScore > 30) {
      narrative += "They were respected among peers but not widely known. "
    }

    // Life satisfaction
    if (satisfactionScore > 80) {
      narrative += "Overall, they achieved a remarkable sense of fulfillment and purpose in life."
    } else if (satisfactionScore > 60) {
      narrative += "Overall, they found general contentment and satisfaction in their life journey."
    } else if (satisfactionScore > 40) {
      narrative += "Overall, they experienced a mix of satisfaction and disappointment throughout their life."
    } else {
      narrative += "Overall, they often felt their life fell short of their hopes and expectations."
    }

    setLifeData({
      name,
      age,
      location,
      career,
      relationshipStatus,
      narrative,
      scores: {
        career: careerScore,
        relationship: relationshipScore,
        mentalHealth: mentalHealthScore,
        satisfaction: satisfactionScore,
        wealth: wealthScore,
        fame: fameScore,
        happiness: happinessScore,
      },
    })

    setLifeGenerated(true)

    // Add XP and coins
    const xpGained = 25
    const coinsGained = 50
    setUserXp(userXp + xpGained)
    setUserCoins(userCoins + coinsGained)

    toast({
      title: "Life Generated!",
      description: `You earned ${xpGained} XP and ${coinsGained} coins`,
    })
  }

  return (
    <div className="flex flex-col h-full">
      {/* Top menu - keeping the same as before */}
      <div className="p-3 bg-black/40 backdrop-blur-sm flex items-center justify-between">
        <div className="flex items-center gap-6">
          {/* Level indicator */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 flex items-center justify-center text-sm font-bold text-white shadow-sm">
              {userLevel}
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-white/80">Level {userLevel}</span>
              <div className="w-24 h-1.5 bg-slate-800 rounded-full mt-1">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full"
                  style={{ width: `${(userXp / (userLevel * 100)) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-8 w-px bg-purple-500/20 hidden sm:block"></div>

          {/* Coins */}
          <div className="flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium text-white">{userCoins}</span>
          </div>
        </div>

        {/* Action buttons - organized in two rows */}
        <div className="flex flex-col gap-2">
          {/* First row of buttons */}
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="bg-slate-800/70 border-slate-700 hover:bg-slate-700 px-3">
              <Trophy className="w-4 h-4 text-yellow-400 mr-2" />
              <span className="text-xs">Achievements</span>
            </Button>

            <Button variant="outline" size="sm" className="bg-slate-800/70 border-slate-700 hover:bg-slate-700 px-3">
              <Gift className="w-4 h-4 text-pink-400 mr-2" />
              <span className="text-xs">Shop</span>
            </Button>

            <Button
              size="sm"
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-3"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              <span className="text-xs">Upgrade</span>
            </Button>
          </div>

          {/* Second row of buttons */}
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="bg-slate-800/70 border-slate-700 hover:bg-slate-700 px-3">
              <Zap className="w-4 h-4 text-yellow-400 mr-2" />
              <span className="text-xs">Templates</span>
            </Button>

            <Button variant="outline" size="sm" className="bg-slate-800/70 border-slate-700 hover:bg-slate-700 px-3">
              <Lightbulb className="w-4 h-4 text-amber-400 mr-2" />
              <span className="text-xs">Add Outcomes</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar - styled like the ReactFlow version */}
        <div
          className={`${
            sidebarCollapsed ? "w-12" : "w-64 md:w-72"
          } bg-black/60 backdrop-blur-md border-r border-purple-500/20 flex flex-col transition-all duration-300 shadow-xl z-10 h-full`}
        >
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center py-4 gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="text-purple-400 hover:text-purple-300 hover:bg-purple-950/50"
              >
                <Dna className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="text-green-400 hover:text-green-300 hover:bg-green-950/50"
              >
                <Globe className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="text-pink-400 hover:text-pink-300 hover:bg-pink-950/50"
              >
                <Brain className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="mt-auto text-slate-400 hover:text-slate-300 hover:bg-slate-800/50"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          ) : (
            <>
              <div className="p-3 border-b border-purple-500/20 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold text-white">DNA Builder</h2>
                  <p className="text-xs text-slate-400">Create a unique life</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarCollapsed(true)}
                  className="text-slate-400 hover:text-slate-300 hover:bg-slate-800/50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </div>

              <div className="p-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                  <Input
                    type="text"
                    placeholder="Search traits..."
                    className="pl-8 bg-slate-800/50 border-slate-700 text-slate-300 placeholder:text-slate-500 focus-visible:ring-purple-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <Tabs defaultValue="genetic" className="flex-1 flex flex-col">
                <TabsList className="grid grid-cols-3 mx-2 mt-1 bg-slate-800/70">
                  <TabsTrigger value="genetic" className="flex items-center gap-1 data-[state=active]:bg-purple-900/50">
                    <Dna className="w-4 h-4" /> Genetic
                  </TabsTrigger>
                  <TabsTrigger
                    value="environment"
                    className="flex items-center gap-1 data-[state=active]:bg-green-900/50"
                  >
                    <Globe className="w-4 h-4" /> Environment
                  </TabsTrigger>
                  <TabsTrigger
                    value="psychological"
                    className="flex items-center gap-1 data-[state=active]:bg-pink-900/50"
                  >
                    <Brain className="w-4 h-4" /> Psychological
                  </TabsTrigger>
                </TabsList>

                <ScrollArea className="flex-1 p-2">
                  <TabsContent value="genetic" className="mt-0 space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm text-purple-200">Intelligence (IQ)</label>
                        <Slider
                          value={[traits.intelligence]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(value) => handleTraitChange("intelligence", value[0])}
                        />
                        <div className="flex justify-between text-xs text-purple-300/80">
                          <span>Low</span>
                          <span className="font-medium text-purple-100 px-2 py-0.5 bg-purple-800/50 rounded-full">
                            {traits.intelligence}%
                          </span>
                          <span>High</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-purple-200">Creativity</label>
                        <Slider
                          value={[traits.creativity]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(value) => handleTraitChange("creativity", value[0])}
                        />
                        <div className="flex justify-between text-xs text-purple-300/80">
                          <span>Low</span>
                          <span className="font-medium text-purple-100 px-2 py-0.5 bg-purple-800/50 rounded-full">
                            {traits.creativity}%
                          </span>
                          <span>High</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-purple-200">Empathy</label>
                        <Slider
                          value={[traits.empathy]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(value) => handleTraitChange("empathy", value[0])}
                        />
                        <div className="flex justify-between text-xs text-purple-300/80">
                          <span>Low</span>
                          <span className="font-medium text-purple-100 px-2 py-0.5 bg-purple-800/50 rounded-full">
                            {traits.empathy}%
                          </span>
                          <span>High</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-purple-200">Mental Health Vulnerability</label>
                        <Slider
                          value={[traits.mentalHealth]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(value) => handleTraitChange("mentalHealth", value[0])}
                        />
                        <div className="flex justify-between text-xs text-purple-300/80">
                          <span>Low</span>
                          <span className="font-medium text-purple-100 px-2 py-0.5 bg-purple-800/50 rounded-full">
                            {traits.mentalHealth}%
                          </span>
                          <span>High</span>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="environment" className="mt-0 space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm text-green-200">Family Wealth</label>
                        <Select
                          value={environment.familyWealth}
                          onValueChange={(value) => handleEnvironmentChange("familyWealth", value)}
                        >
                          <SelectTrigger className="w-full bg-green-900/50 border-green-700 text-green-100">
                            <SelectValue placeholder="Select option" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Low">Low</SelectItem>
                            <SelectItem value="Middle">Middle</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-green-200">Education</label>
                        <Select
                          value={environment.education}
                          onValueChange={(value) => handleEnvironmentChange("education", value)}
                        >
                          <SelectTrigger className="w-full bg-green-900/50 border-green-700 text-green-100">
                            <SelectValue placeholder="Select option" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Poor">Poor</SelectItem>
                            <SelectItem value="Average">Average</SelectItem>
                            <SelectItem value="Excellent">Excellent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-green-200">Location</label>
                        <Select
                          value={environment.location}
                          onValueChange={(value) => handleEnvironmentChange("location", value)}
                        >
                          <SelectTrigger className="w-full bg-green-900/50 border-green-700 text-green-100">
                            <SelectValue placeholder="Select option" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Rural">Rural</SelectItem>
                            <SelectItem value="Suburban">Suburban</SelectItem>
                            <SelectItem value="Urban">Urban</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="psychological" className="mt-0 space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm text-pink-200">Self-esteem</label>
                        <Slider
                          value={[psychological.selfEsteem]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(value) => handlePsychologicalChange("selfEsteem", value[0])}
                        />
                        <div className="flex justify-between text-xs text-pink-300/80">
                          <span>Low</span>
                          <span className="font-medium text-pink-100 px-2 py-0.5 bg-pink-800/50 rounded-full">
                            {psychological.selfEsteem}%
                          </span>
                          <span>High</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-pink-200">Ambition</label>
                        <Slider
                          value={[psychological.ambition]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(value) => handlePsychologicalChange("ambition", value[0])}
                        />
                        <div className="flex justify-between text-xs text-pink-300/80">
                          <span>Low</span>
                          <span className="font-medium text-pink-100 px-2 py-0.5 bg-pink-800/50 rounded-full">
                            {psychological.ambition}%
                          </span>
                          <span>High</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-pink-200">Attachment Style</label>
                        <Select
                          value={psychological.attachment}
                          onValueChange={(value) => handlePsychologicalChange("attachment", value)}
                        >
                          <SelectTrigger className="w-full bg-pink-900/50 border-pink-700 text-pink-100">
                            <SelectValue placeholder="Select option" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Secure">Secure</SelectItem>
                            <SelectItem value="Anxious">Anxious</SelectItem>
                            <SelectItem value="Avoidant">Avoidant</SelectItem>
                            <SelectItem value="Disorganized">Disorganized</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </TabsContent>
                </ScrollArea>

                <div className="p-3 border-t border-purple-500/20">
                  <Button
                    onClick={generateLife}
                    className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Life
                  </Button>
                </div>
              </Tabs>
            </>
          )}
        </div>

        {/* Main content area with the gradient background */}
        <div className="flex-1 overflow-auto p-6 bg-gradient-to-br from-slate-950 via-purple-950 to-fuchsia-950">
          {!lifeGenerated ? (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="text-center max-w-md">
                <Dna className="w-16 h-16 text-purple-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Welcome to GenomeCraft</h2>
                <p className="text-purple-300 mb-6">
                  Create unique lives by combining genetic traits, environmental factors, and psychological elements.
                </p>
                <div className="space-y-4 text-sm text-slate-300">
                  <p>
                    1. Adjust <span className="text-purple-400 font-medium">Genetic Traits</span> in the sidebar
                  </p>
                  <p>
                    2. Set <span className="text-green-400 font-medium">Environmental Factors</span> that shape
                    development
                  </p>
                  <p>
                    3. Configure <span className="text-pink-400 font-medium">Psychological Traits</span> that develop
                    from genetics and environment
                  </p>
                  <p>4. Click "Generate Life" to see the outcome</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto">
              <div className="p-6 bg-black/40 backdrop-blur-md rounded-lg border border-purple-500/30 mb-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{lifeData.name}</h2>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <span>Age {lifeData.age}</span>
                      <span>•</span>
                      <span>{lifeData.location}</span>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-gradient-to-r from-purple-600/50 to-fuchsia-600/50 rounded-full text-sm text-white">
                    {lifeData.career}
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-medium text-purple-300 mb-2">Life Narrative</h3>
                  <p className="text-slate-300 leading-relaxed">{lifeData.narrative}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
                    <h4 className="text-sm font-medium text-purple-300 mb-3">Career</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-purple-200 mb-1">
                        <span>Career Success</span>
                        <span>{lifeData.scores.career}%</span>
                      </div>
                      <Progress
                        value={lifeData.scores.career}
                        className="h-2"
                        indicatorClassName="bg-gradient-to-r from-purple-500 to-blue-500"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-pink-900/20 border border-pink-500/30 rounded-lg">
                    <h4 className="text-sm font-medium text-pink-300 mb-3">Relationships</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-pink-200 mb-1">
                        <span>Relationship Quality</span>
                        <span>{lifeData.scores.relationship}%</span>
                      </div>
                      <Progress
                        value={lifeData.scores.relationship}
                        className="h-2"
                        indicatorClassName="bg-gradient-to-r from-pink-500 to-fuchsia-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
                    <h4 className="text-sm font-medium text-green-300 mb-3">Mental Health</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-green-200 mb-1">
                        <span>Mental Wellbeing</span>
                        <span>{lifeData.scores.mentalHealth}%</span>
                      </div>
                      <Progress
                        value={lifeData.scores.mentalHealth}
                        className="h-2"
                        indicatorClassName="bg-gradient-to-r from-green-500 to-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-amber-900/20 border border-amber-500/30 rounded-lg">
                    <h4 className="text-sm font-medium text-amber-300 mb-3">Life Satisfaction</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-amber-200 mb-1">
                        <span>Overall Satisfaction</span>
                        <span>{lifeData.scores.satisfaction}%</span>
                      </div>
                      <Progress
                        value={lifeData.scores.satisfaction}
                        className="h-2"
                        indicatorClassName="bg-gradient-to-r from-amber-500 to-yellow-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-black/40 backdrop-blur-md rounded-lg border border-blue-500/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Coins className="w-5 h-5 text-blue-400" />
                    <h4 className="text-sm font-medium text-blue-300">Wealth</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-blue-200 mb-1">
                      <span>Wealth Accumulation</span>
                      <span>{lifeData.scores.wealth}%</span>
                    </div>
                    <Progress
                      value={lifeData.scores.wealth}
                      className="h-2"
                      indicatorClassName="bg-gradient-to-r from-blue-500 to-cyan-500"
                    />
                  </div>
                </div>

                <div className="p-4 bg-black/40 backdrop-blur-md rounded-lg border border-yellow-500/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <h4 className="text-sm font-medium text-yellow-300">Fame</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-yellow-200 mb-1">
                      <span>Recognition</span>
                      <span>{lifeData.scores.fame}%</span>
                    </div>
                    <Progress
                      value={lifeData.scores.fame}
                      className="h-2"
                      indicatorClassName="bg-gradient-to-r from-yellow-500 to-amber-500"
                    />
                  </div>
                </div>

                <div className="p-4 bg-black/40 backdrop-blur-md rounded-lg border border-rose-500/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-rose-400" />
                    <h4 className="text-sm font-medium text-rose-300">Happiness</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-rose-200 mb-1">
                      <span>Happiness Level</span>
                      <span>{lifeData.scores.happiness}%</span>
                    </div>
                    <Progress
                      value={lifeData.scores.happiness}
                      className="h-2"
                      indicatorClassName="bg-gradient-to-r from-rose-500 to-pink-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={() => setLifeGenerated(false)}
                  variant="outline"
                  className="flex-1 bg-slate-800/70 border-slate-700 hover:bg-slate-700"
                >
                  Back to Editor
                </Button>
                <Button
                  onClick={generateLife}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                >
                  Generate New Life
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
