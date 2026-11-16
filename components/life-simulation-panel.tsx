"use client"

import { useState, useEffect, useCallback } from "react"
import {
  X,
  ChevronRight,
  Heart,
  Briefcase,
  Brain,
  Coins,
  Award,
  Home,
  Zap,
  Calendar,
  Edit,
  Crown,
  Microscope,
  BookOpen,
  Gamepad2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/hooks/use-toast"
import PremiumManager from "@/lib/premium"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

interface LifeSimulationPanelProps {
  lifeData: any
  onClose: () => void
  onEarnCoins: (amount: number) => void
  isPremium?: boolean
  mode?: "scientist" | "fun" | "educational"
}

/** Display names for the simulation stats, used in decision feedback. */
const STAT_LABELS: Record<string, string> = {
  health: "Health",
  career: "Career",
  relationships: "Relationships",
  happiness: "Happiness",
  wealth: "Wealth",
  knowledge: "Knowledge",
}

export default function LifeSimulationPanel({
  lifeData,
  onClose,
  onEarnCoins,
  isPremium = false,
  mode = "fun",
}: LifeSimulationPanelProps) {
  const [currentAge, setCurrentAge] = useState(lifeData.age)
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [simSpeed, setSimSpeed] = useState(1) // 1 = normal, 2 = fast, 0.5 = slow
  const [isPaused, setIsPaused] = useState(true)
  const [lifeEvents, setLifeEvents] = useState<any[]>(lifeData.lifeEvents || [])
  const [currentEvent, setCurrentEvent] = useState<any>(null)
  const [showDecision, setShowDecision] = useState(false)
  const [decisions, setDecisions] = useState<any[]>([])
  const [stats, setStats] = useState({
    health: 80,
    career: lifeData.scores.career,
    relationships: lifeData.scores.relationship,
    happiness: lifeData.scores.happiness,
    wealth: lifeData.scores.wealth,
    knowledge: lifeData.traits.intelligence,
  })
  const [achievements, setAchievements] = useState<string[]>([])
  const [possessions, setPossessions] = useState<string[]>([])
  const [eventLog, setEventLog] = useState<string[]>([
    `${lifeData.name} is currently ${lifeData.age} years old.`,
    `Working as a ${lifeData.career} in ${lifeData.location}.`,
    `Relationship status: ${lifeData.relationshipStatus}.`,
  ])
  const { toast } = useToast()
  const premiumManager = PremiumManager.getInstance()
  const [personality, setPersonality] = useState(() => {
    // Initialize personality based on lifeData traits
    return {
      empathy: lifeData.traits.empathy || 50,
      intelligence: lifeData.traits.intelligence || 50,
      creativity: lifeData.traits.creativity || 50,
      ambition: lifeData.traits.ambition || 50,
      risk: lifeData.traits.risk || 50,
      discipline: lifeData.traits.discipline || 50,
      integrity: lifeData.traits.integrity || 50,
      caution: 50,
      selflessness: 50,
      balance: 50,
    }
  })
  const [usedEventIds, setUsedEventIds] = useState<string[]>([])
  const [characterName, setCharacterName] = useState(lifeData.name)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [editName, setEditName] = useState(lifeData.name)
  const [editAge, setEditAge] = useState(lifeData.age.toString())
  const [miniGameActive, setMiniGameActive] = useState(false)
  const [miniGameType, setMiniGameType] = useState<string | null>(null)
  const [miniGameScore, setMiniGameScore] = useState(0)
  const [reactions, setReactions] = useState<string[]>([])
  const [showCelebration, setShowCelebration] = useState(false)
  // Actual stat/personality deltas from the most recent decision, shown
  // briefly so the consequences of a choice are visible.
  const [decisionChanges, setDecisionChanges] = useState<Array<{ label: string; delta: number }> | null>(null)

  // Auto-dismiss the change summary so it doesn't linger over the next event.
  useEffect(() => {
    if (!decisionChanges) return
    const timer = setTimeout(() => setDecisionChanges(null), 6000)
    return () => clearTimeout(timer)
  }, [decisionChanges])

  // Get mode-specific configuration
  const getModeConfig = () => {
    switch (mode) {
      case "scientist":
        return {
          title: "Scientific Analysis",
          subtitle: "Data-driven simulation",
          icon: <Microscope className="w-5 h-5" />,
          color: "from-blue-600 to-cyan-600",
          showInteractiveElements: false,
          showScientificData: true,
          pauseText: "Pause Analysis",
          resumeText: "Resume Analysis",
        }
      case "educational":
        return {
          title: "Learning Simulation",
          subtitle: "Educational demonstration",
          icon: <BookOpen className="w-5 h-5" />,
          color: "from-green-600 to-emerald-600",
          showInteractiveElements: true,
          showEducationalNotes: true,
          pauseText: "Pause Learning",
          resumeText: "Continue Learning",
        }
      default: // fun mode
        return {
          title: "Life Simulation",
          subtitle: "Interactive experience",
          icon: <Gamepad2 className="w-5 h-5" />,
          color: "from-purple-600 to-fuchsia-600",
          showInteractiveElements: true,
          showGameElements: true,
          pauseText: "Pause Life",
          resumeText: "Resume Life",
        }
    }
  }

  const modeConfig = getModeConfig()

  // Expanded event pool with 50+ diverse scenarios
  const eventPool = [
    // Health events
    {
      id: "health-checkup",
      type: "health",
      title: "Health Check",
      description: "It's time for your annual health check-up.",
      decisions: [
        {
          text: "Go to the doctor",
          effects: { health: 5, wealth: -2 },
          result: "You went to your check-up and caught a minor issue early. Your health improved!",
          deathChance: 0,
        },
        {
          text: "Skip it, you feel fine",
          effects: { health: -3 },
          result: "You skipped your check-up. You might have missed something important.",
          deathChance: 0.05, // Small chance of death from undiagnosed condition
        },
      ],
    },
    {
      id: "sudden-illness",
      type: "health",
      title: "Sudden Illness",
      description: "You've been experiencing concerning symptoms for several days.",
      decisions: [
        {
          text: "Seek immediate medical attention",
          effects: { health: -5, wealth: -10 },
          result: "You were diagnosed with a serious condition, but early treatment has improved your prognosis.",
          deathChance: 0.05, // Small chance even with treatment
        },
        {
          text: "Wait and see if it improves",
          effects: { health: -15 },
          result: "Your condition worsened significantly before you finally sought help.",
          deathChance: 0.25, // Higher chance of death from delayed treatment
        },
      ],
      minAge: 40, // More likely as you age
    },
    {
      id: "lifestyle-choice",
      type: "health",
      title: "Lifestyle Choice",
      description: "You've been maintaining an unhealthy lifestyle. Your doctor advises immediate changes.",
      decisions: [
        {
          text: "Make significant lifestyle changes",
          effects: { health: 15, happiness: -5 },
          result: "The changes were difficult but greatly improved your health.",
          deathChance: 0,
          personalityEffect: { discipline: 10 },
        },
        {
          text: "Make minor adjustments only",
          effects: { health: 5, happiness: -2 },
          result: "The small changes helped somewhat, but your doctor remains concerned.",
          deathChance: 0.05,
          personalityEffect: { discipline: 3 },
        },
        {
          text: "Ignore the advice",
          effects: { happiness: 3, health: -10 },
          result: "You continued your lifestyle despite the warnings.",
          deathChance: 0.15,
          personalityEffect: { discipline: -5, risk: 5 },
        },
      ],
      healthDependent: true, // Event probability increases with lower health
    },
    {
      id: "new-diet",
      type: "health",
      title: "New Diet Trend",
      description: "A new diet is trending that promises significant health benefits.",
      decisions: [
        {
          text: "Research and try a modified version",
          effects: { health: 8, knowledge: 5 },
          result: "You adapted the diet to your needs after careful research, gaining some health benefits.",
          personalityEffect: { intelligence: 5 },
        },
        {
          text: "Follow it strictly",
          effects: { health: Math.random() > 0.5 ? 15 : -10 },
          result:
            Math.random() > 0.5
              ? "The diet worked wonderfully for your body type."
              : "The diet caused nutritional imbalances and made you feel worse.",
          deathChance: 0.01,
        },
        {
          text: "Ignore the trend",
          effects: {},
          result: "You stuck with your current eating habits.",
        },
      ],
    },
    {
      id: "fitness-challenge",
      type: "health",
      title: "Fitness Challenge",
      description: "Friends invite you to join a 30-day fitness challenge.",
      decisions: [
        {
          text: "Join and give it your all",
          effects: { health: 12, happiness: 5, relationships: 5 },
          result: "You completed the challenge and feel stronger and more connected to your friends.",
          personalityEffect: { discipline: 8 },
        },
        {
          text: "Join but take it easy",
          effects: { health: 5, relationships: 3 },
          result: "You participated at your own pace, making modest gains while maintaining social connections.",
        },
        {
          text: "Decline the invitation",
          effects: { relationships: -3 },
          result: "You chose not to participate, missing out on both the physical benefits and social bonding.",
        },
      ],
    },
    {
      id: "mental-health-day",
      type: "health",
      title: "Mental Health Day",
      description: "You're feeling burned out and considering taking a day off for mental health.",
      decisions: [
        {
          text: "Take the day off",
          effects: { health: 8, happiness: 10, career: -2 },
          result: "You took time for self-care and feel rejuvenated.",
          personalityEffect: { balance: 5 },
        },
        {
          text: "Push through it",
          effects: { career: 3, health: -5, happiness: -5 },
          result: "You continued working despite your mental fatigue, which took a toll on your wellbeing.",
          personalityEffect: { discipline: 3, balance: -5 },
        },
      ],
    },

    // Career events
    {
      id: "job-opportunity",
      type: "career",
      title: "Job Opportunity",
      description: "You've been offered a new position at another company with higher pay but longer hours.",
      decisions: [
        {
          text: "Accept the new job",
          effects: { career: 10, wealth: 15, happiness: -5, relationships: -5 },
          result: "You accepted the new position. Your career and finances are improving, but you have less free time.",
          deathChance: 0,
        },
        {
          text: "Stay at your current job",
          effects: { happiness: 5, relationships: 5 },
          result: "You decided to stay at your current job. You maintain your work-life balance.",
          deathChance: 0,
        },
      ],
    },
    {
      id: "ethical-dilemma",
      type: "career",
      title: "Ethical Dilemma",
      description:
        "You've discovered unethical practices at your workplace that could be profitable for you if ignored.",
      decisions: [
        {
          text: "Report the unethical practices",
          effects: { career: -10, wealth: -5, happiness: 5 },
          result: "You did the right thing, but it cost you professionally.",
          deathChance: 0,
          personalityEffect: { integrity: 15, empathy: 5 },
        },
        {
          text: "Look the other way",
          effects: { career: 5, wealth: 10, happiness: -5 },
          result: "You benefited financially but feel guilty about your choice.",
          deathChance: 0,
          personalityEffect: { integrity: -10, ambition: 5 },
        },
        {
          text: "Quietly find a new job",
          effects: { career: -5 },
          result: "You left the situation without confrontation.",
          deathChance: 0,
          personalityEffect: { integrity: -3, caution: 5 },
        },
      ],
    },
    {
      id: "layoffs",
      type: "career",
      title: "Company Layoffs",
      description: "Your company announces a round of layoffs due to financial difficulties.",
      decisions: [
        {
          text: "Work harder to prove your value",
          effects: { career: 5, health: -5, happiness: -3 },
          result: "You put in extra hours and effort, securing your position but at a cost to your wellbeing.",
          personalityEffect: { ambition: 5, discipline: 5 },
        },
        {
          text: "Update your resume and look elsewhere",
          effects: { career: Math.random() > 0.5 ? 10 : -5, wealth: Math.random() > 0.5 ? 5 : -5 },
          result:
            Math.random() > 0.5
              ? "You found a better position at another company before the layoffs affected you."
              : "You were laid off, but had already started your job search.",
        },
        {
          text: "Wait and see what happens",
          effects: { happiness: -5 },
          result:
            Math.random() > 0.7
              ? "You were spared from the layoffs and continued your role."
              : "You were laid off and had to scramble to find new employment.",
          personalityEffect: { caution: 5 },
        },
      ],
    },
    {
      id: "promotion-opportunity",
      type: "career",
      title: "Promotion Opportunity",
      description: "A senior position has opened up at your company, but requires relocation.",
      decisions: [
        {
          text: "Apply for the promotion",
          effects: { career: 15, wealth: 10, relationships: -8 },
          result:
            "You got the promotion and relocated, advancing your career but straining your personal relationships.",
          personalityEffect: { ambition: 10 },
        },
        {
          text: "Stay in your current role",
          effects: { relationships: 5, happiness: 3 },
          result: "You prioritized stability and your local connections over career advancement.",
          personalityEffect: { balance: 5 },
        },
      ],
    },
    {
      id: "startup-idea",
      type: "career",
      title: "Startup Idea",
      description:
        "You've developed an innovative business idea that could be successful, but requires leaving your stable job.",
      decisions: [
        {
          text: "Quit your job and pursue the startup",
          effects: { career: Math.random() > 0.3 ? 20 : -15, wealth: Math.random() > 0.3 ? 30 : -20 },
          result:
            Math.random() > 0.3
              ? "Your startup succeeded beyond expectations, bringing wealth and recognition."
              : "Your startup struggled and eventually failed, forcing you to find new employment.",
          deathChance: 0,
          personalityEffect: { risk: 15, ambition: 10 },
        },
        {
          text: "Work on it as a side project",
          effects: { career: 5, wealth: 5, health: -5 },
          result:
            "You developed your idea in your spare time, making modest progress while maintaining financial stability.",
          personalityEffect: { balance: 5, discipline: 5 },
        },
        {
          text: "Abandon the idea",
          effects: { happiness: -5 },
          result: "You decided the risk wasn't worth it and focused on your current career path.",
          personalityEffect: { caution: 10, risk: -5 },
        },
      ],
    },

    // Relationship events
    {
      id: "relationship-decision",
      type: "relationships",
      title: "Relationship Decision",
      description:
        lifeData.relationshipStatus.includes("Married") || lifeData.relationshipStatus.includes("Relationship")
          ? "Your partner wants to take a long vacation together."
          : "Someone interesting has asked you on a date.",
      decisions: [
        {
          text:
            lifeData.relationshipStatus.includes("Married") || lifeData.relationshipStatus.includes("Relationship")
              ? "Take the vacation"
              : "Accept the date",
          effects: { relationships: 10, happiness: 8, wealth: -5, career: -2 },
          result:
            lifeData.relationshipStatus.includes("Married") || lifeData.relationshipStatus.includes("Relationship")
              ? "You enjoyed a wonderful vacation with your partner. Your relationship is stronger."
              : "The date went well and you've started a new relationship.",
          deathChance: 0,
        },
        {
          text:
            lifeData.relationshipStatus.includes("Married") || lifeData.relationshipStatus.includes("Relationship")
              ? "Can't take time off work"
              : "Decline politely",
          effects: { career: 5, relationships: -5, happiness: -3 },
          result:
            lifeData.relationshipStatus.includes("Married") || lifeData.relationshipStatus.includes("Relationship")
              ? "You focused on your career instead. Your partner is disappointed."
              : "You decided to focus on other priorities for now.",
          deathChance: 0,
        },
      ],
    },
    {
      id: "family-crisis",
      type: "relationships",
      title: "Family Crisis",
      description: "A family member is going through a difficult time and needs your support.",
      decisions: [
        {
          text: "Drop everything to help them",
          effects: { relationships: 15, career: -5, wealth: -5 },
          result: "Your support made a significant difference in their life.",
          deathChance: 0,
          personalityEffect: { empathy: 10, selflessness: 15 },
        },
        {
          text: "Offer limited support",
          effects: { relationships: 5, career: -2 },
          result: "You helped when you could while maintaining your own responsibilities.",
          deathChance: 0,
          personalityEffect: { empathy: 5, balance: 10 },
        },
        {
          text: "Explain you're too busy",
          effects: { relationships: -10, career: 3 },
          result: "Your family member was disappointed by your absence.",
          deathChance: 0,
          personalityEffect: { empathy: -10, selfishness: 10 },
        },
      ],
    },
    {
      id: "relationship-conflict",
      type: "relationships",
      title: "Relationship Conflict",
      description:
        lifeData.relationshipStatus.includes("Married") || lifeData.relationshipStatus.includes("Relationship")
          ? "You and your partner are having a serious disagreement about your future together."
          : "You're having a conflict with a close friend over a misunderstanding.",
      decisions: [
        {
          text: "Listen and compromise",
          effects: { relationships: 10, happiness: 5 },
          result: "You worked through the issue together, strengthening your bond.",
          personalityEffect: { empathy: 8, balance: 5 },
        },
        {
          text: "Stand your ground",
          effects: { relationships: -8, happiness: -5 },
          result: "You refused to compromise, creating distance in the relationship.",
          personalityEffect: { integrity: 5, empathy: -5 },
        },
        {
          text: "Take time apart to think",
          effects: { relationships: Math.random() > 0.5 ? 5 : -5 },
          result:
            Math.random() > 0.5
              ? "The space helped you both gain perspective and resolve the issue."
              : "The distance created more problems than it solved.",
        },
      ],
    },
    {
      id: "friendship-opportunity",
      type: "relationships",
      title: "New Social Circle",
      description: "You have an opportunity to join a new social group with different interests than yours.",
      decisions: [
        {
          text: "Embrace the new social circle",
          effects: { relationships: 8, happiness: 5, knowledge: 5 },
          result: "You expanded your social horizons and gained new perspectives.",
          personalityEffect: { adaptability: 10 },
        },
        {
          text: "Stick with your current friends",
          effects: { relationships: 3 },
          result: "You strengthened your existing friendships but missed out on new connections.",
          personalityEffect: { caution: 5 },
        },
        {
          text: "Balance both groups",
          effects: { relationships: 5, happiness: 3, health: -3 },
          result: "You managed to maintain multiple social circles, though it required extra energy.",
          personalityEffect: { balance: 8 },
        },
      ],
    },
    {
      id: "long-distance",
      type: "relationships",
      title: "Long-Distance Relationship",
      description:
        lifeData.relationshipStatus.includes("Married") || lifeData.relationshipStatus.includes("Relationship")
          ? "Your partner has received a job offer in another city that would advance their career significantly."
          : "Someone you're interested in lives far away, and you've been developing a connection online.",
      decisions: [
        {
          text: "Commit to making it work long-distance",
          effects: { relationships: 5, happiness: -5 },
          result: "You decided to try maintaining the relationship despite the distance.",
          personalityEffect: { commitment: 10 },
        },
        {
          text: "Relocate to be together",
          effects: { relationships: 15, career: -10, happiness: Math.random() > 0.5 ? 10 : -5 },
          result:
            Math.random() > 0.5
              ? "Moving was difficult but worth it for the relationship."
              : "You sacrificed too much of your own life and resent the decision.",
          personalityEffect: { selflessness: 15 },
        },
        {
          text: "End the relationship",
          effects: { relationships: -10, happiness: -10, career: 5 },
          result: "You decided a long-distance relationship wouldn't work for you.",
          personalityEffect: { caution: 5 },
        },
      ],
    },

    // Wealth events
    {
      id: "investment-opportunity",
      type: "wealth",
      title: "Investment Opportunity",
      description: "A friend has suggested an investment opportunity that seems promising but risky.",
      decisions: [
        {
          text: "Invest a significant amount",
          effects: { wealth: Math.random() > 0.5 ? 20 : -15 },
          result:
            Math.random() > 0.5
              ? "Your investment paid off handsomely! Your wealth has increased significantly."
              : "Unfortunately, the investment didn't work out. You lost money.",
          deathChance: 0,
        },
        {
          text: "Invest a small amount",
          effects: { wealth: Math.random() > 0.5 ? 8 : -5 },
          result:
            Math.random() > 0.5
              ? "Your cautious investment paid off. You made a modest profit."
              : "The investment didn't work out, but your cautious approach limited your losses.",
          deathChance: 0,
        },
        {
          text: "Pass on this opportunity",
          effects: {},
          result: "You decided not to risk your money on this opportunity.",
          deathChance: 0,
        },
      ],
    },
    {
      id: "real-estate",
      type: "wealth",
      title: "Real Estate Decision",
      description: "Property values in your area are changing rapidly, affecting your housing situation.",
      decisions: [
        {
          text: "Buy property now",
          effects: { wealth: Math.random() > 0.6 ? 25 : -15 },
          result:
            Math.random() > 0.6
              ? "Your timing was perfect. The property appreciated significantly."
              : "The market turned shortly after your purchase, reducing your property value.",
          personalityEffect: { risk: 5 },
        },
        {
          text: "Continue renting",
          effects: { wealth: -5 },
          result: "You avoided the risks of ownership but continued to pay rent without building equity.",
          personalityEffect: { caution: 5 },
        },
        {
          text: "Downsize to save money",
          effects: { wealth: 10, happiness: -5 },
          result: "You reduced your living expenses but sacrificed some comfort and space.",
          personalityEffect: { discipline: 8 },
        },
      ],
    },
    {
      id: "unexpected-expense",
      type: "wealth",
      title: "Unexpected Expense",
      description: "You're faced with a sudden, significant expense you hadn't budgeted for.",
      decisions: [
        {
          text: "Use your emergency fund",
          effects: { wealth: -10 },
          result: "You covered the expense with your savings, demonstrating the value of financial planning.",
          personalityEffect: { discipline: 5 },
        },
        {
          text: "Take on debt to cover it",
          effects: { wealth: -15, happiness: -5 },
          result: "You borrowed money to handle the expense, adding to your financial stress.",
          personalityEffect: { risk: 5 },
        },
        {
          text: "Ask family for help",
          effects: { wealth: -5, relationships: Math.random() > 0.5 ? -5 : 5 },
          result:
            Math.random() > 0.5
              ? "Your family helped, but it created some tension."
              : "Your family was happy to help, bringing you closer together.",
          personalityEffect: { pride: -5 },
        },
      ],
    },
    {
      id: "financial-windfall",
      type: "wealth",
      title: "Unexpected Windfall",
      description: "You've unexpectedly received a significant sum of money.",
      decisions: [
        {
          text: "Invest it all",
          effects: { wealth: 20 },
          result: "You put the money to work, growing your wealth for the future.",
          personalityEffect: { discipline: 10 },
        },
        {
          text: "Save some, spend some",
          effects: { wealth: 10, happiness: 10 },
          result: "You balanced immediate enjoyment with long-term financial security.",
          personalityEffect: { balance: 10 },
        },
        {
          text: "Treat yourself",
          effects: { wealth: 0, happiness: 15 },
          result: "You enjoyed the windfall with experiences and purchases that brought you joy.",
          personalityEffect: { discipline: -5, happiness: 10 },
        },
      ],
    },

    // Knowledge events
    {
      id: "learning-opportunity",
      type: "knowledge",
      title: "Learning Opportunity",
      description: "You've found a course that could enhance your skills in your field.",
      decisions: [
        {
          text: "Take the course",
          effects: { knowledge: 10, career: 5, wealth: -3 },
          result: "You completed the course and gained valuable knowledge and skills.",
          deathChance: 0,
        },
        {
          text: "Skip it, too busy",
          effects: {},
          result: "You decided your current schedule is too full to take on more learning.",
          deathChance: 0,
        },
      ],
    },
    {
      id: "mentor-opportunity",
      type: "knowledge",
      title: "Potential Mentor",
      description: "Someone you admire in your field has offered to mentor you.",
      decisions: [
        {
          text: "Accept and commit fully",
          effects: { knowledge: 15, career: 10, happiness: 5 },
          result: "The mentorship transformed your understanding and opened new opportunities.",
          personalityEffect: { discipline: 5, ambition: 5 },
        },
        {
          text: "Accept but maintain boundaries",
          effects: { knowledge: 8, career: 5 },
          result: "You learned valuable lessons while preserving your independence.",
          personalityEffect: { balance: 5 },
        },
        {
          text: "Decline politely",
          effects: { career: -3 },
          result: "You missed a valuable opportunity for growth and connection.",
          personalityEffect: { independence: 5 },
        },
      ],
    },
    {
      id: "creative-project",
      type: "knowledge",
      title: "Creative Project",
      description: "You have an idea for a creative project that would require significant time investment.",
      decisions: [
        {
          text: "Pursue it passionately",
          effects: { creativity: 15, happiness: 10, career: Math.random() > 0.7 ? 15 : 0 },
          result:
            Math.random() > 0.7
              ? "Your project was a success and brought recognition in your field."
              : "The project brought personal fulfillment though it didn't gain wide recognition.",
          personalityEffect: { creativity: 10 },
        },
        {
          text: "Work on it casually",
          effects: { creativity: 5, happiness: 5 },
          result: "You enjoyed the creative outlet without pressure, making steady progress.",
          personalityEffect: { balance: 5 },
        },
        {
          text: "Shelve the idea for now",
          effects: { happiness: -3 },
          result: "You decided to focus on other priorities, putting your creative ambitions on hold.",
          personalityEffect: { creativity: -5 },
        },
      ],
    },
    {
      id: "language-learning",
      type: "knowledge",
      title: "Language Learning",
      description: "You have an opportunity to learn a new language that could expand your horizons.",
      decisions: [
        {
          text: "Commit to becoming fluent",
          effects: { knowledge: 15, career: 5, happiness: 5 },
          result: "You dedicated yourself to mastering the language, opening new cultural and professional doors.",
          personalityEffect: { discipline: 10, adaptability: 5 },
        },
        {
          text: "Learn the basics",
          effects: { knowledge: 5, happiness: 3 },
          result: "You gained enough proficiency to enhance your travels and cultural appreciation.",
          personalityEffect: { adaptability: 3 },
        },
        {
          text: "Focus on other skills",
          effects: {},
          result: "You decided your time would be better spent developing different abilities.",
        },
      ],
    },

    // Happiness events
    {
      id: "hobby-interest",
      type: "happiness",
      title: "Hobby Interest",
      description: "You've discovered a new hobby that looks interesting.",
      decisions: [
        {
          text: "Pursue this hobby",
          effects: { happiness: 8, wealth: -2, knowledge: 3 },
          result: "You've started enjoying your new hobby. It brings you joy and relaxation.",
          deathChance: 0,
        },
        {
          text: "No time for hobbies",
          effects: { career: 2, happiness: -3 },
          result: "You decided to focus on work instead of leisure activities.",
          deathChance: 0,
        },
      ],
    },
    {
      id: "travel-opportunity",
      type: "happiness",
      title: "Travel Opportunity",
      description: "You have a chance to travel to a place you've always wanted to visit.",
      decisions: [
        {
          text: "Take the trip",
          effects: { happiness: 15, wealth: -10, knowledge: 8 },
          result:
            "The journey was everything you hoped for, creating lasting memories and broadening your perspective.",
          personalityEffect: { adaptability: 5, creativity: 5 },
        },
        {
          text: "Save the money for later",
          effects: { wealth: 5, happiness: -5 },
          result: "You prioritized financial security over the experience.",
          personalityEffect: { discipline: 5, caution: 5 },
        },
        {
          text: "Take a shorter, less expensive trip",
          effects: { happiness: 8, wealth: -5, knowledge: 5 },
          result: "You found a compromise that allowed you to travel while being financially responsible.",
          personalityEffect: { balance: 8 },
        },
      ],
    },
    {
      id: "work-life-balance",
      type: "happiness",
      title: "Work-Life Balance",
      description: "You've been working intensely and neglecting your personal life.",
      decisions: [
        {
          text: "Establish firm boundaries",
          effects: { happiness: 10, health: 8, career: -3 },
          result: "You reclaimed your personal time and saw improvements in your overall wellbeing.",
          personalityEffect: { balance: 10, discipline: 5 },
        },
        {
          text: "Continue prioritizing work",
          effects: { career: 8, happiness: -8, health: -5, relationships: -5 },
          result: "Your career advanced, but at a significant cost to your personal happiness and relationships.",
          personalityEffect: { ambition: 10, balance: -10 },
        },
        {
          text: "Take a vacation",
          effects: { happiness: 15, health: 10, wealth: -5, career: -2 },
          result: "The break gave you perspective and renewed energy, though you fell behind at work temporarily.",
          personalityEffect: { balance: 5 },
        },
      ],
    },
    {
      id: "pet-adoption",
      type: "happiness",
      title: "Pet Adoption",
      description: "You're considering adopting a pet that needs a home.",
      decisions: [
        {
          text: "Adopt the pet",
          effects: { happiness: 15, wealth: -5, relationships: 3 },
          result: "Your new companion brings joy and purpose to your daily life.",
          personalityEffect: { empathy: 8, responsibility: 10 },
        },
        {
          text: "Foster temporarily",
          effects: { happiness: 8, wealth: -2 },
          result: "You provided care while maintaining flexibility, helping both the animal and yourself.",
          personalityEffect: { empathy: 5, balance: 5 },
        },
        {
          text: "Decide against it",
          effects: {},
          result: "You recognized that now isn't the right time for the responsibility of pet ownership.",
          personalityEffect: { caution: 5 },
        },
      ],
    },

    // Major life events
    {
      id: "major-move",
      type: "major",
      title: "Major Life Decision",
      description: "You're considering moving to a new city for a fresh start.",
      decisions: [
        {
          text: "Move to a new city",
          effects: { happiness: 10, relationships: -5, career: Math.random() > 0.5 ? 10 : -5 },
          result:
            Math.random() > 0.5
              ? "You moved to a new city and found exciting opportunities. It was a good decision!"
              : "The move was challenging. You're still adjusting to your new environment.",
          deathChance: 0.01, // Small chance of accident during move
        },
        {
          text: "Stay where you are",
          effects: { relationships: 5 },
          result: "You decided to stay in your current location, maintaining your established connections.",
          deathChance: 0,
        },
      ],
    },
    {
      id: "life-purpose",
      type: "major",
      title: "Life Purpose Reflection",
      description: "You're questioning your life's direction and purpose.",
      decisions: [
        {
          text: "Make a radical change",
          effects: { happiness: Math.random() > 0.5 ? 20 : -10, career: Math.random() > 0.5 ? 15 : -15 },
          result:
            Math.random() > 0.5
              ? "Your bold decision led to a more fulfilling path aligned with your values."
              : "The dramatic change disrupted your life more than expected.",
          personalityEffect: { risk: 15, adaptability: 10 },
        },
        {
          text: "Seek guidance (therapy, mentorship)",
          effects: { happiness: 10, knowledge: 8, wealth: -5 },
          result: "Professional guidance helped you find clarity without drastic changes.",
          personalityEffect: { intelligence: 5, balance: 5 },
        },
        {
          text: "Make small, incremental changes",
          effects: { happiness: 5, career: 3 },
          result: "Gradual adjustments helped you align your life more closely with your values.",
          personalityEffect: { caution: 5, discipline: 5 },
        },
      ],
    },
    {
      id: "family-planning",
      type: "major",
      title: "Family Planning",
      description:
        lifeData.relationshipStatus.includes("Married") || lifeData.relationshipStatus.includes("Relationship")
          ? "You and your partner are discussing whether to have children."
          : "You're considering your future family plans.",
      decisions: [
        {
          text: "Decide to have children",
          effects: { happiness: Math.random() > 0.5 ? 20 : -10, wealth: -15, career: -10, relationships: 10 },
          result:
            Math.random() > 0.5
              ? "Parenthood brings challenges but also profound joy and meaning to your life."
              : "Parenthood is more demanding than you expected, straining your resources and relationships.",
          personalityEffect: { responsibility: 20, selflessness: 15 },
        },
        {
          text: "Decide against having children",
          effects: { wealth: 10, career: 10, happiness: Math.random() > 0.5 ? 10 : -5 },
          result: "You chose a child-free life, focusing on other sources of fulfillment and connection.",
          personalityEffect: { independence: 10 },
        },
        {
          text: "Postpone the decision",
          effects: {},
          result: "You decided to revisit the question later when circumstances might be different.",
          personalityEffect: { caution: 5 },
        },
      ],
    },

    // Accident events
    {
      id: "traffic-incident",
      type: "accident",
      title: "Traffic Incident",
      description: "While driving, you notice a car speeding toward an intersection you're about to enter.",
      decisions: [
        {
          text: "Slam on the brakes",
          effects: { health: -5 },
          result: "You managed to avoid a major collision but suffered minor injuries from the sudden stop.",
          deathChance: 0.02,
        },
        {
          text: "Swerve to avoid the car",
          effects: { health: -10 },
          result: "You avoided the other car but crashed into a roadside object.",
          deathChance: 0.15,
        },
        {
          text: "Continue through cautiously",
          effects: {},
          result: "The other driver managed to stop in time. You avoided an accident through sheer luck.",
          deathChance: 0.08,
        },
      ],
    },
    {
      id: "home-accident",
      type: "accident",
      title: "Home Emergency",
      description: "You discover a potentially dangerous situation in your home that needs immediate attention.",
      decisions: [
        {
          text: "Handle it yourself",
          effects: { wealth: -3, health: Math.random() > 0.7 ? 0 : -10 },
          result:
            Math.random() > 0.7
              ? "You successfully resolved the issue, saving money on professional help."
              : "Your DIY attempt made things worse and resulted in injury.",
          deathChance: 0.05,
          personalityEffect: { risk: 5 },
        },
        {
          text: "Call a professional",
          effects: { wealth: -10 },
          result: "The professional fixed the problem safely and properly.",
          deathChance: 0,
          personalityEffect: { caution: 5 },
        },
        {
          text: "Ignore it for now",
          effects: { wealth: Math.random() > 0.3 ? -20 : 0, health: Math.random() > 0.5 ? -15 : 0 },
          result:
            Math.random() > 0.3
              ? "The problem worsened significantly, causing major damage and potential health hazards."
              : "Surprisingly, the issue resolved itself without intervention.",
          deathChance: 0.1,
          personalityEffect: { caution: -10 },
        },
      ],
    },

    // Risk events
    {
      id: "adventure-opportunity",
      type: "risk",
      title: "Adventure Opportunity",
      description: "Friends have invited you on an exciting but potentially dangerous adventure.",
      decisions: [
        {
          text: "Join the adventure",
          effects: { happiness: 15, health: -5 },
          result: "The adventure was thrilling and gave you memories to last a lifetime.",
          deathChance: 0.1, // Significant risk
          personalityEffect: { risk: 10 }, // Increases risk-taking personality trait
        },
        {
          text: "Decline politely",
          effects: { happiness: -3 },
          result: "You missed out on the experience but stayed safe.",
          deathChance: 0,
          personalityEffect: { caution: 5 }, // Increases cautious personality trait
        },
      ],
    },
    {
      id: "risky-shortcut",
      type: "risk",
      title: "Risky Shortcut",
      description: "You discover a way to achieve a goal much faster, but it involves bending rules or taking risks.",
      decisions: [
        {
          text: "Take the shortcut",
          effects: { career: Math.random() > 0.5 ? 15 : -20, wealth: Math.random() > 0.5 ? 10 : -15 },
          result:
            Math.random() > 0.5
              ? "The risk paid off, accelerating your progress significantly."
              : "The shortcut backfired, causing serious setbacks and damaging your reputation.",
          personalityEffect: { risk: 10, integrity: -10 },
        },
        {
          text: "Follow the proper path",
          effects: { career: 5, integrity: 10 },
          result: "Your ethical approach took longer but built a solid foundation for sustainable success.",
          personalityEffect: { integrity: 10, discipline: 5 },
        },
      ],
    },
    {
      id: "extreme-sports",
      type: "risk",
      title: "Extreme Sports Opportunity",
      description: "You've been invited to try an extremely dangerous sport with a high fatality rate.",
      decisions: [
        {
          text: "Take the risk and try it",
          effects: { happiness: 20, health: -10 },
          result: "You survived the experience and felt an incredible adrenaline rush!",
          deathChance: 0.3, // Very high chance of death
          deathResult: "The activity proved too dangerous. You suffered a fatal accident.",
        },
        {
          text: "Decline the invitation",
          effects: { happiness: -5 },
          result: "You chose safety over the thrill. Perhaps it was the wiser choice.",
          deathChance: 0,
        },
      ],
    },
    {
      id: "dangerous-shortcut",
      type: "risk",
      title: "Dangerous Shortcut",
      description: "You discover a shortcut through a notoriously dangerous area that could save you a lot of time.",
      decisions: [
        {
          text: "Take the shortcut",
          effects: { happiness: 5 },
          result: "You made it through safely and saved valuable time.",
          deathChance: 0.25,
          deathResult: "You were attacked in the dangerous area and didn't survive.",
        },
        {
          text: "Take the longer, safer route",
          effects: { happiness: -2 },
          result: "Better safe than sorry. You arrived late but unharmed.",
          deathChance: 0,
        },
      ],
    },
    {
      id: "mysterious-illness",
      type: "health",
      title: "Mysterious Symptoms",
      description: "You've been experiencing strange symptoms that could indicate a serious condition.",
      decisions: [
        {
          text: "Ignore it, it's probably nothing",
          effects: { happiness: 2 },
          result: "The symptoms eventually went away on their own.",
          deathChance: 0.4,
          deathResult: "The symptoms were signs of a serious condition that became fatal when left untreated.",
        },
        {
          text: "See a doctor immediately",
          effects: { wealth: -10, health: 5 },
          result: "The doctor diagnosed and treated your condition before it became serious.",
          deathChance: 0.05,
          deathResult: "Despite seeking medical attention, the condition was too advanced and proved fatal.",
        },
      ],
    },

    // Disaster events
    {
      id: "natural-disaster",
      type: "disaster",
      title: "Natural Disaster",
      description: "A severe natural disaster is approaching your area.",
      decisions: [
        {
          text: "Evacuate immediately",
          effects: { wealth: -10 },
          result: "You escaped safely but lost some possessions.",
          deathChance: 0.01,
        },
        {
          text: "Prepare to shelter in place",
          effects: { wealth: -5 },
          result: "You weathered the disaster at home with adequate preparations.",
          deathChance: 0.1,
        },
        {
          text: "Ignore the warnings",
          effects: {},
          result: "You were unprepared when the disaster struck.",
          deathChance: 0.3,
        },
      ],
      rare: true, // This is a rare event
    },
    {
      id: "pandemic",
      type: "disaster",
      title: "Pandemic Outbreak",
      description: "A contagious disease is spreading rapidly in your region.",
      decisions: [
        {
          text: "Follow all safety protocols strictly",
          effects: { happiness: -5, relationships: -5, health: 5 },
          result: "Your precautions kept you safe but isolated.",
          deathChance: 0.02,
        },
        {
          text: "Take moderate precautions",
          effects: { happiness: -2, relationships: -2 },
          result: "You balanced safety with maintaining some normalcy.",
          deathChance: 0.08,
        },
        {
          text: "Continue life as normal",
          effects: { happiness: 3, relationships: 0 },
          result: "You maintained your lifestyle despite the risks.",
          deathChance: 0.15,
        },
      ],
      rare: true,
    },

    // Unique events
    {
      id: "lottery",
      type: "wealth",
      title: "Lottery Ticket",
      description: "You have an opportunity to buy a lottery ticket with a massive jackpot.",
      decisions: [
        {
          text: "Buy multiple tickets",
          effects: { wealth: Math.random() > 0.99 ? 100 : -3 },
          result:
            Math.random() > 0.99
              ? "Against all odds, you won a life-changing sum of money!"
              : "You spent money on tickets with nothing to show for it.",
          personalityEffect: { risk: 5 },
        },
        {
          text: "Buy a single ticket",
          effects: { wealth: Math.random() > 0.995 ? 100 : -1 },
          result:
            Math.random() > 0.995
              ? "Incredibly, your single ticket won the jackpot!"
              : "Your ticket wasn't a winner this time.",
        },
        {
          text: "Skip the lottery",
          effects: {},
          result: "You saved your money, recognizing the astronomical odds against winning.",
          personalityEffect: { caution: 3 },
        },
      ],
      rare: true,
    },
    {
      id: "inheritance",
      type: "wealth",
      title: "Unexpected Inheritance",
      description: "A distant relative has passed away and left you a surprising inheritance.",
      decisions: [
        {
          text: "Accept and invest wisely",
          effects: { wealth: 30 },
          result: "You honored their memory by using the inheritance to secure your financial future.",
          personalityEffect: { discipline: 5 },
        },
        {
          text: "Accept and enjoy it",
          effects: { wealth: 20, happiness: 10 },
          result: "You used the inheritance to enhance your life with experiences and comforts.",
          personalityEffect: { happiness: 5 },
        },
        {
          text: "Donate a significant portion",
          effects: { wealth: 10, happiness: 15 },
          result: "Your generosity helped others while still improving your own situation.",
          personalityEffect: { empathy: 15, selflessness: 10 },
        },
      ],
      rare: true,
    },
    {
      id: "celebrity-encounter",
      type: "happiness",
      title: "Celebrity Encounter",
      description: "You unexpectedly meet a famous person you've always admired.",
      decisions: [
        {
          text: "Ask for advice and connection",
          effects: { happiness: 10, career: Math.random() > 0.7 ? 15 : 0 },
          result:
            Math.random() > 0.7
              ? "The conversation led to a valuable professional connection."
              : "You had a meaningful exchange that you'll always remember.",
          personalityEffect: { ambition: 5 },
        },
        {
          text: "Just take a photo and autograph",
          effects: { happiness: 5 },
          result: "You captured the moment and have a memento of the encounter.",
        },
        {
          text: "Respect their privacy and just say hello",
          effects: { happiness: 3 },
          result: "They appreciated your consideration, leading to a brief but genuine interaction.",
          personalityEffect: { empathy: 5 },
        },
      ],
      rare: true,
    },
  ]

  // Add this function to handle personality changes based on decisions
  const updatePersonality = (decision: any) => {
    if (!decision.personalityEffect) return

    // Create a copy of the current personality
    const updatedPersonality = { ...personality }

    // Apply the personality effects
    Object.entries(decision.personalityEffect).forEach(([trait, change]: [string, any]) => {
      if (trait in updatedPersonality) {
        updatedPersonality[trait as keyof typeof updatedPersonality] += change
      } else {
        updatedPersonality[trait as keyof typeof updatedPersonality] = 50 + change
      }

      // Cap personality traits between 0 and 100
      updatedPersonality[trait as keyof typeof updatedPersonality] = Math.max(
        0,
        Math.min(100, updatedPersonality[trait as keyof typeof updatedPersonality]),
      )
    })

    setPersonality(updatedPersonality)

    // Log personality changes
    const changedTraits = Object.entries(decision.personalityEffect)
      .map(([trait, change]: [string, any]) => `${trait} ${change > 0 ? "+" : ""}${change}`)
      .join(", ")

    setEventLog((prev) => [`Personality changed: ${changedTraits}`, ...prev])
  }

  // Add this function to handle death events
  const handleDeath = (cause: string) => {
    setIsPaused(true)

    // Create a death message
    const deathMessage = `Age ${currentAge}: ${characterName} has died. ${cause}`

    // Add to event log
    setEventLog((prev) => [deathMessage, ...prev])

    // Show death notification with more impact
    toast({
      title: "Life Has Ended",
      description: deathMessage,
      variant: "destructive",
      duration: 5000, // Show for longer
    })

    // Add final achievement
    if (!achievements.includes("Life Complete")) {
      setAchievements((prev) => [...prev, "Life Complete"])
      if (modeConfig.showGameElements) {
        onEarnCoins(100) // Bonus coins for completing a life
      }
    }

    // Set age to life expectancy to indicate end of life
    setCurrentAge(lifeData.lifeExpectancy)

    // Add a special death event to the timeline
    if (!lifeEvents.some((event) => event.event === "Death")) {
      setLifeEvents((prev) => [
        ...prev,
        {
          age: currentAge,
          event: "Death",
          description: cause,
        },
      ])
    }
  }

  // Check for achievements based on stats
  const checkForAchievements = useCallback(() => {
    const newAchievements = []

    if (stats.career >= 90 && !achievements.includes("Career Master")) {
      newAchievements.push("Career Master")
    }

    if (stats.relationships >= 90 && !achievements.includes("Relationship Guru")) {
      newAchievements.push("Relationship Guru")
    }

    if (stats.wealth >= 90 && !achievements.includes("Wealthy Elite")) {
      newAchievements.push("Wealthy Elite")
    }

    if (stats.happiness >= 90 && !achievements.includes("Blissful Life")) {
      newAchievements.push("Blissful Life")
    }

    if (stats.health >= 90 && !achievements.includes("Peak Health")) {
      newAchievements.push("Peak Health")
    }

    if (stats.knowledge >= 90 && !achievements.includes("Knowledge Seeker")) {
      newAchievements.push("Knowledge Seeker")
    }

    if (
      stats.career >= 70 &&
      stats.relationships >= 70 &&
      stats.happiness >= 70 &&
      !achievements.includes("Balanced Life")
    ) {
      newAchievements.push("Balanced Life")
    }

    if (newAchievements.length > 0) {
      setAchievements((prev) => [...prev, ...newAchievements])

      // Add to event log
      newAchievements.forEach((achievement) => {
        setEventLog((prev) => [`Achievement unlocked: ${achievement}!`, ...prev])

        // Show toast
        toast({
          title: "Achievement Unlocked!",
          description: achievement,
        })

        // Reward player with coins for achievements
        if (modeConfig.showGameElements) {
          onEarnCoins(10)
        }
      })
    }
  }, [stats, achievements, toast, onEarnCoins, modeConfig.showGameElements])

  // Check for possessions based on wealth
  const checkForPossessions = useCallback(() => {
    const newPossessions = []

    if (stats.wealth >= 30 && !possessions.includes("Car")) {
      newPossessions.push("Car")
    }

    if (stats.wealth >= 50 && !possessions.includes("Apartment")) {
      newPossessions.push("Apartment")
    }

    if (stats.wealth >= 70 && !possessions.includes("House")) {
      newPossessions.push("House")
    }

    if (stats.wealth >= 85 && !possessions.includes("Vacation Home")) {
      newPossessions.push("Vacation Home")
    }

    if (stats.wealth >= 95 && !possessions.includes("Luxury Yacht")) {
      newPossessions.push("Luxury Yacht")
    }

    if (newPossessions.length > 0) {
      setPossessions((prev) => [...prev, ...newPossessions])

      // Add to event log
      newPossessions.forEach((possession) => {
        setEventLog((prev) => [`New possession acquired: ${possession}!`, ...prev])
      })
    }
  }, [stats.wealth, possessions])

  // Handle decision selection
  const handleDecision = useCallback(
    (decision: any) => {
      // Check for death based on decision FIRST, before applying other effects
      if (decision.deathChance && Math.random() < decision.deathChance) {
        // Character has died - create a more detailed death message
        const deathCause = decision.deathResult || decision.result || "Died due to your decision."
        handleDeath(deathCause)
        return // Stop processing other effects if death occurs
      }

      // Work out the changes the player will ACTUALLY see. This mirrors the
      // clamping applied below, so a +15 effect on a stat already at 95 is
      // reported as +5 rather than +15. Nothing here alters the outcome.
      const appliedChanges: Array<{ label: string; delta: number }> = []

      if (decision.effects) {
        Object.entries(decision.effects).forEach(([stat, change]: [string, any]) => {
          if (stat in stats && typeof change === "number") {
            const before = stats[stat as keyof typeof stats]
            const after = Math.max(0, Math.min(100, before + change))
            if (after !== before) {
              appliedChanges.push({ label: STAT_LABELS[stat] ?? stat, delta: after - before })
            }
          }
        })
      }

      if (decision.personalityEffect) {
        Object.entries(decision.personalityEffect).forEach(([trait, change]: [string, any]) => {
          if (typeof change !== "number") return
          const current = (personality as Record<string, number>)[trait]
          const before = typeof current === "number" ? current : 50
          const after = Math.max(0, Math.min(100, before + change))
          if (after !== before) {
            appliedChanges.push({
              label: trait.charAt(0).toUpperCase() + trait.slice(1),
              delta: after - before,
            })
          }
        })
      }

      setDecisionChanges(appliedChanges.length > 0 ? appliedChanges : null)

      // Apply effects to stats
      setStats((prevStats) => {
        const newStats = { ...prevStats }

        // Apply effects
        if (decision.effects) {
          Object.entries(decision.effects).forEach(([stat, change]: [string, any]) => {
            if (stat in newStats) {
              newStats[stat as keyof typeof newStats] = Math.max(
                0,
                Math.min(100, newStats[stat as keyof typeof newStats] + change),
              )
            }
          })
        }

        return newStats
      })

      // Update personality based on decision
      if (decision.personalityEffect) {
        updatePersonality(decision)
      }

      // Add to event log
      setEventLog((prev) => [decision.result, ...prev])

      // Check for achievements based on stats
      checkForAchievements()

      // Check for possessions based on wealth
      checkForPossessions()

      // Hide decision panel
      setShowDecision(false)

      // Resume simulation
      setIsPaused(false)

      // Add fun reactions and celebration effects
      if (modeConfig.showGameElements) {
        // Generate fun reactions
        const reactions = [
          "💪 Great choice!", "🎉 Nice decision!", "✨ Smart move!", 
          "🚀 Life is an adventure!", "💎 You're doing great!", "🌟 Keep it up!"
        ]
        const randomReaction = reactions[Math.floor(Math.random() * reactions.length)]
        setReactions(prev => [randomReaction, ...prev.slice(0, 4)])
        
        // Show celebration for major positive outcomes
        const totalPositiveEffect = Object.values(decision.effects || {})
          .filter((value: any) => typeof value === 'number' && value > 0)
          .reduce((sum: number, value: any) => sum + value, 0)
        
        if (totalPositiveEffect > 15) {
          setShowCelebration(true)
          setTimeout(() => setShowCelebration(false), 2000)
        }
        
        // Reward coins based on decision impact
        const coinReward = Math.max(3, Math.min(15, Math.floor(totalPositiveEffect / 2) + 5))
        onEarnCoins(coinReward)
        
        // Trigger mini-game for certain decision types
        if (currentEvent?.type === 'career' && Math.random() < 0.3) {
          setMiniGameType('career')
          setMiniGameActive(true)
        } else if (currentEvent?.type === 'health' && Math.random() < 0.25) {
          setMiniGameType('health')
          setMiniGameActive(true)
        }
      }

      // Add this event ID to used events
      if (currentEvent && currentEvent.id) {
        setUsedEventIds((prev) => [...prev, currentEvent.id])
      }
    },
    [
      onEarnCoins,
      personality,
      stats,
      currentEvent,
      checkForAchievements,
      checkForPossessions,
      modeConfig.showGameElements,
    ],
  )

  // AI-generated dynamic event system
  const generateDynamicEvent = useCallback(() => {
    const eventTypes = ['health', 'career', 'relationships', 'wealth', 'knowledge', 'happiness']
    
    // Weight event types based on current stats and personality
    const getEventTypeWeights = () => {
      const weights = {
        health: stats.health < 40 ? 3 : stats.health < 70 ? 2 : 1,
        career: personality.ambition > 70 ? 3 : currentAge > 50 ? 1 : 2,
        relationships: personality.empathy > 70 ? 3 : stats.relationships < 50 ? 2 : 1,
        wealth: stats.wealth < 30 ? 3 : personality.risk > 60 ? 2 : 1,
        knowledge: personality.intelligence > 70 ? 3 : currentAge < 35 ? 2 : 1,
        happiness: stats.happiness < 40 ? 3 : 1
      }
      return weights
    }
    
    // Select event type based on weights
    const weights = getEventTypeWeights()
    const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0)
    let randomValue = Math.random() * totalWeight
    let selectedType = 'happiness'
    
    for (const [type, weight] of Object.entries(weights)) {
      randomValue -= weight
      if (randomValue <= 0) {
        selectedType = type
        break
      }
    }
    
    // Generate context-aware scenarios
    const generateScenario = (type: string) => {
      const scenarios = {
        health: [
          {
            setup: currentAge > 50 ? "You're experiencing age-related health concerns" : "You're feeling unusually tired lately",
            options: [
              { text: "See a doctor immediately", effects: { health: 8, wealth: -5 } },
              { text: "Try self-care remedies first", effects: { health: 3 } },
              { text: "Ignore it and hope it passes", effects: { health: -5 }, deathChance: 0.05 }
            ]
          },
          {
            setup: "A new fitness trend is popular among your peers",
            options: [
              { text: "Join enthusiastically", effects: { health: 10, happiness: 5, relationships: 3 } },
              { text: "Try it moderately", effects: { health: 5, happiness: 2 } },
              { text: "Stick to your current routine", effects: { health: 1 } }
            ]
          },
          {
            setup: stats.wealth > 70 ? "You can afford premium healthcare" : "Healthcare costs are becoming a concern",
            options: [
              { text: "Invest in preventive care", effects: { health: 12, wealth: -8 } },
              { text: "Use standard healthcare", effects: { health: 5, wealth: -3 } },
              { text: "Minimize medical expenses", effects: { health: -3, wealth: 2 } }
            ]
          }
        ],
        career: [
          {
            setup: currentAge < 35 ? "A mentor offers guidance on your career path" : "You're considering a major career change",
            options: [
              { text: "Embrace the opportunity", effects: { career: 12, knowledge: 8, wealth: 5 } },
              { text: "Be cautiously optimistic", effects: { career: 6, knowledge: 4 } },
              { text: "Decline politely", effects: { career: -2 } }
            ]
          },
          {
            setup: "Your industry is rapidly changing due to new technology",
            options: [
              { text: "Invest heavily in learning new skills", effects: { career: 15, knowledge: 12, wealth: -5 } },
              { text: "Adapt gradually", effects: { career: 8, knowledge: 6 } },
              { text: "Resist the changes", effects: { career: -8, knowledge: -3 } }
            ]
          },
          {
            setup: personality.risk > 60 ? "You're considering starting your own business" : "A stable but boring job opportunity arises",
            options: [
              { text: "Take the leap", effects: { career: Math.random() > 0.4 ? 20 : -10, wealth: Math.random() > 0.4 ? 15 : -15 } },
              { text: "Research more first", effects: { career: 3, knowledge: 5 } },
              { text: "Stay with current situation", effects: { career: 1, happiness: -2 } }
            ]
          }
        ],
        relationships: [
          {
            setup: stats.relationships < 50 ? "You realize you've been neglecting your relationships" : "Your social circle wants to expand",
            options: [
              { text: "Make significant effort to reconnect", effects: { relationships: 12, happiness: 8, career: -3 } },
              { text: "Gradually improve social connections", effects: { relationships: 6, happiness: 4 } },
              { text: "Focus on work instead", effects: { relationships: -3, career: 5 } }
            ]
          },
          {
            setup: currentAge > 30 && lifeData.relationshipStatus.includes('Single') ? "Friends are pressuring you about settling down" : "Relationship conflicts are causing stress",
            options: [
              { text: "Address the issue directly", effects: { relationships: 10, happiness: 5 } },
              { text: "Seek compromise", effects: { relationships: 6, happiness: 2 } },
              { text: "Avoid confrontation", effects: { relationships: -5, happiness: -3 } }
            ]
          },
          {
            setup: "A family member needs significant support",
            options: [
              { text: "Drop everything to help", effects: { relationships: 15, career: -8, wealth: -5 } },
              { text: "Provide balanced support", effects: { relationships: 8, career: -3 } },
              { text: "Offer minimal help", effects: { relationships: -5, career: 2 } }
            ]
          }
        ],
        wealth: [
          {
            setup: stats.wealth < 40 ? "Unexpected financial pressure is mounting" : "A risky but potentially profitable investment appears",
            options: [
              { text: "Take calculated risks", effects: { wealth: Math.random() > 0.5 ? 15 : -8 } },
              { text: "Play it safe", effects: { wealth: 3, happiness: -2 } },
              { text: "Seek professional advice", effects: { wealth: 8, knowledge: 5 } }
            ]
          },
          {
            setup: "Your spending habits are being questioned",
            options: [
              { text: "Drastically cut expenses", effects: { wealth: 12, happiness: -5 } },
              { text: "Make moderate adjustments", effects: { wealth: 6, happiness: -2 } },
              { text: "Continue current lifestyle", effects: { wealth: -5, happiness: 3 } }
            ]
          },
          {
            setup: currentAge > 45 ? "Retirement planning becomes urgent" : "You're considering a major purchase",
            options: [
              { text: "Make it a priority", effects: { wealth: currentAge > 45 ? 10 : -10, happiness: currentAge > 45 ? 5 : 8 } },
              { text: "Plan gradually", effects: { wealth: 3, happiness: 2 } },
              { text: "Deal with it later", effects: { wealth: -3, happiness: -2 } }
            ]
          }
        ],
        knowledge: [
          {
            setup: personality.intelligence > 70 ? "An advanced learning opportunity presents itself" : "You feel intellectually stagnant",
            options: [
              { text: "Pursue it intensively", effects: { knowledge: 15, career: 8, wealth: -5 } },
              { text: "Learn at your own pace", effects: { knowledge: 8, happiness: 3 } },
              { text: "Skip this opportunity", effects: { knowledge: -2, career: -2 } }
            ]
          },
          {
            setup: "A skill that could change your career trajectory is trending",
            options: [
              { text: "Master it completely", effects: { knowledge: 12, career: 10, health: -3 } },
              { text: "Learn the basics", effects: { knowledge: 6, career: 5 } },
              { text: "Stick to what you know", effects: { career: -3 } }
            ]
          },
          {
            setup: currentAge < 30 ? "You're deciding on further education" : "Lifelong learning is calling your name",
            options: [
              { text: "Commit fully", effects: { knowledge: 18, career: 12, wealth: -8 } },
              { text: "Take a part-time approach", effects: { knowledge: 10, career: 6 } },
              { text: "Learn informally", effects: { knowledge: 4, happiness: 2 } }
            ]
          }
        ],
        happiness: [
          {
            setup: stats.happiness < 50 ? "You're feeling increasingly dissatisfied with life" : "A chance for a major life adventure arises",
            options: [
              { text: "Make dramatic changes", effects: { happiness: Math.random() > 0.5 ? 18 : -8, career: Math.random() > 0.5 ? 5 : -10 } },
              { text: "Make gradual improvements", effects: { happiness: 8, health: 3 } },
              { text: "Accept things as they are", effects: { happiness: -3, health: -2 } }
            ]
          },
          {
            setup: "Work-life balance is becoming a significant concern",
            options: [
              { text: "Prioritize personal time", effects: { happiness: 12, health: 8, career: -5 } },
              { text: "Find a middle ground", effects: { happiness: 6, health: 3, career: -2 } },
              { text: "Push through for career", effects: { happiness: -8, health: -5, career: 8 } }
            ]
          },
          {
            setup: personality.empathy > 60 ? "You want to make a positive impact on others" : "Personal fulfillment feels elusive",
            options: [
              { text: "Dedicate time to helping others", effects: { happiness: 15, relationships: 10, career: -3 } },
              { text: "Balance self and others", effects: { happiness: 8, relationships: 5 } },
              { text: "Focus on personal goals", effects: { happiness: 3, career: 5, relationships: -3 } }
            ]
          }
        ]
      }
      
      const categoryScenarios = scenarios[type as keyof typeof scenarios] || scenarios.happiness
      return categoryScenarios[Math.floor(Math.random() * categoryScenarios.length)]
    }
    
    const scenario = generateScenario(selectedType)
    
    // Create dynamic event
    return {
      id: `dynamic-${selectedType}-${Date.now()}`,
      type: selectedType,
      title: `Life Decision - ${selectedType.charAt(0).toUpperCase() + selectedType.slice(1)}`,
      description: scenario.setup,
      decisions: scenario.options.map(option => ({
        text: option.text,
        effects: option.effects,
        result: `You chose to ${option.text.toLowerCase()}. ${generateDynamicResult(option.effects)}`,
        deathChance: option.deathChance || 0
      }))
    }
  }, [currentAge, personality, stats, lifeData])
  
  // Generate contextual result messages
  const generateDynamicResult = (effects: any) => {
    const positiveEffects = Object.entries(effects).filter(([_, value]: [string, any]) => value > 0)
    const negativeEffects = Object.entries(effects).filter(([_, value]: [string, any]) => value < 0)
    
    const resultMessages = [
      "The outcome exceeded your expectations.",
      "Your decision led to meaningful changes.",
      "This choice will influence your future path.",
      "You feel the immediate impact of your decision.",
      "The consequences unfold gradually over time.",
      "Your intuition guided you well.",
      "This experience taught you valuable lessons.",
      "The ripple effects of this choice are significant."
    ]
    
    if (positiveEffects.length > negativeEffects.length) {
      return resultMessages[Math.floor(Math.random() * 4)] // More positive messages
    } else if (negativeEffects.length > positiveEffects.length) {
      return "The decision came with unexpected challenges, but you're learning from it."
    } else {
      return resultMessages[Math.floor(Math.random() * resultMessages.length)]
    }
  }

  // Enhanced event selection that uses both static and dynamic events
  const selectEvent = useCallback(() => {
    // Check if user can access AI-generated questions (premium feature)
    const useAIEvents = premiumManager.canUseAIQuestions()
    
    // If premium: 70% AI-generated, 30% static | If basic: 100% static
    if (useAIEvents && Math.random() < 0.7) {
      return generateDynamicEvent()
    }
    
    // Fallback to original static event selection for variety
    const eligibleEvents = eventPool.filter((event) => {
      if (event.minAge && currentAge < event.minAge) return false
      if (event.rare && Math.random() > 0.2) return false
      if (event.healthDependent && stats.health < 50 && Math.random() < 0.7) return true
      if (usedEventIds.includes(event.id) && usedEventIds.length < eventPool.length * 0.7) return false
      return true
    })
    
    if (eligibleEvents.length > 0) {
      return eligibleEvents[Math.floor(Math.random() * eligibleEvents.length)]
    }
    
    // If no static events available and user has premium, generate dynamic event
    // Otherwise return a basic event
    if (useAIEvents) {
      return generateDynamicEvent()
    }
    
    // Fallback basic event for free users when no static events available
    return eventPool[Math.floor(Math.random() * eventPool.length)]
  }, [currentAge, personality, stats, usedEventIds, generateDynamicEvent, premiumManager])

  // Generate a random event
  const generateRandomEvent = useCallback(() => {
    const event = selectEvent()

    if (event && modeConfig.showInteractiveElements) {
      setCurrentEvent(event)
      setShowDecision(true)
      setDecisions(event.decisions)
      setIsPaused(true)
    }
  }, [selectEvent, modeConfig.showInteractiveElements])

  // Handle name and age changes for premium users
  const handleEditProfile = () => {
    if (!premiumManager.canEditCharacter()) {
      toast({
        title: "Premium Feature",
        description: premiumManager.getUpgradeMessage("character_edit"),
        variant: "default",
      })
      return
    }

    setShowEditDialog(true)
  }

  const saveProfileChanges = () => {
    // Validate age input
    const newAge = Number.parseInt(editAge)
    if (isNaN(newAge) || newAge < 18 || newAge > 90) {
      toast({
        title: "Invalid Age",
        description: "Please enter an age between 18 and 90.",
        variant: "destructive",
      })
      return
    }

    // Update character name and age
    setCharacterName(editName)
    setCurrentAge(newAge)

    // Update event log
    setEventLog((prev) => [`Character details updated: Name: ${editName}, Age: ${newAge}`, ...prev])

    // Close dialog
    setShowEditDialog(false)

    toast({
      title: "Profile Updated",
      description: "Your character's details have been updated.",
    })
  }

  // Modify the useEffect for age advancement to include health deterioration and natural death chance
  useEffect(() => {
    if (isPaused) return

    const interval = setInterval(() => {
      // Advance age
      setCurrentAge((prevAge) => {
        const newAge = prevAge + 1

        // Check if we've reached the end of life
        if (newAge >= lifeData.lifeExpectancy) {
          setIsPaused(true)
          setEventLog((prev) => [`${characterName} has reached the end of their life at age ${newAge}.`, ...prev])

          // Final achievement
          if (!achievements.includes("Completed Life")) {
            setAchievements((prev) => [...prev, "Completed Life"])
            if (modeConfig.showGameElements) {
              onEarnCoins(50)
            }

            toast({
              title: "Life Complete!",
              description: `${characterName} lived to age ${newAge}.`,
            })
          }

          clearInterval(interval)
        }

        // Natural death chance increases with age and is more significant
        const baseAgeRisk = Math.max(0, (newAge - 65) / 100) // Start risk earlier at 65
        const healthFactor = (110 - stats.health) / 100 // Health below 90 increases risk
        const lifestyleFactor = personality.risk > 70 ? 1.5 : 1 // High risk-taking increases death chance
        const naturalDeathChance = baseAgeRisk * healthFactor * lifestyleFactor

        if (Math.random() < naturalDeathChance) {
          // Create more varied natural death messages
          const naturalDeathMessages = [
            "Passed away peacefully in their sleep due to natural causes.",
            "Succumbed to age-related health complications.",
            "Their heart finally gave out after a long life.",
            `${characterName}'s body could no longer keep up with the demands of life.`,
            "Died of natural causes surrounded by loved ones.",
          ]
          const deathMessage = naturalDeathMessages[Math.floor(Math.random() * naturalDeathMessages.length)]

          handleDeath(deathMessage)
          clearInterval(interval)
          return newAge
        }

        // Advance year
        setCurrentYear((prevYear) => prevYear + 1)

        // Random chance for events (only in interactive modes)
        if (modeConfig.showInteractiveElements && Math.random() < 0.3) {
          generateRandomEvent()
        }

        // Natural stat changes with age
        setStats((prevStats) => {
          const newStats = { ...prevStats }

          // Health decreases with age, faster after 50
          if (newAge > 50) {
            const healthDecline = 1 + (newAge > 70 ? 1 : 0) + (newAge > 80 ? 1 : 0)
            newStats.health = Math.max(0, newStats.health - healthDecline)
          }

          // Knowledge increases slightly until old age
          if (newAge < 70) {
            newStats.knowledge = Math.min(100, newStats.knowledge + 0.5)
          }

          // Career peaks and then declines
          if (newAge > 65) {
            newStats.career = Math.max(0, newStats.career - 1)
          }

          return newStats
        })

        // Check for life events
        const ageEvent = lifeEvents.find((event) => event.age === newAge)
        if (ageEvent) {
          setEventLog((prev) => [`Age ${newAge}: ${ageEvent.event} - ${ageEvent.description}`, ...prev])
        } else if (newAge % 5 === 0) {
          // Every 5 years, add a milestone
          setEventLog((prev) => [`Age ${newAge}: ${characterName} celebrates another milestone.`, ...prev])
        }

        return newAge
      })
    }, 2000 / simSpeed)

    return () => clearInterval(interval)
  }, [
    isPaused,
    simSpeed,
    currentAge,
    lifeData,
    lifeEvents,
    generateRandomEvent,
    achievements,
    onEarnCoins,
    toast,
    stats.health,
    characterName,
    personality.risk,
    checkForAchievements,
    checkForPossessions,
    modeConfig.showGameElements,
    modeConfig.showInteractiveElements,
  ])

  return (
    <motion.div
      className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-purple-500/30 rounded-lg shadow-xl w-full max-w-4xl h-[100dvh] sm:h-auto sm:max-h-[90dvh] rounded-none sm:rounded-lg flex flex-col"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-4 border-b border-purple-500/20 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full bg-gradient-to-br ${modeConfig.color} flex items-center justify-center`}
            >
              {modeConfig.icon}
            </div>
            <div className="relative group">
              <div className="flex items-center gap-1">
                <h2 className="text-lg font-semibold text-white">{modeConfig.title}</h2>
                {isPremium && modeConfig.showInteractiveElements && (
                  <button
                    onClick={handleEditProfile}
                    className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800/50"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Age {currentAge}
                </span>
                <span>•</span>
                <span>{lifeData.career}</span>
                <span>•</span>
                <span>{lifeData.location}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isPremium && (
              <div className="flex items-center gap-1 px-2 py-1 bg-amber-900/30 border border-amber-500/30 rounded-md">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs font-medium text-amber-300">Premium</span>
              </div>
            )}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800/50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          <div className="w-full md:w-2/3 p-4 flex flex-col">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    <h3 className="text-sm font-medium text-white">Health</h3>
                  </div>
                  <span className="text-sm text-slate-300">{stats.health}%</span>
                </div>
                <Progress
                  value={stats.health}
                  className="h-1.5"
                  indicatorClassName="bg-gradient-to-r from-red-500 to-rose-500"
                />
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-blue-500" />
                    <h3 className="text-sm font-medium text-white">Career</h3>
                  </div>
                  <span className="text-sm text-slate-300">{stats.career}%</span>
                </div>
                <Progress
                  value={stats.career}
                  className="h-1.5"
                  indicatorClassName="bg-gradient-to-r from-blue-500 to-cyan-500"
                />
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-pink-500" />
                    <h3 className="text-sm font-medium text-white">Relationships</h3>
                  </div>
                  <span className="text-sm text-slate-300">{stats.relationships}%</span>
                </div>
                <Progress
                  value={stats.relationships}
                  className="h-1.5"
                  indicatorClassName="bg-gradient-to-r from-pink-500 to-fuchsia-500"
                />
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    <h3 className="text-sm font-medium text-white">Happiness</h3>
                  </div>
                  <span className="text-sm text-slate-300">{stats.happiness}%</span>
                </div>
                <Progress
                  value={stats.happiness}
                  className="h-1.5"
                  indicatorClassName="bg-gradient-to-r from-yellow-500 to-amber-500"
                />
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-green-500" />
                    <h3 className="text-sm font-medium text-white">Wealth</h3>
                  </div>
                  <span className="text-sm text-slate-300">{stats.wealth}%</span>
                </div>
                <Progress
                  value={stats.wealth}
                  className="h-1.5"
                  indicatorClassName="bg-gradient-to-r from-green-500 to-emerald-500"
                />
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-purple-500" />
                    <h3 className="text-sm font-medium text-white">Knowledge</h3>
                  </div>
                  <span className="text-sm text-slate-300">{stats.knowledge}%</span>
                </div>
                <Progress
                  value={stats.knowledge}
                  className="h-1.5"
                  indicatorClassName="bg-gradient-to-r from-purple-500 to-violet-500"
                />
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <Tabs defaultValue="events" className="flex-1 flex flex-col">
                <TabsList className="grid grid-cols-4 bg-slate-800/70">
                  <TabsTrigger value="events" className="text-xs">
                    Life Events
                  </TabsTrigger>
                  {modeConfig.showGameElements && (
                    <TabsTrigger value="achievements" className="text-xs">
                      Achievements
                    </TabsTrigger>
                  )}
                  {modeConfig.showGameElements && (
                    <TabsTrigger value="possessions" className="text-xs">
                      Possessions
                    </TabsTrigger>
                  )}
                  <TabsTrigger value="personality" className="text-xs">
                    {mode === "scientist" ? "Data" : "Personality"}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="events" className="flex-1 mt-2">
                  <ScrollArea className="h-[calc(100%-2rem)]">
                    <div className="space-y-2">
                      {eventLog.map((event, index) => (
                        <div
                          key={index}
                          className="p-2 bg-slate-800/30 rounded border border-slate-700/50 text-sm text-slate-300"
                        >
                          {event}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                {modeConfig.showGameElements && (
                  <TabsContent value="achievements" className="flex-1 mt-2">
                    <ScrollArea className="h-[calc(100%-2rem)]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {achievements.length > 0 ? (
                          achievements.map((achievement, index) => (
                            <div
                              key={index}
                              className="p-2 bg-gradient-to-br from-purple-900/40 to-fuchsia-900/40 rounded border border-purple-500/30 flex items-center gap-2"
                            >
                              <Award className="w-4 h-4 text-yellow-400" />
                              <span className="text-sm text-white">{achievement}</span>
                            </div>
                          ))
                        ) : (
                          <div className="p-3 text-center text-slate-500 col-span-2">
                            No achievements yet. Make good life decisions to earn them!
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                )}

                {modeConfig.showGameElements && (
                  <TabsContent value="possessions" className="flex-1 mt-2">
                    <ScrollArea className="h-[calc(100%-2rem)]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {possessions.length > 0 ? (
                          possessions.map((possession, index) => (
                            <div
                              key={index}
                              className="p-2 bg-gradient-to-br from-green-900/40 to-emerald-900/40 rounded border border-green-500/30 flex items-center gap-2"
                            >
                              <Home className="w-4 h-4 text-green-400" />
                              <span className="text-sm text-white">{possession}</span>
                            </div>
                          ))
                        ) : (
                          <div className="p-3 text-center text-slate-500 col-span-2">
                            No possessions yet. Increase your wealth to acquire them!
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                )}

                <TabsContent value="personality" className="flex-1 mt-2">
                  <ScrollArea className="h-[calc(100%-2rem)]">
                    <div className="space-y-3">
                      {Object.entries(personality).map(([trait, value]) => (
                        <div key={trait} className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-sm capitalize text-slate-300">{trait}</span>
                            <span className="text-sm text-slate-300">{value}%</span>
                          </div>
                          <Progress
                            value={value}
                            className="h-1.5"
                            indicatorClassName={`bg-gradient-to-r ${
                              trait === "empathy"
                                ? "from-pink-500 to-rose-500"
                                : trait === "intelligence"
                                  ? "from-blue-500 to-cyan-500"
                                  : trait === "creativity"
                                    ? "from-purple-500 to-violet-500"
                                    : trait === "ambition"
                                      ? "from-amber-500 to-yellow-500"
                                      : trait === "risk"
                                        ? "from-red-500 to-orange-500"
                                        : trait === "discipline"
                                          ? "from-emerald-500 to-green-500"
                                          : trait === "integrity"
                                            ? "from-indigo-500 to-blue-500"
                                            : "from-slate-500 to-gray-500"
                            }`}
                          />
                          {mode === "educational" && (
                            <p className="text-xs text-slate-400">
                              {trait === "empathy" && "Ability to understand and share others' feelings"}
                              {trait === "intelligence" && "Cognitive ability and problem-solving skills"}
                              {trait === "creativity" && "Capacity for original thinking and innovation"}
                              {trait === "ambition" && "Drive to achieve goals and succeed"}
                              {trait === "risk" && "Willingness to take chances and face uncertainty"}
                              {trait === "discipline" && "Self-control and ability to stick to commitments"}
                              {trait === "integrity" && "Moral principles and ethical behavior"}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          <div className="w-full md:w-1/3 p-4 border-b md:border-b-0 md:border-l border-purple-500/20 flex flex-col order-first md:order-none">
            <div className="mb-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="px-2 py-1 bg-slate-800 rounded text-xs text-white">Year: {currentYear}</div>
                <div className="px-2 py-1 bg-slate-800 rounded text-xs text-white">Age: {currentAge}</div>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className={`px-2 py-1 ${simSpeed === 0.5 ? "bg-blue-900/50 border-blue-700" : "bg-slate-800 border-slate-700"}`}
                  onClick={() => setSimSpeed(0.5)}
                >
                  0.5x
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className={`px-2 py-1 ${simSpeed === 1 ? "bg-blue-900/50 border-blue-700" : "bg-slate-800 border-slate-700"}`}
                  onClick={() => setSimSpeed(1)}
                >
                  1x
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className={`px-2 py-1 ${simSpeed === 2 ? "bg-blue-900/50 border-blue-700" : "bg-slate-800 border-slate-700"}`}
                  onClick={() => setSimSpeed(2)}
                >
                  2x
                </Button>
              </div>
            </div>

            <div className="flex justify-center mb-4">
              <Button
                variant={isPaused ? "default" : "outline"}
                className={isPaused ? `bg-gradient-to-r ${modeConfig.color}` : "bg-slate-800 border-slate-700"}
                onClick={() => setIsPaused(!isPaused)}
              >
                {isPaused ? modeConfig.resumeText : modeConfig.pauseText}
              </Button>
            </div>

            <AnimatePresence>
              {showDecision && currentEvent && modeConfig.showInteractiveElements && (
                <motion.div
                  className="mb-4 p-3 bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg border border-slate-700 shadow-lg"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded-full bg-blue-900 flex items-center justify-center">
                      {currentEvent.type === "health" && <Heart className="w-3 h-3 text-red-400" />}
                      {currentEvent.type === "career" && <Briefcase className="w-3 h-3 text-blue-400" />}
                      {currentEvent.type === "relationships" && <Heart className="w-3 h-3 text-pink-400" />}
                      {currentEvent.type === "wealth" && <Coins className="w-3 h-3 text-green-400" />}
                      {currentEvent.type === "knowledge" && <Brain className="w-3 h-3 text-purple-400" />}
                      {currentEvent.type === "happiness" && <Zap className="w-3 h-3 text-yellow-400" />}
                      {currentEvent.type === "major" && <Award className="w-3 h-3 text-amber-400" />}
                    </div>
                    <h3 className="text-sm font-medium text-white">{currentEvent.title}</h3>
                  </div>
                  <p className="text-sm text-slate-300 mb-3">{currentEvent.description}</p>
                  <div className="space-y-2">
                    {decisions.map((decision, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="w-full justify-start bg-slate-800/50 border-slate-700 hover:bg-slate-700 px-3 py-2 h-auto min-h-[2.5rem]"
                        onClick={() => handleDecision(decision)}
                      >
                        <ChevronRight className="w-4 h-4 mr-2 flex-shrink-0 text-blue-400" />
                        <span className="text-sm text-white whitespace-normal break-words leading-tight">
                          {decision.text}
                        </span>
                      </Button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* What that decision actually changed. Values come from the
                simulation's own effects after clamping, so they always match
                the stat bars above. */}
            <AnimatePresence>
              {decisionChanges && decisionChanges.length > 0 && (
                <motion.div
                  className="mb-4 p-3 rounded-lg border border-slate-700 bg-slate-900/70"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <div className="text-xs font-medium text-slate-400 mb-2">What changed</div>
                  <div className="flex flex-wrap gap-1.5">
                    {decisionChanges.map((change, index) => (
                      <motion.span
                        key={`${change.label}-${index}`}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.06 }}
                        className={`text-xs font-medium px-2 py-1 rounded-md border ${
                          change.delta > 0
                            ? "bg-emerald-900/40 border-emerald-500/40 text-emerald-300"
                            : "bg-red-900/40 border-red-500/40 text-red-300"
                        }`}
                      >
                        {change.label} {change.delta > 0 ? "+" : ""}
                        {change.delta}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Fun reactions and celebration effects for fun mode */}
            {modeConfig.showGameElements && (
              <>
                {/* Celebration Animation */}
                <AnimatePresence>
                  {showCelebration && (
                    <motion.div
                      className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <motion.div
                        className="text-6xl"
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 180 }}
                        transition={{ type: "spring", damping: 15 }}
                      >
                        🎆
                      </motion.div>
                      {[...Array(6)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute text-2xl"
                          initial={{ 
                            scale: 0, 
                            x: 0, 
                            y: 0,
                            rotate: i * 60
                          }}
                          animate={{ 
                            scale: 1, 
                            x: Math.cos(i * Math.PI / 3) * 100,
                            y: Math.sin(i * Math.PI / 3) * 100,
                            rotate: i * 60 + 360
                          }}
                          exit={{ scale: 0 }}
                          transition={{ delay: i * 0.1, type: "spring" }}
                        >
                          {['🎉', '✨', '🌟', '💫', '🎊', '🔥'][i]}
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Reactions Feed */}
                {reactions.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-xs font-medium text-slate-400 mb-2">Recent Actions</h4>
                    <div className="space-y-1 max-h-20 overflow-y-auto">
                      {reactions.map((reaction, index) => (
                        <motion.div
                          key={index}
                          className="text-xs bg-gradient-to-r from-purple-900/40 to-fuchsia-900/40 rounded px-2 py-1 border border-purple-500/30"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          {reaction}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mini-game Modal */}
                <AnimatePresence>
                  {miniGameActive && (
                    <motion.div
                      className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <motion.div
                        className="bg-slate-900 border border-purple-500/30 rounded-lg p-6 w-80 max-w-[90vw]text-center"
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.9, y: 20 }}
                      >
                        <h3 className="text-lg font-bold text-white mb-4">
                          {miniGameType === 'career' ? '💼 Career Challenge!' : '🏃‍♂️ Health Challenge!'}
                        </h3>
                        <p className="text-sm text-slate-300 mb-4">
                          {miniGameType === 'career' 
                            ? 'Click the button as fast as you can to boost your career!' 
                            : 'Keep clicking to maintain your health!'}
                        </p>
                        <div className="mb-4">
                          <div className="text-2xl font-bold text-purple-400 mb-2">
                            Score: {miniGameScore}
                          </div>
                          <Button
                            className="w-20 h-20 rounded-full text-2xl bg-gradient-to-r from-purple-500 to-fuchsia-600 hover:scale-110 transition-transform"
                            onClick={() => setMiniGameScore(prev => prev + 1)}
                          >
                            {miniGameType === 'career' ? '💪' : '❤️'}
                          </Button>
                        </div>
                        <Button
                          onClick={() => {
                            setMiniGameActive(false)
                            // Reward based on mini-game performance
                            const bonus = Math.floor(miniGameScore / 10)
                            if (bonus > 0) {
                              onEarnCoins(bonus * 5)
                              toast({
                                title: `Mini-game Complete! 🎉`,
                                description: `Great job! You earned ${bonus * 5} bonus coins!`,
                              })
                            }
                            setMiniGameScore(0)
                          }}
                          variant="outline"
                          className="border-slate-600"
                        >
                          Finish Challenge
                        </Button>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}

            {currentAge >= lifeData.lifeExpectancy && (
              <motion.div
                className="mb-4 p-3 bg-gradient-to-br from-red-900/40 to-black rounded-lg border border-red-700 shadow-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-red-900 flex items-center justify-center">
                    <X className="w-3 h-3 text-red-400" />
                  </div>
                  <h3 className="text-sm font-medium text-white">
                    {mode === "scientist"
                      ? "Analysis Complete"
                      : mode === "educational"
                        ? "Study Complete"
                        : "Life Ended"}
                  </h3>
                </div>
                <p className="text-sm text-white mb-3">
                  {characterName}{" "}
                  {mode === "scientist"
                    ? "model completed analysis at"
                    : mode === "educational"
                      ? "example concluded at"
                      : "lived to"}{" "}
                  age {currentAge}.
                </p>
                <div className="text-xs text-slate-300 italic">
                  {stats.happiness > 70
                    ? mode === "scientist"
                      ? "Model showed optimal life satisfaction parameters."
                      : mode === "educational"
                        ? "This example demonstrates successful life outcomes."
                        : "They lived a fulfilling and meaningful life."
                    : stats.happiness > 50
                      ? mode === "scientist"
                        ? "Model showed moderate life satisfaction parameters."
                        : mode === "educational"
                          ? "This example shows average life outcomes."
                          : "They lived a content life with ups and downs."
                      : mode === "scientist"
                        ? "Model showed suboptimal life satisfaction parameters."
                        : mode === "educational"
                          ? "This example demonstrates challenging life outcomes."
                          : "They faced many challenges throughout their difficult life."}
                </div>
              </motion.div>
            )}

            <div className="h-80 md:h-auto md:flex-1 shrink-0 flex flex-col">
              <h3 className="text-sm font-medium text-white mb-2">
                {mode === "scientist"
                  ? "Analysis Timeline"
                  : mode === "educational"
                    ? "Learning Timeline"
                    : "Life Timeline"}
              </h3>
              <ScrollArea className="h-64 md:h-auto md:flex-1">
                <div className="relative pl-6 border-l border-blue-500/50 space-y-4">
                  {lifeEvents.map((event, index) => (
                    <div key={index} className={`relative ${currentAge >= event.age ? "opacity-100" : "opacity-50"}`}>
                      <div
                        className={`absolute -left-[25px] w-4 h-4 rounded-full ${currentAge >= event.age ? "bg-blue-500" : "bg-slate-700"}`}
                      ></div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-medium text-blue-300">Age {event.age}</h4>
                        <div className="px-2 py-0.5 bg-blue-900/50 rounded-full text-xs text-blue-300">
                          {event.event}
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">{event.description}</p>
                    </div>
                  ))}

                  {currentAge >= lifeData.lifeExpectancy && (
                    <div className="relative">
                      <div className="absolute -left-[25px] w-4 h-4 rounded-full bg-purple-500"></div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-medium text-purple-300">Age {lifeData.lifeExpectancy}</h4>
                        <div className="px-2 py-0.5 bg-purple-900/50 rounded-full text-xs text-purple-300">
                          {mode === "scientist" ? "Analysis End" : mode === "educational" ? "Study End" : "End of Life"}
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        {characterName}{" "}
                        {mode === "scientist"
                          ? "completed the scientific analysis"
                          : mode === "educational"
                            ? "finished the educational demonstration"
                            : "lived a"}{" "}
                        {stats.happiness > 70
                          ? mode === "scientist"
                            ? "with optimal parameters"
                            : mode === "educational"
                              ? "showing successful outcomes"
                              : "fulfilling"
                          : stats.happiness > 50
                            ? mode === "scientist"
                              ? "with moderate parameters"
                              : mode === "educational"
                                ? "showing average outcomes"
                                : "content"
                            : mode === "scientist"
                              ? "with suboptimal parameters"
                              : mode === "educational"
                                ? "showing challenging outcomes"
                                : "challenging"}{" "}
                        {mode === "scientist" || mode === "educational" ? "." : "life."}.
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-4 border-t border-purple-500/20 flex flex-col sm:flex-row gap-2 sm:justify-between sm:items-center">
          <div className="text-xs text-slate-400 hidden sm:block">
            {mode === "scientist"
              ? "Scientific analysis in progress - observe data patterns and correlations"
              : mode === "educational"
                ? "Educational simulation - learn about human development factors"
                : "Make decisions to shape your life's journey"}
          </div>
          <Button onClick={onClose} className={`bg-gradient-to-r ${modeConfig.color} hover:opacity-90`}>
            Exit {mode === "scientist" ? "Analysis" : mode === "educational" ? "Study" : "Simulation"}
          </Button>
        </div>
      </motion.div>

      {/* Edit Profile Dialog for Premium Users */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="bg-slate-900 border border-purple-500/30">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" />
              <span>Edit Character</span>
            </DialogTitle>
            <DialogDescription>As a premium user, you can customize your character's details.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-slate-300">
                Name
              </label>
              <Input
                id="name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="age" className="text-sm font-medium text-slate-300">
                Age (18-90)
              </label>
              <Input
                id="age"
                type="number"
                min="18"
                max="90"
                value={editAge}
                onChange={(e) => setEditAge(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={saveProfileChanges}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
