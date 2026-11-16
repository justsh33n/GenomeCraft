"use client"

import { useSyncExternalStore } from "react"

export type DeviceType = "mobile" | "tablet" | "desktop"

export interface DeviceInfo {
  device: DeviceType
  isTouch: boolean
  isLandscape: boolean
}

const PHONE_QUERY = "(max-width: 767px)"
const TABLET_QUERY = "(max-width: 1279px) and (pointer: coarse)"
const TOUCH_QUERY = "(pointer: coarse)"
const LANDSCAPE_QUERY = "(orientation: landscape)"

const SERVER_INFO: DeviceInfo = { device: "desktop", isTouch: false, isLandscape: true }

let cached: DeviceInfo = SERVER_INFO

function read(): DeviceInfo {
  if (typeof window === "undefined" || !window.matchMedia) return SERVER_INFO

  const device: DeviceType = window.matchMedia(PHONE_QUERY).matches
    ? "mobile"
    : window.matchMedia(TABLET_QUERY).matches
      ? "tablet"
      : "desktop"
  const isTouch = window.matchMedia(TOUCH_QUERY).matches
  const isLandscape = window.matchMedia(LANDSCAPE_QUERY).matches

  // Keep the same object reference until something changes so React skips re-renders.
  if (cached.device === device && cached.isTouch === isTouch && cached.isLandscape === isLandscape) {
    return cached
  }
  cached = { device, isTouch, isLandscape }
  return cached
}

function subscribe(onChange: () => void) {
  const queries = [PHONE_QUERY, TABLET_QUERY, TOUCH_QUERY, LANDSCAPE_QUERY].map((q) => window.matchMedia(q))
  queries.forEach((q) => q.addEventListener("change", onChange))
  return () => queries.forEach((q) => q.removeEventListener("change", onChange))
}

/**
 * Detects phone, tablet or desktop from viewport width and input type.
 * Uses media-query change events instead of a resize listener, so it never
 * fires while the user is scrolling or pinching.
 */
export function useDevice(): DeviceInfo {
  return useSyncExternalStore(subscribe, read, () => SERVER_INFO)
}
