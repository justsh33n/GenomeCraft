"use client"

import { useEffect } from "react"
import { useDevice } from "@/hooks/use-device"

/**
 * Mirrors the detected device onto <html data-device="mobile|tablet|desktop">
 * so global CSS can lighten effects and tighten spacing on touch devices
 * without every component needing its own check.
 */
export default function DeviceSync() {
  const { device, isTouch } = useDevice()

  useEffect(() => {
    const root = document.documentElement
    root.dataset.device = device
    root.dataset.touch = String(isTouch)
  }, [device, isTouch])

  return null
}
