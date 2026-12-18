'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { ChevronUpIcon } from '@/components/ui/icons'
import { scrollBehavior } from '@/lib/usePrefersReducedMotion'

const SHOW_AFTER_PX = 400
/** Content the button steps aside for rather than cover (the dress-up tiles on a phone). */
const KEEP_CLEAR = '[data-keep-clear]'

/** Whether the button's spot on screen overlaps anything marked `data-keep-clear`. */
function coversKeepClear(button: HTMLElement) {
  const spot = button.getBoundingClientRect()
  return [...document.querySelectorAll(KEEP_CLEAR)].some((el) => {
    const box = el.getBoundingClientRect()
    return box.left < spot.right && box.right > spot.left && box.top < spot.bottom && box.bottom > spot.top
  })
}

export function BackToTop() {
  const [visible, setVisible] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      const button = buttonRef.current
      setVisible(window.scrollY > SHOW_AFTER_PX && !(button && coversKeepClear(button)))
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: scrollBehavior() })
  }, [])

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      // Hook for Disco: the DJ stand lifts it, Hide text hides it (app/dj-stand.css).
      data-back-to-top
      // Faded out near the top of the page: out of the tab order and hidden
      // from screen readers too. Not `inert`: Disco's Hide text owns that
      // attribute here (components/starfield/StarfieldEffects.tsx).
      tabIndex={visible ? undefined : -1}
      aria-hidden={!visible || undefined}
      // `right` comes from [data-back-to-top] in app/globals.css: hug the
      // content column's right rail (same --content-half math as Disco).
      className={`fixed bottom-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-primary text-accent shadow-lg transition-all duration-300 motion-reduce:transition-none hover:bg-accent hover:text-on-accent hover:border-accent ${focusRingClass} ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <ChevronUpIcon className="h-5 w-5" />
    </button>
  )
}
