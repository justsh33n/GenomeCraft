import { type NextRequest, NextResponse } from "next/server"
import { getStripeServer, STRIPE_NOT_CONFIGURED } from "@/lib/stripe-server"

export async function POST(request: NextRequest) {
  try {
    const stripe = getStripeServer()

    if (!stripe) {
      return NextResponse.json(STRIPE_NOT_CONFIGURED, { status: 503 })
    }

    const { customerId } = await request.json()

    if (!customerId) {
      return NextResponse.json({ error: "Customer ID is required" }, { status: 400 })
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${request.headers.get("origin")}/`,
    })

    return NextResponse.json({ url: portalSession.url })
  } catch (error) {
    console.error("Error creating portal session:", error)
    return NextResponse.json({ error: "Failed to create portal session" }, { status: 500 })
  }
}
