"use client"

import { useState } from "react"
import { Check, Sparkles, Crown, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { getStripe } from "@/lib/stripe"
import { useToast } from "@/hooks/use-toast"

interface SubscriptionPlansProps {
  userId: string
  currentPlan?: string
  onClose: () => void
}

// Update the plans array to use empty price IDs for now and add a comment
const plans = [
  {
    id: "basic",
    name: "Basic",
    price: "$0",
    priceId: "", // Free plan doesn't need a Stripe price ID
    description: "Get started with essential features",
    features: [
      "Basic DNA traits (25 variants)",
      "Standard templates (3)",
      "Limited simulations (5/day)",
      "Basic life events",
      "Community support"
    ],
    highlighted: false,
    color: "from-slate-600 to-slate-700",
    icon: <Sparkles className="w-5 h-5 text-slate-300" />,
    limits: {
      dailySimulations: 5,
      templates: 3,
      traits: 25,
      saveSlots: 0,
      exportFormats: [],
      premiumTraits: false,
      customNames: false,
      analytics: false,
      prioritySupport: false,
      apiAccess: false
    }
  },
  {
    id: "premium",
    name: "Premium",
    price: "$9.99",
    priceId: "price_1OvXYZHGfJdT8V7Y8V7Y8V7Y", // Replace with your actual Stripe price ID
    description: "Unlock enhanced features and templates",
    features: [
      "All Basic features",
      "Premium DNA traits (100+ variants)",
      "Advanced templates (15+)",
      "Unlimited simulations",
      "AI-generated questions (100%)",
      "Character customization",
      "Save & export lives (JSON/PDF)",
      "Enhanced analytics",
      "Priority email support"
    ],
    highlighted: true,
    color: "from-purple-600 to-fuchsia-600",
    icon: <Star className="w-5 h-5 text-yellow-300" />,
    limits: {
      dailySimulations: -1, // unlimited
      templates: 15,
      traits: 100,
      saveSlots: 10,
      exportFormats: ['json', 'pdf'],
      premiumTraits: true,
      customNames: true,
      analytics: true,
      prioritySupport: true,
      apiAccess: false,
      aiQuestions: true,
      characterEdit: true
    }
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19.99",
    priceId: "price_1OvXZaHGfJdT8V7Y8V7Y8V7Y", // Replace with your actual Stripe price ID
    description: "For serious DNA crafters and researchers",
    features: [
      "All Premium features",
      "Exclusive Pro templates (50+)",
      "Advanced analytics dashboard",
      "Bulk life generation (100 at once)",
      "Custom trait creation",
      "Scientific mode access",
      "Priority live chat support",
      "Early access to beta features",
      "Custom DNA exports (CSV/XML/API)",
      "Full API access with 10k calls/month",
      "White-label exports"
    ],
    highlighted: false,
    color: "from-cyan-600 to-blue-600",
    icon: <Crown className="w-5 h-5 text-amber-300" />,
    limits: {
      dailySimulations: -1, // unlimited
      templates: 50,
      traits: -1, // unlimited
      saveSlots: -1, // unlimited
      exportFormats: ['json', 'pdf', 'csv', 'xml'],
      premiumTraits: true,
      customNames: true,
      analytics: true,
      prioritySupport: true,
      apiAccess: true,
      aiQuestions: true,
      characterEdit: true,
      bulkGeneration: true,
      customTraits: true,
      scientificMode: true,
      whiteLabel: true,
      betaAccess: true
    }
  },
]

const handleSubscribe = async (
  priceId: string,
  planType: string,
  userId: string,
  onClose: () => void,
  toast: any,
  setIsLoading: (value: string | null) => void,
) => {
  if (!priceId) {
    // Handle free plan selection
    toast({
      title: "Free Plan Selected",
      description: "You're now on the Basic plan",
    })
    onClose()
    return
  }

  // For testing purposes, show a success toast and simulate subscription
  if (process.env.NODE_ENV === "development" || !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    setIsLoading(planType)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Test Mode: Subscription Successful",
      description: `You've subscribed to the ${planType} plan!`,
    })

    // Close the modal
    onClose()
    setIsLoading(null)
    return
  }

  try {
    setIsLoading(planType)

    // Create checkout session
    const response = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        price: priceId,
        userId,
        planType,
        isSubscription: true,
      }),
    })

    const { sessionId, error } = await response.json()

    if (error) {
      throw new Error(error.message)
    }

    // Redirect to Stripe Checkout
    const stripe = await getStripe()
    const { error: stripeError } = await stripe!.redirectToCheckout({ sessionId })

    if (stripeError) {
      throw new Error(stripeError.message)
    }
  } catch (error) {
    console.error("Error subscribing:", error)
    toast({
      title: "Subscription Error",
      description: "There was a problem processing your subscription",
      variant: "destructive",
    })
  } finally {
    setIsLoading(null)
  }
}

export default function SubscriptionPlans({ userId, currentPlan = "basic", onClose }: SubscriptionPlansProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const { toast } = useToast()

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
      {plans.map((plan) => (
        <Card
          key={plan.id}
          className={`relative overflow-hidden ${
            plan.highlighted ? "border-purple-500 shadow-lg shadow-purple-500/20" : "border-slate-700"
          }`}
        >
          {plan.highlighted && (
            <div className="absolute top-0 right-0">
              <div className="bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-xs font-bold px-3 py-1 transform rotate-0 translate-x-2 -translate-y-0">
                MOST POPULAR
              </div>
            </div>
          )}
          <CardHeader className={`bg-gradient-to-r ${plan.color} text-white`}>
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              {plan.icon}
            </div>
            <CardDescription className="text-white/80">{plan.description}</CardDescription>
            <div className="mt-2">
              <span className="text-3xl font-bold">{plan.price}</span>
              {plan.id !== "basic" && <span className="text-sm text-white/80">/month</span>}
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <ul className="space-y-3">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              className={`w-full ${
                plan.highlighted
                  ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                  : plan.id === "pro"
                    ? "bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                    : ""
              }`}
              disabled={currentPlan === plan.id || isLoading !== null}
              onClick={() => handleSubscribe(plan.priceId, plan.id, userId, onClose, toast, setIsLoading)}
            >
              {isLoading === plan.id ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Processing...
                </div>
              ) : currentPlan === plan.id ? (
                "Current Plan"
              ) : (
                `Subscribe to ${plan.name}`
              )}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
