'use client'

import { useEffect, useState } from 'react'
import { ChevronDownIcon } from '@/components/ui/icons'
import {
  PULL_SLOP,
  isStandaloneApp,
  pullArmed,
  pullDistance,
  pullProgress,
} from '@/lib/pullToRefresh'

/** Whether a touch starts inside a box that is itself scrolled down (a panel, a list): that pull scrolls it, not the page. */
function inScrolledBox(target: EventTarget | null): boolean {
  for (let el = target instanceof Element ? target : null; el && el !== document.body; el = el.parentElement)
    if (el.scrollTop > 0) return true
  return false
}

/**
 * Pull down from the top of the page to reload it, only when the site runs
 * as a home-screen app (no reload button there; a browser has its own). A
 * badge follows the finger, its arrow turning up once letting go will
 * reload. Sideways swipes (the dress-up rows) don't count. Model:
 * lib/pullToRefresh.ts.
 */
export function PullToRefresh() {
  const [distance, setDistance] = useState(0)
  const [reloading, setReloading] = useState(false)

  useEffect(() => {
    if (!isStandaloneApp()) return
    let start: { x: number; y: number } | null = null
    let pulling = false
    let current = 0

    const reset = () => {
      start = null
      pulling = false
      current = 0
      setDistance(0)
    }
    const onStart = (event: TouchEvent) => {
      const ok = event.touches.length === 1 && window.scrollY <= 0 && !inScrolledBox(event.target)
      start = ok ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null
      pulling = false
    }
    const onMove = (event: TouchEvent) => {
      if (!start) return
      const dx = event.touches[0].clientX - start.x
      const dy = event.touches[0].clientY - start.y
      if (!pulling) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < PULL_SLOP) return
        // The first real move decides: down is a pull; sideways or up is something else.
        if (dy <= Math.abs(dx)) return reset()
        pulling = true
      }
      current = pullDistance(dy)
      setDistance(current)
    }
    const onEnd = () => {
      if (pulling && pullArmed(current)) {
        setReloading(true)
        window.location.reload()
        return
      }
      reset()
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', reset)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', reset)
    }
  }, [])

  const armed = pullArmed(distance)
  const progress = reloading ? 1 : pullProgress(distance)
  const shown = reloading || distance > 0

  return (
    <div
      aria-hidden={!shown || undefined}
      // Under the safe area, sliding down with the finger (from just above the top edge).
      className="pointer-events-none fixed left-1/2 z-55 top-[env(safe-area-inset-top)]"
      style={{
        opacity: progress,
        transform: `translate(-50%, ${(reloading ? 64 : distance) - 44}px)`,
        visibility: shown ? 'visible' : 'hidden',
      }}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-bg-primary text-accent shadow-lg">
        {reloading ? (
          <span className="h-5 w-5 rounded-full border-2 border-current border-t-transparent animate-spin motion-reduce:animate-none" />
        ) : (
          <span
            className="transition-transform duration-150 motion-reduce:transition-none"
            style={{ transform: `rotate(${armed ? 180 : 0}deg)` }}
          >
            <ChevronDownIcon className="h-5 w-5" strokeWidth={2.5} />
          </span>
        )}
      </div>
      <span role="status" className="sr-only">
        {reloading ? 'Refreshing the page' : armed ? 'Release to refresh' : ''}
      </span>
    </div>
  )
}
