'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { ChevronUpIcon } from '@/components/ui/icons'
import { scrollBehavior } from '@/lib/usePrefersReducedMotion'

const SHOW_AFTER_PX = 400
/** Content the button steps aside for rather than cover (the bio-picture dress-up tiles). */
const KEEP_CLEAR = '[data-keep-clear]'

interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

function overlaps(a: Box, b: Box) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

/**
 * Whether the button's resting spot covers anything marked `data-keep-clear`. The spot comes
 * from its offsets (a fixed element's, against the viewport), which leave out the slide it does
 * while it fades, so showing or hiding it never changes the answer.
 */
function coversKeepClear(button: HTMLElement) {
  const spot = {
    left: button.offsetLeft,
    top: button.offsetTop,
    right: button.offsetLeft + button.offsetWidth,
    bottom: button.offsetTop + button.offsetHeight,
  }
  return [...document.querySelectorAll(KEEP_CLEAR)].some((el) => overlaps(spot, el.getBoundingClientRect()))
}

export function BackToTop() {
  const [visible, setVisible] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Checked once a frame on scroll, resize, and layout changes without a scroll: the page
  // growing (the holiday card opening) and the DJ stand changing height (it publishes
  // --dj-stand-h on <html>, which moves the button up or down).
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const button = buttonRef.current
      // Never steps aside while it has focus: that would leave focus on a hidden button.
      const inTheWay = button && button !== document.activeElement && coversKeepClear(button)
      setVisible(window.scrollY > SHOW_AFTER_PX && !inTheWay)
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const resized = new ResizeObserver(schedule)
    resized.observe(document.body)
    const restyled = new MutationObserver(schedule)
    restyled.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resized.disconnect()
      restyled.disconnect()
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
