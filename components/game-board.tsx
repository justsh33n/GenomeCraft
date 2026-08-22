"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import LoadingScreen from "@/components/loading-screen"
import FallbackGame from "@/components/fallback-game"

// Dynamically import ReactFlowGame with no SSR
const ReactFlowGame = dynamic(() => import("@/components/react-flow-game"), {
  ssr: false,
  loading: () => <LoadingScreen />,
})

export default function GameBoard() {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    // Increase loading time to ensure DOM is fully ready before ReactFlow initializes
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    // Add more robust error handling for ReactFlow initialization
    const handleError = (error: ErrorEvent) => {
      console.error("Error occurred:", error)
      setHasError(true)
    }

    const handleRejection = (event: PromiseRejectionEvent) => {
      console.error("Promise rejection:", event.reason)
      setHasError(true)
    }

    window.addEventListener("error", handleError)
    window.addEventListener("unhandledrejection", handleRejection)

    return () => {
      clearTimeout(timer)
      window.removeEventListener("error", handleError)
      window.removeEventListener("unhandledrejection", handleRejection)
    }
  }, [])

  // Show loading screen while loading
  if (isLoading) {
    return <LoadingScreen />
  }

  // Show fallback game if there's an error
  if (hasError) {
    return <FallbackGame />
  }

  // Show ReactFlow game
  return <ReactFlowGame />
}
