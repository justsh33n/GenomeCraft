"use client"

import { useState } from "react"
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
  X,
  ChevronRight,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export const MOBILE_TUTORIAL_KEY = "genomecraft-mobile-tutorial-done"
export const MOBILE_TUTORIAL_EVENT = "genomecraft:mobile-tutorial"

interface MobileTutorialProps {
  onDone: () => void
  /** "first" covers the screen completely, "replay" floats over the game. */
  variant?: "first" | "replay"
}

const iconLegend: Array<{ icon: LucideIcon; color: string; label: string; hint: string }> = [
  { icon: Dna, color: "text-purple-300", label: "Add traits", hint: "Open the trait list" },
  { icon: Sparkles, color: "text-fuchsia-300", label: "Generate", hint: "Build your result" },
  { icon: Zap, color: "text-yellow-300", label: "Templates", hint: "Ready-made setups" },
  { icon: Lightbulb, color: "text-amber-300", label: "Add Outcomes", hint: "Add result nodes" },
  { icon: Trophy, color: "text-yellow-400", label: "Achievements", hint: "Goals and rewards" },
  { icon: Gift, color: "text-pink-300", label: "Shop", hint: "Special traits" },
  { icon: CreditCard, color: "text-green-300", label: "Plan", hint: "Upgrade or manage" },
  { icon: HelpCircle, color: "text-blue-300", label: "Help", hint: "Full how-to guide" },
]

const steps = [
  {
    title: "Add traits",
    icon: Hand,
    body: (
      <ul className="space-y-3 text-sm text-slate-300">
        <li className="flex gap-3">
          <Dna className="mt-0.5 h-4 w-4 flex-shrink-0 text-purple-300" aria-hidden />
          <span>
            Tap the <strong className="text-white">Add traits</strong> button at the bottom of the canvas to open the
            trait list.
          </span>
        </li>
        <li className="flex gap-3">
          <Hand className="mt-0.5 h-4 w-4 flex-shrink-0 text-purple-300" aria-hidden />
          <span>Tap any trait to drop it onto the canvas. Tap outside the list to close it.</span>
        </li>
      </ul>
    ),
  },
  {
    title: "Connect and move",
    icon: Link2,
    body: (
      <ul className="space-y-3 text-sm text-slate-300">
        <li className="flex gap-3">
          <Link2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-purple-300" aria-hidden />
          <span>Drag from the small dot on one trait to the dot on another to connect them.</span>
        </li>
        <li className="flex gap-3">
          <Move className="mt-0.5 h-4 w-4 flex-shrink-0 text-purple-300" aria-hidden />
          <span>Drag the empty canvas with one finger to move around. Pinch with two fingers to zoom.</span>
        </li>
      </ul>
    ),
  },
  {
    title: "What the icons mean",
    icon: Smartphone,
    body: (
      <ul className="grid grid-cols-2 gap-2">
        {iconLegend.map(({ icon: Icon, color, label, hint }) => (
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
    ),
  },
]

export default function MobileTutorial({ onDone, variant = "first" }: MobileTutorialProps) {
  const [step, setStep] = useState(0)
  const current = steps[step]
  const isLast = step === steps.length - 1
  const StepIcon = current.icon

  const finish = () => {
    try {
      localStorage.setItem(MOBILE_TUTORIAL_KEY, "true")
    } catch {
      // Storage can be blocked in private browsing; the guide just shows again next time.
    }
    onDone()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Phone guide"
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
                Phone guide {step + 1}/{steps.length}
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
