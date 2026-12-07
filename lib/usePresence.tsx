'use client'

import { useState, type AnimationEvent, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'

/**
 * Keeps an element mounted while it plays its CSS exit animation. `rendered`
 * is true while `show` is, and stays true after `show` turns false until the
 * animation named `exitAnimation` ends (put `onAnimationEnd` on the animating
 * element; `leaving` is true meanwhile, to start that animation). Under
 * reduced motion, where no animation runs, it unmounts right away.
 */
export function useExitPresence(show: boolean, exitAnimation: string) {
  const reducedMotion = usePrefersReducedMotion()
  const [leaving, setLeaving] = useState(false)
  const [previous, setPrevious] = useState(show)
  if (show !== previous) {
    setPrevious(show)
    setLeaving(!show && !reducedMotion)
  }
  const onAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName === exitAnimation) setLeaving(false)
  }
  return { rendered: show || leaving, leaving, onAnimationEnd }
}

/**
 * Mounts `children` in a wrapper while `show` is true, and keeps them for the
 * named CSS exit animation. Ignores bubbled `animationend` from descendants
 * (party-light child art, crew members, …).
 */
export function ExitPresence({
  show,
  exitAnimation,
  className,
  children,
}: {
  show: boolean
  exitAnimation: string
  className?: string
  children: ReactNode
}) {
  const { rendered, leaving, onAnimationEnd } = useExitPresence(show, exitAnimation)
  if (!rendered) return null
  return (
    <div
      className={className}
      data-leaving={leaving || undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onAnimationEnd(event)
      }}
    >
      {children}
    </div>
  )
}
