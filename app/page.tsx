"use client"

import { useState } from "react"
import { AnimatePresence } from "framer-motion"
import ReactFlowGame from "@/components/react-flow-game"
import WelcomePopup from "@/components/welcome-popup"
import ModeSelection from "@/components/mode-selection"

export default function Home() {
  const [showWelcome, setShowWelcome] = useState(true)
  const [showModeSelection, setShowModeSelection] = useState(false)
  const [selectedMode, setSelectedMode] = useState<"scientist" | "fun" | "educational" | null>(null)

  const handleWelcomeComplete = () => {
    setShowWelcome(false)
    setShowModeSelection(true)
  }

  const handleModeSelect = (mode: "scientist" | "fun" | "educational") => {
    setSelectedMode(mode)
    setShowModeSelection(false)
  }

  return (
    <div className="app-shell h-screen h-[100dvh] w-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden">
      <AnimatePresence mode="wait">
        {showWelcome && <WelcomePopup key="welcome" onComplete={handleWelcomeComplete} />}

        {showModeSelection && <ModeSelection key="mode-selection" onModeSelect={handleModeSelect} />}
      </AnimatePresence>

      {selectedMode && <ReactFlowGame mode={selectedMode} />}
    </div>
  )
}