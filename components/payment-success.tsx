"use client"

import { motion } from "framer-motion"
import { CheckCircle, Download, ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import Confetti from "./confetti"
import { useState } from "react"

interface PaymentSuccessProps {
  session?: any
}

export default function PaymentSuccess({ session }: PaymentSuccessProps) {
  const [showConfetti, setShowConfetti] = useState(true)

  const customerEmail = session?.customer_details?.email
  const amountTotal = session?.amount_total ? (session.amount_total / 100).toFixed(2) : "0.00"
  const currency = session?.currency?.toUpperCase() || "USD"

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <Confetti active={showConfetti} />

      <motion.div
        className="max-w-md w-full space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        onAnimationComplete={() => {
          setTimeout(() => setShowConfetti(false), 3000)
        }}
      >
        <motion.div
          className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <CheckCircle className="w-8 h-8 text-green-600" />
        </motion.div>

        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-white">Payment Successful!</h1>
          <p className="text-slate-300">Thank you for your purchase. You now have access to premium features.</p>
        </div>

        {session && (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-lg">Order Details</CardTitle>
              <CardDescription className="text-slate-400">Your payment has been processed successfully</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {customerEmail && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Email:</span>
                  <span className="text-white">{customerEmail}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Amount:</span>
                <span className="text-white">
                  {currency} {amountTotal}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="text-green-400">Completed</span>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          <Button
            asChild
            className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
          >
            <Link href="/">
              <Sparkles className="w-4 h-4 mr-2" />
              Start Creating with Premium
            </Link>
          </Button>

          <Button
            variant="outline"
            className="w-full border-slate-600 text-slate-300 hover:bg-slate-800 bg-transparent"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Receipt
          </Button>
        </div>

        <div className="text-center">
          <p className="text-sm text-slate-400 mb-2">Need help getting started?</p>
          <Button variant="link" asChild className="text-purple-400 hover:text-purple-300">
            <Link href="/help">
              View Documentation <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
