"use client"

import { motion } from "framer-motion"
import { XCircle, ArrowLeft, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function PaymentCancelled() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <motion.div
        className="max-w-md w-full text-center space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <XCircle className="w-8 h-8 text-red-600" />
        </motion.div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">Payment Cancelled</h1>
          <p className="text-slate-300">Your payment was cancelled. No charges were made to your account.</p>
        </div>

        <div className="space-y-3">
          <Button asChild className="w-full bg-purple-600 hover:bg-purple-700">
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Return to GenomeCraft
            </Link>
          </Button>

          <Button
            variant="outline"
            asChild
            className="w-full border-slate-600 text-slate-300 hover:bg-slate-800 bg-transparent"
          >
            <Link href="/pricing">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Link>
          </Button>
        </div>

        <p className="text-sm text-slate-400">Need help? Contact our support team for assistance.</p>
      </motion.div>
    </div>
  )
}
