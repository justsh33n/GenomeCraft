"use client"

import { useState, type ReactNode } from "react"
import {
  Dna,
  Hand,
  Link2,
  Move,
  Trophy,
  Gift,
  CreditCard,
  Zap,
  Lightbulb,
  Sparkles,
  HelpCircle,
  Smartphone,
  Microscope,
  GraduationCap,
  BookOpen,
  SlidersHorizontal,
  X,
  ChevronRight,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export type TutorialMode = "scientist" | "fun" | "educational"

export const MOBILE_TUTORIAL_EVENT = "genomecraft:mobile-tutorial"

/** Each mode has its own guide, so each one remembers separately whether it was seen. */
export const mobileTutorialKey = (mode: TutorialMode) => `genomecraft-mobile-tutorial-done-${mode}`

interface MobileTutorialProps {
  mode: TutorialMode
  onDone: () => void
  /** "first" covers the screen completely, "replay" floats over the game. */
  variant?: "first" | "replay"
}

interface LegendItem {
  icon: LucideIcon
  color: string
  label: string
  hint: string
}

interface Step {
  title: string
  icon: LucideIcon
  body: ReactNode
}

function Bullets({ items }: { items: Array<{ icon: LucideIcon; text: ReactNode }> }) {
  return (
    <ul className="space-y-3 text-sm text-slate-300">
      {items.map(({ icon: Icon, text }, i) => (
        <li key={i} className="flex gap-3">
          <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-purple-300" aria-hidden />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  )
}

function Legend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {items.map(({ icon: Icon, color, label, hint }) => (
        <li key={label} className="flex items-center gap-2.5 rounded-lg bg-white/5 p-2.5">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-white/10">
            <Icon className={`h-4 w-4 ${color}`} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium text-white">{label}</span>
            <span className="block truncate text-[11px] text-slate-400">{hint}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

const strong = (text: string) => <strong className="text-white">{text}</strong>

const panAndZoom = {
  icon: Move,
  text: <>Drag the empty canvas with one finger to move around. Pinch with two fingers to zoom.</>,
}

const stepsByMode: Record<TutorialMode, { label: string; steps: Step[] }> = {
  fun: {
    label: "Fun Mode",
    steps: [
      {
        title: "Add traits",
        icon: Hand,
        body: (
          <Bullets
            items={[
              { icon: Dna, text: <>Tap the {strong("Add traits")} button at the bottom to open the trait list.</> },
              { icon: Hand, text: <>Tap any trait to drop it onto the canvas. Tap outside the list to close it.</> },
            ]}
          />
        ),
      },
      {
        title: "Connect and move",
        icon: Link2,
        body: (
          <Bullets
            items={[
              { icon: Link2, text: <>Drag from the small dot on one trait to the dot on another to connect them.</> },
              panAndZoom,
            ]}
          />
        ),
      },
      {
        title: "What the icons mean",
        icon: Smartphone,
        body: (
          <Legend
            items={[
              { icon: Dna, color: "text-purple-300", label: "Add traits", hint: "Open the trait list" },
              { icon: Sparkles, color: "text-fuchsia-300", label: "Generate", hint: "Build your result" },
              { icon: Zap, color: "text-yellow-300", label: "Templates", hint: "Ready-made setups" },
              { icon: Lightbulb, color: "text-amber-300", label: "Add Outcomes", hint: "Add result nodes" },
              { icon: Trophy, color: "text-yellow-400", label: "Achievements", hint: "Goals and rewards" },
              { icon: Gift, color: "text-pink-300", label: "Shop", hint: "Special traits" },
              { icon: CreditCard, color: "text-green-300", label: "Plan", hint: "Upgrade or manage" },
              { icon: HelpCircle, color: "text-blue-300", label: "Help", hint: "Show this guide" },
            ]}
          />
        ),
      },
    ],
  },

  scientist: {
    label: "Research Mode",
    steps: [
      {
        title: "Add variants",
        icon: Microscope,
        body: (
          <Bullets
            items={[
              {
                icon: Dna,
                text: <>Tap {strong("Add traits")} to browse genes, variants and environmental factors. Search to narrow the list.</>,
              },
              { icon: Hand, text: <>Tap a variant to place it on the canvas. Tap outside the list to close it.</> },
              {
                icon: SlidersHorizontal,
                text: <>Use the slider on each node to set its effect level for your model.</>,
              },
            ]}
          />
        ),
      },
      {
        title: "Connect and run",
        icon: Link2,
        body: (
          <Bullets
            items={[
              {
                icon: Lightbulb,
                text: <>Tap {strong("Add outcomes")} to place the results your variants can influence.</>,
              },
              { icon: Link2, text: <>Drag from the small dot on a variant to an outcome to link them.</> },
              {
                icon: Microscope,
                text: <>Tap the {strong("microscope")} button to generate the scientific model and read the analysis.</>,
              },
              panAndZoom,
            ]}
          />
        ),
      },
      {
        title: "What the icons mean",
        icon: Smartphone,
        body: (
          <Legend
            items={[
              { icon: Dna, color: "text-blue-300", label: "Add traits", hint: "Open the variant list" },
              { icon: Microscope, color: "text-cyan-300", label: "Generate", hint: "Run the model" },
              { icon: Zap, color: "text-yellow-300", label: "Templates", hint: "Ready-made models" },
              { icon: Lightbulb, color: "text-amber-300", label: "Add Outcomes", hint: "Add result nodes" },
              { icon: BookOpen, color: "text-blue-400", label: "Tutorial", hint: "Show this guide" },
              { icon: CreditCard, color: "text-green-300", label: "Plan", hint: "Upgrade or manage" },
            ]}
          />
        ),
      },
    ],
  },

  educational: {
    label: "Learning Lab",
    steps: [
      {
        title: "Start with a lesson",
        icon: GraduationCap,
        body: (
          <Bullets
            items={[
              {
                icon: BookOpen,
                text: <>Tap {strong("Learning Modules")} at the top to open short lessons with diagrams.</>,
              },
              { icon: Trophy, text: <>Finish a lesson, then take the quiz to see your score and earn achievements.</> },
            ]}
          />
        ),
      },
      {
        title: "Try it yourself",
        icon: Hand,
        body: (
          <Bullets
            items={[
              {
                icon: Dna,
                text: <>Tap {strong("Add traits")}, then tap a trait to place it. Each one comes with a plain explanation.</>,
              },
              { icon: Link2, text: <>Drag from the small dot on one trait to another to see how they connect.</> },
              {
                icon: GraduationCap,
                text: <>Tap the {strong("graduation cap")} button to create a worked learning example.</>,
              },
              panAndZoom,
            ]}
          />
        ),
      },
      {
        title: "What the icons mean",
        icon: Smartphone,
        body: (
          <Legend
            items={[
              { icon: BookOpen, color: "text-green-300", label: "Modules", hint: "Lessons and quizzes" },
              { icon: Dna, color: "text-purple-300", label: "Add traits", hint: "Open the trait list" },
              { icon: GraduationCap, color: "text-emerald-300", label: "Create", hint: "Build an example" },
              { icon: Zap, color: "text-yellow-300", label: "Templates", hint: "Ready-made setups" },
              { icon: Lightbulb, color: "text-amber-300", label: "Add Outcomes", hint: "Add result nodes" },
              { icon: Trophy, color: "text-yellow-400", label: "Achievements", hint: "Goals and rewards" },
              { icon: HelpCircle, color: "text-blue-300", label: "Help", hint: "Show this guide" },
              { icon: CreditCard, color: "text-green-300", label: "Plan", hint: "Upgrade or manage" },
            ]}
          />
        ),
      },
    ],
  },
}

export default function MobileTutorial({ mode, onDone, variant = "first" }: MobileTutorialProps) {
  const [step, setStep] = useState(0)
  const { label, steps } = stepsByMode[mode]
  const current = steps[step]
  const isLast = step === steps.length - 1
  const StepIcon = current.icon

  const finish = () => {
    try {
      localStorage.setItem(mobileTutorialKey(mode), "true")
    } catch {
      // Storage can be blocked in private browsing; the guide just shows again next time.
    }
    onDone()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${label} phone guide`}
      className={`fixed inset-0 z-[110] flex flex-col justify-end ${
        variant === "first" ? "bg-slate-950" : "bg-black/70"
      }`}
    >
      {variant === "first" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.25),transparent_60%)]"
        />
      )}

      <div className="relative flex max-h-full flex-col rounded-t-3xl border-t border-white/10 bg-slate-900 pb-[max(1rem,env(safe-area-inset-bottom))] pt-5">
        <div className="flex items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600">
              <StepIcon className="h-5 w-5 text-white" aria-hidden />
            </span>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-purple-300/80">
                {label} guide {step + 1}/{steps.length}
              </p>
              <h2 className="text-base font-semibold text-white">{current.title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={finish}
            aria-label="Close guide"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white active:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain px-5 py-5">{current.body}</div>

        <div className="flex items-center justify-between gap-3 px-5">
          <div className="flex gap-1.5" aria-hidden>
            {steps.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === step ? "w-6 bg-purple-400" : "w-1.5 bg-white/25"
                }`}
              />
            ))}
          </div>
          <Button
            onClick={() => (isLast ? finish() : setStep(step + 1))}
            className="h-11 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-600 px-6 text-white"
          >
            {isLast ? "Got it" : "Next"}
            {!isLast && <ChevronRight className="ml-1 h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
