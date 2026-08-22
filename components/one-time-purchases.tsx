"use client"

import { useState } from "react"
import { Check, Dna, Star, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { getStripe } from "@/lib/stripe"
import { useToast } from "@/hooks/use-toast"

interface OneTimePurchasesProps {
  userId: string
  onClose: () => void
}

// Update the purchaseItems array to use empty price IDs
const purchaseItems = [
  {
    id: "premium-traits-pack",
    name: "Premium Traits Pack",
    price: "$4.99",
    priceId: "price_1OvXabHGfJdT8V7Y8V7Y8V7Y", // Replace with your actual Stripe price ID
    description: "Unlock exclusive genetic, environmental, and psychological traits",
    features: [
      "10 exclusive genetic traits",
      "8 unique environmental factors",
      "12 advanced psychological traits",
      "Lifetime access",
    ],
    icon: <Dna className="w-5 h-5 text-purple-400" />,
    color: "from-purple-600 to-fuchsia-600",
  },
  {
    id: "celebrity-templates",
    name: "Celebrity Templates",
    price: "$7.99",
    priceId: "price_1OvXbcHGfJdT8V7Y8V7Y8V7Y", // Replace with your actual Stripe price ID
    description: "Explore DNA templates inspired by famous personalities",
    features: [
      "15 celebrity-inspired templates",
      "Historical figures pack",
      "Future human evolution templates",
      "Lifetime access",
    ],
    icon: <Star className="w-5 h-5 text-yellow-400" />,
    color: "from-amber-500 to-yellow-600",
  },
  {
    id: "advanced-simulation",
    name: "Advanced Simulation",
    price: "$9.99",
    priceId: "price_1OvXcdHGfJdT8V7Y8V7Y8V7Y", // Replace with your actual Stripe price ID
    description: "Enhanced life simulation with detailed events and interactions",
    features: [
      "Detailed life events system",
      "Complex decision trees",
      "Relationship dynamics",
      "Career progression system",
      "Lifetime access",
    ],
    icon: <Zap className="w-5 h-5 text-cyan-400" />,
    color: "from-cyan-600 to-blue-600",
  },
]

export default function OneTimePurchases({ userId, onClose }: OneTimePurchasesProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const { toast } = useToast()

  const handlePurchase = async (priceId: string, itemId: string) => {
    // For testing purposes, show a success toast and simulate purchase
    if (process.env.NODE_ENV === "development" || !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
      setIsLoading(itemId)

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1500))

      toast({
        title: "Test Mode: Purchase Successful",
        description: `You've purchased the ${itemId} item!`,
      })

      // Close the modal
      onClose()
      setIsLoading(null)
      return
    }

    try {
      setIsLoading(itemId)

      // Create checkout session
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          price: priceId,
          userId,
          planType: itemId,
          isSubscription: false,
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
      console.error("Error processing purchase:", error)
      toast({
        title: "Purchase Error",
        description: "There was a problem processing your purchase",
        variant: "destructive",
      })
    } finally {
      setIsLoading(null)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
      {purchaseItems.map((item) => (
        <Card key={item.id} className="border-slate-700 hover:border-slate-600 transition-colors">
          <CardHeader className={`bg-gradient-to-r ${item.color} text-white`}>
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl">{item.name}</CardTitle>
              {item.icon}
            </div>
            <CardDescription className="text-white/80">{item.description}</CardDescription>
            <div className="mt-2">
              <span className="text-3xl font-bold">{item.price}</span>
              <span className="text-sm text-white/80"> one-time</span>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <ul className="space-y-3">
              {item.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              className={`w-full bg-gradient-to-r ${item.color}`}
              disabled={isLoading !== null}
              onClick={() => handlePurchase(item.priceId, item.id)}
            >
              {isLoading === item.id ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Processing...
                </div>
              ) : (
                "Purchase Now"
              )}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
