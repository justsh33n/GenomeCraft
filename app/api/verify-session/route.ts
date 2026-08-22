import { type NextRequest, NextResponse } from "next/server"
import { getStripeServer, STRIPE_NOT_CONFIGURED } from "@/lib/stripe-server"

export async function GET(request: NextRequest) {
  try {
    const stripe = getStripeServer()

    if (!stripe) {
      return NextResponse.json(STRIPE_NOT_CONFIGURED, { status: 503 })
    }

    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get("session_id")

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 })
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items", "customer"],
    })

    return NextResponse.json(session)
  } catch (error) {
    console.error("Error verifying session:", error)
    return NextResponse.json({ error: "Failed to verify session" }, { status: 500 })
  }
}
