"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ExternalLink, CreditCard, Calendar, DollarSign } from "lucide-react"

interface SubscriptionManagementProps {
  subscription?: {
    id: string
    status: string
    current_period_end: number
    cancel_at_period_end: boolean
    items: {
      data: Array<{
        price: {
          id: string
          nickname: string
          unit_amount: number
          currency: string
          recurring: {
            interval: string
          }
        }
      }>
    }
  }
  customerId?: string
}

export default function SubscriptionManagement({ subscription, customerId }: SubscriptionManagementProps) {
  const [loading, setLoading] = useState(false)

  const handleManageSubscription = async () => {
    if (!customerId) return

    setLoading(true)
    try {
      const response = await fetch("/api/create-portal-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ customerId }),
      })

      const { url } = await response.json()
      window.location.href = url
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!subscription) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Subscription Status
          </CardTitle>
          <CardDescription>You don't have an active subscription</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Subscribe to unlock premium templates and advanced features.
          </p>
          <Button variant="outline">View Plans</Button>
        </CardContent>
      </Card>
    )
  }

  const price = subscription.items.data[0]?.price
  const amount = price ? (price.unit_amount / 100).toFixed(2) : "0.00"
  const currency = price?.currency.toUpperCase() || "USD"
  const interval = price?.recurring.interval || "month"

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Subscription Status
        </CardTitle>
        <CardDescription>Manage your subscription and billing</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Status</span>
          <Badge variant={subscription.status === "active" ? "default" : "secondary"}>{subscription.status}</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Plan</span>
          <span className="text-sm">{price?.nickname || "Premium Plan"}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium flex items-center gap-1">
            <DollarSign className="w-4 h-4" />
            Price
          </span>
          <span className="text-sm">
            {currency} {amount}/{interval}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            Next billing
          </span>
          <span className="text-sm">{new Date(subscription.current_period_end * 1000).toLocaleDateString()}</span>
        </div>

        {subscription.cancel_at_period_end && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              Your subscription will cancel at the end of the current billing period.
            </p>
          </div>
        )}

        <Button
          onClick={handleManageSubscription}
          disabled={loading}
          className="w-full bg-transparent"
          variant="outline"
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          {loading ? "Loading..." : "Manage Subscription"}
        </Button>
      </CardContent>
    </Card>
  )
}
