import { type NextRequest, NextResponse } from "next/server"
import { getStripeServer, STRIPE_NOT_CONFIGURED } from "@/lib/stripe-server"

export async function POST(request: NextRequest) {
  try {
    const stripe = getStripeServer()

    if (!stripe) {
      return NextResponse.json(STRIPE_NOT_CONFIGURED, { status: 503 })
    }

    const { priceId, mode = "subscription" } = await request.json()

    if (!priceId) {
      return NextResponse.json({ error: "Price ID is required" }, { status: 400 })
    }

    const session = await stripe.checkout.sessions.create({
      mode: mode as "subscription" | "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${request.headers.get("origin")}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.headers.get("origin")}/payment-cancelled`,
      automatic_tax: { enabled: true },
      billing_address_collection: "required",
      customer_creation: "always",
    })

    return NextResponse.json({ sessionId: session.id })
  } catch (error) {
    console.error("Error creating checkout session:", error)
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 })
  }
}
