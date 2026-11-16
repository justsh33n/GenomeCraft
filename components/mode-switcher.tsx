"use client"

import type { ReactNode } from "react"
import { ChevronDown, Check } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MODE_LABELS, type GameMode } from "@/lib/shop-catalog"

const MODE_BLURB: Record<GameMode, string> = {
  fun: "Build a character and play their life",
  scientist: "Real gene names and scientific models",
  educational: "Lessons, diagrams and quizzes",
}

const ORDER: GameMode[] = ["fun", "scientist", "educational"]

interface ModeSwitcherProps {
  mode: GameMode
  gradient: string
  icon: ReactNode
  onSwitch: (mode: GameMode) => void
}

export default function ModeSwitcher({ mode, gradient, icon, onSwitch }: ModeSwitcherProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${MODE_LABELS[mode].name}. Switch mode`}
          className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/5 py-0.5 pl-0.5 pr-1.5 text-white transition-colors hover:bg-white/10"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-sm font-bold shadow-sm`}
          >
            {icon}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 border-slate-700 bg-slate-900 text-white">
        <DropdownMenuLabel className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Switch mode
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-slate-700" />
        {ORDER.map((item) => (
          <DropdownMenuItem
            key={item}
            disabled={item === mode}
            onSelect={() => onSwitch(item)}
            className="flex items-start gap-2 py-2 focus:bg-slate-800 focus:text-white"
          >
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{MODE_LABELS[item].name}</div>
              <div className="text-xs text-slate-400">{MODE_BLURB[item]}</div>
            </div>
            {item === mode && <Check className="mt-0.5 h-4 w-4 text-green-400" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-slate-700" />
        <p className="px-2 py-1.5 text-xs text-slate-400">Your coins, level and items come with you.</p>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
