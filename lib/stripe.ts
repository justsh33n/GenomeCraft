import { loadStripe, type Stripe } from "@stripe/stripe-js"

let stripePromise: Promise<Stripe | null>

export const getStripe = () => {
  if (!stripePromise) {
    // Check if we're in test mode
    if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
      console.warn("Stripe publishable key not found. Running in test mode.")

      // Return a mock Stripe object for testing
      stripePromise = Promise.resolve({
        redirectToCheckout: async () => {
          console.log("Test mode: redirectToCheckout called")
          return { error: null }
        },
      } as unknown as Stripe)

      return stripePromise
    }

    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
  }
  return stripePromise
}
