"use client"

import type React from "react"

import { useEffect, useState } from "react"

interface ConfettiProps {
  active: boolean
  config?: {
    angle?: number
    spread?: number
    startVelocity?: number
    elementCount?: number
    dragFriction?: number
    duration?: number
    stagger?: number
    width?: string
    height?: string
    perspective?: string
    colors?: string[]
  }
}

export default function Confetti({ active, config = {} }: ConfettiProps) {
  const [particles, setParticles] = useState<Array<{ id: number; style: React.CSSProperties }>>([])

  useEffect(() => {
    if (!active) {
      setParticles([])
      return
    }

    const {
      angle = 90,
      spread = 45,
      startVelocity = 45,
      elementCount = 50,
      dragFriction = 0.1,
      duration = 3000,
      stagger = 3,
      width = "10px",
      height = "10px",
      perspective = "500px",
      colors = ["#f43f5e", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b"],
    } = config

    const newParticles = Array.from({ length: elementCount }, (_, i) => {
      const randomAngle = angle + (Math.random() - 0.5) * spread
      const randomVelocity = startVelocity * (0.75 + Math.random() * 0.5)
      const radianAngle = (randomAngle * Math.PI) / 180
      const velocityX = Math.cos(radianAngle) * randomVelocity
      const velocityY = Math.sin(radianAngle) * randomVelocity

      return {
        id: i,
        style: {
          position: "absolute" as const,
          left: "50%",
          top: "50%",
          width,
          height,
          backgroundColor: colors[Math.floor(Math.random() * colors.length)],
          borderRadius: "50%",
          pointerEvents: "none" as const,
          zIndex: 1000,
          animation: `confetti-fall ${duration}ms ease-out ${i * stagger}ms forwards`,
          "--velocity-x": `${velocityX}px`,
          "--velocity-y": `${velocityY}px`,
          "--drag": dragFriction,
        } as React.CSSProperties,
      }
    })

    setParticles(newParticles)

    const timer = setTimeout(
      () => {
        setParticles([])
      },
      duration + elementCount * stagger,
    )

    return () => clearTimeout(timer)
  }, [active, config])

  if (!active || particles.length === 0) return null

  return (
    <>
      <style jsx>{`
        @keyframes confetti-fall {
          0% {
            transform: translate(-50%, -50%) rotateZ(0deg);
            opacity: 1;
          }
          100% {
            transform: translate(
                calc(-50% + var(--velocity-x) * (1 - var(--drag))),
                calc(-50% + var(--velocity-y) * (1 - var(--drag)))
              )
              rotateZ(720deg);
            opacity: 0;
          }
        }
      `}</style>
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 1000,
        }}
      >
        {particles.map((particle) => (
          <div key={particle.id} style={particle.style} />
        ))}
      </div>
    </>
  )
}
