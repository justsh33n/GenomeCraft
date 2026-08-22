import Stripe from "stripe"

let stripeClient: Stripe | null = null

/**
 * Lazily creates the server-side Stripe client.
 *
 * The client is intentionally NOT constructed at module scope: `next build`
 * imports every route handler while collecting page data, and the Stripe
 * constructor throws ("Neither apiKey nor config.authenticator provided")
 * when STRIPE_SECRET_KEY is missing. That turns an unconfigured environment
 * into a hard build failure.
 *
 * Returns null when STRIPE_SECRET_KEY is not set so callers can degrade
 * gracefully with a 503 instead of crashing.
 */
export function getStripeServer(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY

  if (!secretKey) {
    return null
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey, {
      apiVersion: "2024-06-20",
    })
  }

  return stripeClient
}

/** Standard response body for routes hit while Stripe is unconfigured. */
export const STRIPE_NOT_CONFIGURED = {
  error: "Payments are not configured on this deployment (STRIPE_SECRET_KEY is missing).",
} as const
