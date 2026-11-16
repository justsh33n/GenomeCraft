"use client"

import { useCallback, useEffect } from "react"
import useSWR, { mutate } from "swr"

const KEY = "/api/profile"

export interface ProfileData {
  profile: { coins: number; xp: number; level: number; plan: string }
  items: Array<{ itemId: string; shop: string }>
}

export interface Progress {
  coins: number
  xp: number
  level: number
}

export type PurchaseResult =
  | { ok: true; coins: number; itemId: string; shop: string; alreadyOwned?: boolean }
  | { ok: false; error: string; coins?: number }

async function fetcher(url: string): Promise<ProfileData> {
  const response = await fetch(url, { credentials: "include" })
  if (!response.ok) throw new Error("Could not load profile")
  return response.json()
}

// Saves are queued so a purchase can never be overwritten by an older progress save.
let queue: Promise<unknown> = Promise.resolve()
let pending: Partial<Progress> | null = null
let timer: ReturnType<typeof setTimeout> | null = null

function flush(keepalive = false) {
  if (timer) clearTimeout(timer)
  timer = null
  if (!pending) return
  const body = JSON.stringify(pending)
  pending = null
  queue = queue
    .then(() =>
      fetch(KEY, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive,
      }),
    )
    .catch(() => {})
}

export function useProfile() {
  const { data, error, isLoading } = useSWR<ProfileData>(KEY, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: true,
    errorRetryCount: 3,
  })

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flush(true)
    }
    document.addEventListener("visibilitychange", onHide)
    window.addEventListener("pagehide", () => flush(true))
    return () => document.removeEventListener("visibilitychange", onHide)
  }, [])

  const saveProgress = useCallback((progress: Partial<Progress>) => {
    pending = { ...pending, ...progress }
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => flush(), 600)
  }, [])

  const purchase = useCallback(async (itemId: string): Promise<PurchaseResult> => {
    flush()
    const run = queue.then(async (): Promise<PurchaseResult> => {
      try {
        const response = await fetch(`${KEY}/purchase`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId }),
        })
        const json = await response.json()
        if (!response.ok) return { ok: false, error: json.error ?? "Purchase failed", coins: json.coins }

        await mutate(
          KEY,
          (current?: ProfileData) =>
            current && {
              profile: { ...current.profile, coins: json.coins },
              items: current.items.some((item) => item.itemId === json.itemId)
                ? current.items
                : [...current.items, { itemId: json.itemId, shop: json.shop }],
            },
          { revalidate: false },
        )
        return { ok: true, coins: json.coins, itemId: json.itemId, shop: json.shop, alreadyOwned: json.alreadyOwned }
      } catch {
        return { ok: false, error: "Network error. Try again." }
      }
    })
    queue = run
    return run
  }, [])

  return { data, error, isLoading, saveProgress, purchase }
}
