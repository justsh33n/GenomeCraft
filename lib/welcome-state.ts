// Simple utility to manage welcome popup state

// Check if welcome has been seen
export function hasSeenWelcome(): boolean {
  if (typeof window === "undefined") return false
  return localStorage.getItem("genomecraft-welcome-seen") === "true"
}

// Mark welcome as seen
export function markWelcomeAsSeen(): void {
  if (typeof window === "undefined") return
  localStorage.setItem("genomecraft-welcome-seen", "true")
}

// Reset welcome state (for testing)
export function resetWelcomeState(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem("genomecraft-welcome-seen")
}
