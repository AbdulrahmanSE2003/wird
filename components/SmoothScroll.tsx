"use client"

import { ReactLenis } from "lenis/react"
import { ReactNode } from "react"

interface SmoothScrollProps {
  children: ReactNode
}

export default function SmoothScroll({ children }: SmoothScrollProps) {
  return (
    <ReactLenis
      root
      options={{
        // The lower the lerp value, the heavier and more delayed the scroll feels (0.04 - 0.08 is heavy/cinematic)
        lerp: 0.06,
        allowNestedScroll: true,
        // Scroll duration in seconds (ignored if lerp is set, so pick one; lerp feels more natural)
        smoothWheel: true,
        // Multiplier for mouse wheel sensitivity (lower = heavier feel)
        wheelMultiplier: 0.85,
        // Multiplier for touch devices
        touchMultiplier: 1.5,
      }}
    >
      {children}
    </ReactLenis>
  )
}
