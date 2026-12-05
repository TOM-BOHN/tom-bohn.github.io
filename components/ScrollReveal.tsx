'use client'

import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  /** Extra delay (ms) applied once the element enters the viewport. */
  delayMs?: number
  /** Position in a list: each of the first few items enters a beat after the one before. */
  staggerIndex?: number
}

/** A list staggers its first STAGGER_MAX items, STAGGER_STEP_MS apart; later items, revealed by scrolling, don't wait. */
const STAGGER_STEP_MS = 80
const STAGGER_MAX = 4

// Fades + slides content into place the first time it scrolls into view,
// rather than animating everything on mount (which meant content far below
// the fold had already "finished" its entrance animation before a visitor
// ever scrolled to it).
export function ScrollReveal({ children, className = '', delayMs = 0, staggerIndex = 0 }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [intersected, setIntersected] = useState(false)
  const prefersReducedMotion = usePrefersReducedMotion()
  const visible = intersected || prefersReducedMotion

  useEffect(() => {
    const node = ref.current
    if (!node || prefersReducedMotion) return

    if (typeof IntersectionObserver === 'undefined') {
      // No observer support: reveal on the next tick rather than never.
      const timer = setTimeout(() => setIntersected(true), 0)
      return () => clearTimeout(timer)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIntersected(true)
          observer.disconnect()
        }
      },
      // Any visible pixel counts. A ratio threshold never fires for a block
      // taller than the screen (Learning's panels run ~3,600px on a phone),
      // which left the whole page blank until the fallback timer.
      { threshold: 0, rootMargin: '0px 0px -60px 0px' }
    )
    observer.observe(node)

    // Safety net: some capture/render paths (print preview, certain
    // screenshot tools, instant/programmatic viewport resizes) never fire a
    // scroll or intersection event. Never let content stay permanently
    // hidden - reveal it unconditionally after a short delay if the user
    // hasn't scrolled to it yet.
    const fallbackTimer = setTimeout(() => setIntersected(true), 2500)

    return () => {
      observer.disconnect()
      clearTimeout(fallbackTimer)
    }
  }, [prefersReducedMotion])

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
      style={{ transitionDelay: visible ? `${delayMs + Math.min(staggerIndex, STAGGER_MAX) * STAGGER_STEP_MS}ms` : '0ms' }}
    >
      {children}
    </div>
  )
}
