"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import PaymentSuccess from "@/components/payment-success"
import LoadingScreen from "@/components/loading-screen"

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (sessionId) {
      fetch(`/api/verify-session?session_id=${sessionId}`)
        .then((res) => res.json())
        .then((data) => {
          setSession(data)
          setLoading(false)
        })
        .catch((error) => {
          console.error("Error verifying session:", error)
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [sessionId])

  if (loading) {
    return <LoadingScreen />
  }

  return <PaymentSuccess session={session} />
}
