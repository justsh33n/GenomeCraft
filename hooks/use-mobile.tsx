"use client"

import { useDevice } from "@/hooks/use-device"

/** True on phone-sized screens (under 768px). */
export function useMobile() {
  return useDevice().device === "mobile"
}
