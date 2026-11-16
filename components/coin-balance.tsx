"use client"

import { Coins, Gift, Sparkles, Trophy, TrendingUp, CalendarCheck } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type GameMode = "fun" | "scientist" | "educational"

interface CoinBalanceProps {
  coins: number
  mode: GameMode
  bonusPercent?: number
}

const FUN_WAYS_TO_EARN = [
  { icon: Sparkles, text: "Generate a life from your nodes" },
  { icon: Trophy, text: "Complete objectives and unlock achievements" },
  { icon: TrendingUp, text: "Level up for a bonus" },
  { icon: CalendarCheck, text: "Come back daily for a login bonus" },
]

export default function CoinBalance({ coins, mode, bonusPercent = 0 }: CoinBalanceProps) {
  const isFun = mode === "fun"

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-tutorial="coins"
          aria-label={`${coins} coins. Tap to see how to earn more`}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 px-2.5 py-1 text-white transition-colors hover:bg-yellow-500/20"
        >
          <Coins className="h-4 w-4 text-yellow-400" aria-hidden="true" />
          <span className="text-sm font-medium tabular-nums">{coins}</span>
          {bonusPercent > 0 && (
            <span className="hidden text-xs text-green-400 sm:inline">(+{bonusPercent}%)</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(18rem,calc(100vw-1.5rem))] border-slate-700 bg-slate-900 p-4 text-white"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-yellow-400" aria-hidden="true" />
            <span className="text-base font-semibold tabular-nums">{coins} coins</span>
          </div>
          {isFun && (
            <span className="flex items-center gap-1 text-xs text-pink-300">
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              DNA Shop
            </span>
          )}
        </div>

        {isFun ? (
          <>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">How to earn more</p>
            <ul className="space-y-2">
              {FUN_WAYS_TO_EARN.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 text-sm text-slate-200">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" aria-hidden="true" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-400">Spend coins on traits and boosts in the Shop.</p>
          </>
        ) : (
          <>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">How to earn more</p>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-sm text-slate-200">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" aria-hidden="true" />
                <span>{mode === "scientist" ? "Generate a scientific model" : "Create a learning example"}</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-200">
                <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" aria-hidden="true" />
                <span>Play Fun Mode for bigger rewards</span>
              </li>
            </ul>
            <p className="mt-3 text-xs text-slate-400">
              Your coins are shared across every mode. Spend them in the Shop, which has packs for each mode.
            </p>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
