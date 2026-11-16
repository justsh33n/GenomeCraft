"use client"

import { useState, type ReactNode } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { GeistMono } from "geist/font/mono"
import { Check, X, ExternalLink, Lightbulb, AlertCircle, Target, ChevronRight } from "lucide-react"

/**
 * Shared presentation primitives for Learning Lab lesson content.
 *
 * Everything here is deliberately centralised so lessons share one visual
 * language instead of each block inventing its own card. Uses the Geist
 * family already bundled with the project (no font download at build time,
 * which would make the Netlify build depend on network access).
 */

/** Accent palettes. Keys are referenced by lesson content block types. */
export const ACCENTS = {
  teal: {
    rule: "bg-teal-400",
    chipBg: "bg-teal-500/15",
    chipText: "text-teal-300",
    title: "text-teal-50",
    border: "border-teal-500/25",
    surface: "bg-teal-500/[0.04]",
  },
  violet: {
    rule: "bg-violet-400",
    chipBg: "bg-violet-500/15",
    chipText: "text-violet-300",
    title: "text-violet-50",
    border: "border-violet-500/25",
    surface: "bg-violet-500/[0.04]",
  },
  amber: {
    rule: "bg-amber-400",
    chipBg: "bg-amber-500/15",
    chipText: "text-amber-300",
    title: "text-amber-50",
    border: "border-amber-500/25",
    surface: "bg-amber-500/[0.04]",
  },
  rose: {
    rule: "bg-rose-400",
    chipBg: "bg-rose-500/15",
    chipText: "text-rose-300",
    title: "text-rose-50",
    border: "border-rose-500/25",
    surface: "bg-rose-500/[0.04]",
  },
  emerald: {
    rule: "bg-emerald-400",
    chipBg: "bg-emerald-500/15",
    chipText: "text-emerald-300",
    title: "text-emerald-50",
    border: "border-emerald-500/25",
    surface: "bg-emerald-500/[0.04]",
  },
  slate: {
    rule: "bg-slate-500",
    chipBg: "bg-slate-500/15",
    chipText: "text-slate-300",
    title: "text-slate-50",
    border: "border-slate-700",
    surface: "bg-slate-500/[0.04]",
  },
} as const

export type AccentName = keyof typeof ACCENTS

/** Body copy with a comfortable reading measure and generous leading. */
export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`text-[15px] leading-[1.75] text-slate-300 max-w-[68ch] space-y-4 ${className}`}>{children}</div>
  )
}

/** The standard lesson block: colour rule, icon chip, eyebrow, title, body. */
export function LessonSection({
  accent = "slate",
  eyebrow,
  title,
  icon,
  children,
}: {
  accent?: AccentName
  eyebrow?: string
  title?: string
  icon?: ReactNode
  children: ReactNode
}) {
  const a = ACCENTS[accent]
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`relative overflow-hidden rounded-2xl border ${a.border} ${a.surface} bg-slate-900/40`}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${a.rule}`} aria-hidden="true" />
      <div className="p-5 sm:p-7">
        {(title || eyebrow) && (
          <header className="mb-4">
            {eyebrow && (
              <div
                className={`${GeistMono.className} ${a.chipText} text-[11px] font-medium uppercase tracking-[0.14em] mb-2`}
              >
                {eyebrow}
              </div>
            )}
            {title && (
              <div className="flex items-start gap-3">
                {icon && (
                  <span
                    className={`${a.chipBg} ${a.chipText} w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0`}
                  >
                    {icon}
                  </span>
                )}
                <h3 className={`text-xl sm:text-2xl font-semibold tracking-[-0.02em] ${a.title} leading-tight pt-1`}>
                  {title}
                </h3>
              </div>
            )}
          </header>
        )}
        {children}
      </div>
    </motion.section>
  )
}

/** Learning objectives, shown at the start of a module. */
export function Objectives({ items }: { items: string[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          <span
            className={`${GeistMono.className} w-6 h-6 rounded-lg bg-teal-500/15 text-teal-300 text-xs font-semibold flex items-center justify-center flex-shrink-0 mt-0.5`}
          >
            {i + 1}
          </span>
          <span className="text-[15px] leading-relaxed text-slate-300">{item}</span>
        </li>
      ))}
    </ol>
  )
}

/** Big-number figures. `source` is the attribution shown underneath. */
export function StatGrid({
  stats,
}: {
  stats: Array<{ value: string; label: string; detail?: string }>
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {stats.map((s, i) => (
        <div key={i} className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-4">
          <div className={`${GeistMono.className} text-2xl font-semibold text-white tracking-tight`}>{s.value}</div>
          <div className="text-xs font-medium text-slate-300 mt-1">{s.label}</div>
          {s.detail && <div className="text-[11px] text-slate-500 mt-1 leading-snug">{s.detail}</div>}
        </div>
      ))}
    </div>
  )
}

/** External reading links. Always open in a new tab. */
export function SourceLinks({ links }: { links: Array<{ label: string; url: string; publisher: string }> }) {
  return (
    <div className="space-y-2">
      {links.map((link, i) => (
        <a
          key={i}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-3 rounded-xl border border-slate-700/70 bg-slate-900/60 p-3 transition-colors hover:border-teal-500/50 hover:bg-teal-500/[0.06]"
        >
          <ExternalLink className="w-4 h-4 text-teal-400 mt-0.5 flex-shrink-0" />
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-100 group-hover:text-teal-200 transition-colors">
              {link.label}
            </span>
            <span className={`${GeistMono.className} block text-[11px] text-slate-500 mt-0.5`}>{link.publisher}</span>
          </span>
        </a>
      ))}
    </div>
  )
}

/** A plain-language comparison that makes an abstract idea concrete. */
export function Analogy({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4 flex items-start gap-3">
      <Lightbulb className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
      <div className="text-[15px] leading-relaxed text-amber-50/90">{children}</div>
    </div>
  )
}

/** Myth-versus-reality pair. Students consistently get these wrong. */
export function Misconception({ myth, reality }: { myth: string; reality: string }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-4">
        <div className="flex items-center gap-2 mb-2">
          <X className="w-4 h-4 text-rose-400" />
          <span className={`${GeistMono.className} text-[11px] uppercase tracking-[0.14em] text-rose-300`}>
            Common mistake
          </span>
        </div>
        <p className="text-sm leading-relaxed text-rose-50/85">{myth}</p>
      </div>
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
        <div className="flex items-center gap-2 mb-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span className={`${GeistMono.className} text-[11px] uppercase tracking-[0.14em] text-emerald-300`}>
            What's actually true
          </span>
        </div>
        <p className="text-sm leading-relaxed text-emerald-50/85">{reality}</p>
      </div>
    </div>
  )
}

/**
 * An inline, ungraded comprehension check. Deliberately separate from the
 * end-of-module quiz: it gives instant feedback and never affects the score.
 */
export function Checkpoint({
  question,
  options,
  correctAnswer,
  explanation,
}: {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const answered = picked !== null
  const isRight = picked === correctAnswer

  return (
    <div className="rounded-2xl border border-violet-500/25 bg-violet-500/[0.05] p-5">
      <div className="flex items-center gap-2 mb-3">
        <Target className="w-4 h-4 text-violet-400" />
        <span className={`${GeistMono.className} text-[11px] uppercase tracking-[0.14em] text-violet-300`}>
          Quick check &mdash; not graded
        </span>
      </div>

      <p className="text-[15px] font-medium text-white mb-4 leading-relaxed">{question}</p>

      <div className="space-y-2">
        {options.map((option, i) => {
          const isCorrectOption = i === correctAnswer
          const isPicked = picked === i

          let state = "border-slate-700 bg-slate-900/50 text-slate-300 hover:border-violet-500/50 hover:bg-violet-500/5"
          if (answered && isCorrectOption) {
            state = "border-emerald-500/50 bg-emerald-500/10 text-emerald-100"
          } else if (answered && isPicked) {
            state = "border-rose-500/50 bg-rose-500/10 text-rose-100"
          } else if (answered) {
            state = "border-slate-800 bg-slate-900/30 text-slate-500"
          }

          return (
            <button
              key={i}
              onClick={() => !answered && setPicked(i)}
              disabled={answered}
              className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center gap-3 ${state} ${
                answered ? "cursor-default" : "cursor-pointer"
              }`}
            >
              <span className="flex-shrink-0">
                {answered && isCorrectOption ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : answered && isPicked ? (
                  <X className="w-4 h-4 text-rose-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 opacity-40" />
                )}
              </span>
              <span>{option}</span>
            </button>
          )
        })}
      </div>

      <AnimatePresence>
        {answered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-violet-500/20">
              <div className={`text-sm font-semibold mb-1 ${isRight ? "text-emerald-300" : "text-amber-300"}`}>
                {isRight ? "Correct" : "Not quite"}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{explanation}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Short definition used for key vocabulary. */
export function KeyTerm({ term, definition }: { term: string; definition: string }) {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-4">
      <div className="flex items-baseline gap-2 flex-wrap mb-1">
        <span className="text-sm font-semibold text-white">{term}</span>
        <span className={`${GeistMono.className} text-[10px] uppercase tracking-[0.14em] text-slate-500`}>term</span>
      </div>
      <p className="text-sm text-slate-400 leading-relaxed">{definition}</p>
    </div>
  )
}

/** Caution note for limits and caveats. */
export function CautionNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.07] p-4 flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
      <div>
        <div className="text-sm font-semibold text-amber-200 mb-1">{title}</div>
        <div className="text-sm leading-relaxed text-amber-50/85">{children}</div>
      </div>
    </div>
  )
}

/** Monospace label, for data readouts like rsIDs and loci. */
export function DataLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`${GeistMono.className} ${className}`}>{children}</span>
}
