"use client"
import { X, CreditCard, Gift } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { motion } from "framer-motion"
import SubscriptionPlans from "./subscription-plans"
import OneTimePurchases from "./one-time-purchases"
import { useState } from "react"

interface SubscriptionModalProps {
  userId: string
  currentPlan?: string
  onClose: () => void
  onSubscriptionSuccess?: (planType: string) => void
}

export default function SubscriptionModal({
  userId,
  currentPlan = "basic",
  onClose,
  onSubscriptionSuccess,
}: SubscriptionModalProps) {
  const [activeTab, setActiveTab] = useState("subscriptions")

  const handleTabChange = (value: string) => {
    setActiveTab(value)

    // For testing purposes, simulate subscription success when changing tabs
    if (process.env.NODE_ENV === "development" && value === "subscriptions" && onSubscriptionSuccess) {
      // This is just for testing - in production this would happen after payment
      setTimeout(() => {
        onSubscriptionSuccess("premium")
      }, 500)
    }
  }

  return (
    <motion.div
      className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-purple-500/30 rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-4 border-b border-purple-500/20 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-white">GENOMECRAFT Subscriptions</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800/50">
            <X className="w-5 h-5" />
          </button>
        </div>

        <Tabs defaultValue="subscriptions" className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 pt-4">
            <TabsList className="grid grid-cols-2 bg-slate-800/70">
              <TabsTrigger
                value="subscriptions"
                className="flex items-center gap-1 data-[state=active]:bg-purple-900/50"
                onClick={() => handleTabChange("subscriptions")}
              >
                <CreditCard className="w-4 h-4" /> Subscriptions
              </TabsTrigger>
              <TabsTrigger
                value="purchases"
                className="flex items-center gap-1 data-[state=active]:bg-fuchsia-900/50"
                onClick={() => handleTabChange("purchases")}
              >
                <Gift className="w-4 h-4" /> One-time Purchases
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-auto p-6">
            <TabsContent value="subscriptions" className="mt-0 h-full">
              <div className="space-y-6">
                <div className="text-center max-w-2xl mx-auto mb-8">
                  <h3 className="text-xl font-bold text-white mb-2">Upgrade Your DNA Experience</h3>
                  <p className="text-slate-300">
                    Choose the plan that's right for you and take your genetic simulations to the next level with
                    premium features and exclusive content.
                  </p>
                </div>
                <SubscriptionPlans userId={userId} currentPlan={currentPlan} onClose={onClose} />
              </div>
            </TabsContent>

            <TabsContent value="purchases" className="mt-0 h-full">
              <div className="space-y-6">
                <div className="text-center max-w-2xl mx-auto mb-8">
                  <h3 className="text-xl font-bold text-white mb-2">Enhance Your DNA Toolkit</h3>
                  <p className="text-slate-300">
                    Expand your genetic engineering capabilities with these one-time purchases that unlock permanent
                    access to premium content.
                  </p>
                </div>
                <OneTimePurchases userId={userId} onClose={onClose} />
              </div>
            </TabsContent>
          </div>
        </Tabs>

        <div className="p-4 border-t border-purple-500/20 flex justify-between items-center">
          <div className="text-xs text-slate-400">All purchases are processed securely through Stripe</div>
          <Button onClick={onClose} className="bg-slate-800 border-slate-700 hover:bg-slate-700">
            Close
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
