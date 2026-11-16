"use client"

import { useEffect, useState } from "react"
import { AnimatePresence } from "framer-motion"
import ReactFlowGame from "@/components/react-flow-game"
import WelcomePopup from "@/components/welcome-popup"
import ModeSelection from "@/components/mode-selection"
import MobileTutorial, { MOBILE_TUTORIAL_EVENT, MOBILE_TUTORIAL_KEY } from "@/components/mobile-tutorial"
import { useDevice } from "@/hooks/use-device"

type Mode = "scientist" | "fun" | "educational"
type TutorialState = "off" | "first" | "replay"

export default function Home() {
  const { device } = useDevice()
  const [showWelcome, setShowWelcome] = useState(true)
  const [showModeSelection, setShowModeSelection] = useState(false)
  const [selectedMode, setSelectedMode] = useState<Mode | null>(null)
  const [tutorial, setTutorial] = useState<TutorialState>("off")

  const handleWelcomeComplete = () => {
    setShowWelcome(false)
    setShowModeSelection(true)
  }

  const handleModeSelect = (mode: Mode) => {
    setSelectedMode(mode)
    setShowModeSelection(false)

    // Phones and tablets get a short guide once, before the game's own tutorials start.
    let seen = false
    try {
      seen = localStorage.getItem(MOBILE_TUTORIAL_KEY) === "true"
    } catch {}
    if (device !== "desktop" && !seen) setTutorial("first")
  }

  // The game's phone-guide button asks for a replay through this event.
  useEffect(() => {
    const replay = () => setTutorial("replay")
    window.addEventListener(MOBILE_TUTORIAL_EVENT, replay)
    return () => window.removeEventListener(MOBILE_TUTORIAL_EVENT, replay)
  }, [])

  return (
    <div className="app-shell h-screen h-[100dvh] w-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden">
      <AnimatePresence mode="wait">
        {showWelcome && <WelcomePopup key="welcome" onComplete={handleWelcomeComplete} />}

        {showModeSelection && <ModeSelection key="mode-selection" onModeSelect={handleModeSelect} />}
      </AnimatePresence>

      {selectedMode && tutorial !== "first" && <ReactFlowGame mode={selectedMode} />}

      {tutorial !== "off" && <MobileTutorial variant={tutorial} onDone={() => setTutorial("off")} />}
    </div>
  )
}
