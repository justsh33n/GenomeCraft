"use client"

import { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, RotateCcw, Check, X, Trash2, Layers, Sparkles, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { learningModules, glossaryTerms, type Flashcard } from "@/lib/educational-content"
import { useToast } from "@/hooks/use-toast"

const STORAGE_KEY = "genomecraft_flashcards"

/** Cards the learner wrote themselves, persisted separately from lesson content. */
function loadCustomCards(): Flashcard[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Flashcard[]) : []
  } catch (error) {
    console.error("Could not read saved flashcards:", error)
    return []
  }
}

function saveCustomCards(cards: Flashcard[]) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
  } catch (error) {
    console.error("Could not save flashcards:", error)
  }
}

export default function FlashcardsPanel() {
  const { toast } = useToast()
  const [customCards, setCustomCards] = useState<Flashcard[]>([])
  const [deckId, setDeckId] = useState<string>("dna-basics")
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [reviewPile, setReviewPile] = useState<string[]>([])
  const [knownPile, setKnownPile] = useState<string[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [draftFront, setDraftFront] = useState("")
  const [draftBack, setDraftBack] = useState("")

  useEffect(() => {
    setCustomCards(loadCustomCards())
  }, [])

  // Decks: one per module that defines cards, plus glossary and custom cards.
  const decks = useMemo(() => {
    const moduleDecks = learningModules
      .filter((m) => m.flashcards && m.flashcards.length > 0)
      .map((m) => ({
        id: m.id,
        name: m.title,
        cards: (m.flashcards ?? []).map((c) => ({ ...c, moduleId: m.id })),
      }))

    const glossaryDeck = {
      id: "glossary",
      name: "Genetics Glossary",
      cards: glossaryTerms.map((term, i) => ({
        id: `glossary-${i}`,
        front: term.term,
        back: term.definition,
      })),
    }

    const customDeck = {
      id: "custom",
      name: "My Cards",
      cards: customCards,
    }

    return [...moduleDecks, glossaryDeck, customDeck]
  }, [customCards])

  const activeDeck = decks.find((d) => d.id === deckId) ?? decks[0]
  const cards = activeDeck?.cards ?? []
  const card = cards[index]
  const reviewed = knownPile.length + reviewPile.length
  const finished = cards.length > 0 && reviewed >= cards.length

  const resetSession = () => {
    setIndex(0)
    setFlipped(false)
    setReviewPile([])
    setKnownPile([])
  }

  const selectDeck = (id: string) => {
    setDeckId(id)
    resetSession()
  }

  const advance = () => {
    setFlipped(false)
    setIndex((i) => (i + 1 < cards.length ? i + 1 : i))
  }

  const markKnown = () => {
    if (!card) return
    setKnownPile((p) => (p.includes(card.id) ? p : [...p, card.id]))
    setReviewPile((p) => p.filter((id) => id !== card.id))
    advance()
  }

  const markForReview = () => {
    if (!card) return
    setReviewPile((p) => (p.includes(card.id) ? p : [...p, card.id]))
    setKnownPile((p) => p.filter((id) => id !== card.id))
    advance()
  }

  const addCard = () => {
    if (!draftFront.trim() || !draftBack.trim()) {
      toast({
        title: "Both sides needed",
        description: "Fill in the question and the answer before saving.",
        variant: "destructive",
      })
      return
    }

    const next: Flashcard = {
      id: `custom-${Date.now()}`,
      front: draftFront.trim(),
      back: draftBack.trim(),
      custom: true,
    }

    const updated = [...customCards, next]
    setCustomCards(updated)
    saveCustomCards(updated)
    setDraftFront("")
    setDraftBack("")
    setShowCreate(false)
    setDeckId("custom")
    resetSession()

    toast({ title: "Card saved", description: "Added to your My Cards deck." })
  }

  const deleteCard = (id: string) => {
    const updated = customCards.filter((c) => c.id !== id)
    setCustomCards(updated)
    saveCustomCards(updated)
    if (index >= updated.length) setIndex(Math.max(0, updated.length - 1))
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Deck picker */}
      <div className="flex-shrink-0 p-6 pb-4 border-b border-slate-800">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-400" />
              Flashcards
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Flip a card, decide whether you knew it, and build a review pile of the ones you did not.
            </p>
          </div>
          <Button
            onClick={() => setShowCreate((s) => !s)}
            variant="outline"
            className="border-teal-500/40 text-teal-300 hover:bg-teal-500/10 flex-shrink-0"
          >
            <Plus className="w-4 h-4 mr-2" />
            New card
          </Button>
        </div>

        <div className="flex gap-2 flex-wrap">
          {decks.map((deck) => (
            <button
              key={deck.id}
              onClick={() => selectDeck(deck.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                deckId === deck.id
                  ? "bg-teal-500/15 border-teal-500/50 text-teal-200"
                  : "bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300"
              }`}
            >
              {deck.name}
              <span className="ml-2 opacity-60">{deck.cards.length}</span>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-400 mb-1.5 block">Front (the question)</label>
                  <Input
                    value={draftFront}
                    onChange={(e) => setDraftFront(e.target.value)}
                    placeholder="e.g. Which base pairs with guanine?"
                    className="bg-slate-950 border-slate-700"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 mb-1.5 block">Back (the answer)</label>
                  <Textarea
                    value={draftBack}
                    onChange={(e) => setDraftBack(e.target.value)}
                    placeholder="e.g. Cytosine, joined by three hydrogen bonds."
                    className="bg-slate-950 border-slate-700 min-h-[72px]"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" onClick={() => setShowCreate(false)} className="text-slate-400">
                    Cancel
                  </Button>
                  <Button onClick={addCard} className="bg-gradient-to-r from-teal-500 to-emerald-600">
                    Save card
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Card area */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6">
        {cards.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <Sparkles className="w-10 h-10 text-slate-600 mb-3" />
            <p className="text-slate-400 mb-1">This deck is empty.</p>
            <p className="text-sm text-slate-500">Use "New card" to write your own revision questions.</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            {/* Session progress */}
            <div className="flex items-center justify-between mb-4 text-sm">
              <span className="text-slate-400">
                Card {Math.min(index + 1, cards.length)} of {cards.length}
              </span>
              <div className="flex gap-2">
                <Badge variant="outline" className="bg-emerald-900/20 text-emerald-300 border-emerald-500/40">
                  Knew it: {knownPile.length}
                </Badge>
                <Badge variant="outline" className="bg-amber-900/20 text-amber-300 border-amber-500/40">
                  Review: {reviewPile.length}
                </Badge>
              </div>
            </div>

            {/* The card itself */}
            <button
              onClick={() => setFlipped((f) => !f)}
              className="w-full text-left"
              aria-label={flipped ? "Show question" : "Reveal answer"}
            >
              <motion.div
                key={`${card?.id}-${flipped}`}
                initial={{ rotateX: flipped ? -90 : 90, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ duration: 0.25 }}
                className={`min-h-[220px] rounded-2xl border p-8 flex flex-col justify-center ${
                  flipped
                    ? "border-emerald-500/40 bg-emerald-500/[0.07]"
                    : "border-slate-700 bg-slate-900/70 hover:border-slate-600"
                }`}
              >
                <div className="text-[11px] uppercase tracking-[0.14em] text-slate-500 mb-3">
                  {flipped ? "Answer" : "Question"}
                </div>
                <p className={`text-lg leading-relaxed ${flipped ? "text-emerald-50" : "text-white font-medium"}`}>
                  {flipped ? card?.back : card?.front}
                </p>
                {!flipped && <p className="text-xs text-slate-500 mt-6">Click the card to reveal the answer</p>}
              </motion.div>
            </button>

            {/* Grading */}
            <div className="flex items-center justify-between gap-3 mt-5">
              <Button
                variant="outline"
                onClick={() => {
                  setFlipped(false)
                  setIndex((i) => Math.max(0, i - 1))
                }}
                disabled={index === 0}
                className="border-slate-700"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </Button>

              {flipped ? (
                <div className="flex gap-2">
                  <Button
                    onClick={markForReview}
                    variant="outline"
                    className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                  >
                    <X className="w-4 h-4 mr-1.5" />
                    Review again
                  </Button>
                  <Button onClick={markKnown} className="bg-gradient-to-r from-emerald-500 to-teal-600">
                    <Check className="w-4 h-4 mr-1.5" />
                    Knew it
                  </Button>
                </div>
              ) : (
                <Button onClick={() => setFlipped(true)} className="bg-gradient-to-r from-teal-500 to-emerald-600">
                  Reveal answer
                </Button>
              )}

              <Button
                variant="outline"
                onClick={advance}
                disabled={index >= cards.length - 1}
                className="border-slate-700"
              >
                Skip
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {finished && (
              <div className="mt-6 rounded-xl border border-teal-500/30 bg-teal-500/[0.07] p-4 text-center">
                <p className="text-sm text-teal-100 mb-3">
                  Deck complete. You knew {knownPile.length} of {cards.length}
                  {reviewPile.length > 0 && `, with ${reviewPile.length} to revisit`}.
                </p>
                <Button variant="outline" onClick={resetSession} className="border-teal-500/40 text-teal-300">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Study again
                </Button>
              </div>
            )}

            {/* Manage custom cards */}
            {deckId === "custom" && customCards.length > 0 && (
              <div className="mt-8">
                <h4 className="text-sm font-semibold text-slate-300 mb-2">Your cards</h4>
                <div className="space-y-2">
                  {customCards.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/60 p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-white truncate">{c.front}</p>
                        <p className="text-xs text-slate-500 truncate">{c.back}</p>
                      </div>
                      <button
                        onClick={() => deleteCard(c.id)}
                        className="text-slate-500 hover:text-rose-400 transition-colors flex-shrink-0"
                        aria-label="Delete card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
