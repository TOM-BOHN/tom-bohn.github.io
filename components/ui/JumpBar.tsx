'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { focusRingClass, linkColorClass } from './buttonStyles'
import { JUMP_BAR_STICKY_TOP } from './scrollOffsets'
import { usePublishedHeight } from '@/lib/usePublishedHeight'
import { scrollBehavior } from '@/lib/usePrefersReducedMotion'

export type JumpItem = { href: string; label: string }

// py-2 makes each link a ~36px tap target; the bar's own padding is trimmed to match.
const LINK_CLASS = `relative rounded-sm py-2 ${linkColorClass} font-semibold ${focusRingClass}`
/** The underline sits this far below the link's text (inside the link's bottom padding). */
const INDICATOR_GAP_PX = 2
const LINK_PAD_BOTTOM_PX = 8

/**
 * How far below the bar a section's top may sit and still count as "in
 * focus". Anchor jumps land headings ~28px below the bar (scroll-margin),
 * so this must be larger than that for a click to stay underlined.
 */
const FOCUS_SLACK_PX = 48

/**
 * Document-relative top from layout offsets. Unlike getBoundingClientRect,
 * this ignores transforms, so an entrance's slide-in (sections start shifted
 * down while they fade in) doesn't make a section look lower than it is.
 */
function layoutTop(el: HTMLElement) {
  let top = 0
  let node: HTMLElement | null = el
  while (node) {
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return top
}

/**
 * Sticky "On this page" bar (About, Release Notes, the Projects timeline,
 * Learning). Same frosted chrome as the site header (`bg-bg-primary/90` +
 * `backdrop-blur-xs`); overflow scrolls on an inner row so the blur isn't
 * clipped. It sits just under the site header and slides an orange underline
 * to the section in focus. `onNavigate` runs on a click, e.g. to open a
 * collapsed section before the page jumps to it.
 */
export function JumpBar({
  items,
  label = 'On this page',
  onNavigate,
}: {
  items: JumpItem[]
  label?: string
  onNavigate?: (href: string) => void
}) {
  // Height for anchors / sticky columns; left+width for fixed overlays that
  // track this bar (e.g. Winter's frosted clearance bridge under the lights).
  const navRef = usePublishedHeight<HTMLElement>('--jump-bar-h', {
    removeOnUnmount: true,
    leftVar: '--jump-bar-left',
    widthVar: '--jump-bar-width',
  })
  /** Horizontal scroller: overflow stays off the frosted shell so backdrop-blur matches the site header. */
  const scrollerRef = useRef<HTMLDivElement>(null)
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map())
  const [activeHref, setActiveHref] = useState(items[0]?.href ?? '')
  const [indicator, setIndicator] = useState<{ left: number; top: number; width: number } | null>(null)
  /** True once sticky pin engages (Winter lights use this for the frosted clearance bridge). */
  const [stuck, setStuck] = useState(false)
  // After a click, keep the clicked link underlined while the page finishes
  // jumping, so the scroll handler can't briefly pick the previous section.
  const clickLockUntil = useRef(0)

  // Which section is in focus: the last one whose top has scrolled up to the
  // bottom of the bar. At the very end of the page, the last section wins
  // (it may be too short to ever reach the bar). Also whether the bar has
  // hit its sticky top (header + holiday-lights clearance).
  const updateFromScroll = useCallback(() => {
    const nav = navRef.current
    if (!nav) return
    const style = getComputedStyle(document.documentElement)
    const cssPx = (name: string, fallback: number) => {
      const raw = style.getPropertyValue(name).trim()
      // Custom props may be `12px` or still `calc(...)` / `var(...)` — only
      // a plain length parses; otherwise resolve via a probe element.
      if (raw && !raw.includes('(')) {
        const n = parseFloat(raw)
        if (Number.isFinite(n)) return n
      }
      if (!nav || !raw) return fallback
      const probe = document.createElement('div')
      probe.style.cssText = `position:absolute;visibility:hidden;height:var(${name});`
      nav.appendChild(probe)
      const resolved = parseFloat(getComputedStyle(probe).height)
      probe.remove()
      return Number.isFinite(resolved) ? resolved : fallback
    }
    const pin = cssPx('--site-header-h', 69) + cssPx('--holiday-lights-clearance', 0)
    setStuck(nav.getBoundingClientRect().top <= pin + 1)

    if (performance.now() < clickLockUntil.current) return
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    if (atBottom) {
      setActiveHref(items[items.length - 1].href)
      return
    }
    const line = window.scrollY + nav.getBoundingClientRect().bottom + FOCUS_SLACK_PX
    let current = items[0].href
    for (const item of items) {
      const section = document.querySelector<HTMLElement>(item.href)
      if (section && layoutTop(section) <= line) current = item.href
    }
    setActiveHref(current)
  }, [items, navRef])

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(updateFromScroll)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    // Initial position (including when the page loads with a #hash).
    frame = requestAnimationFrame(updateFromScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [updateFromScroll])

  // Move the underline under the active link, and on phones (where the bar
  // scrolls sideways) keep that link in view.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const link = linkRefs.current.get(activeHref)
    if (!scroller || !link) return
    const place = () =>
      setIndicator({
        left: link.offsetLeft,
        top: link.offsetTop + link.offsetHeight - LINK_PAD_BOTTOM_PX + INDICATOR_GAP_PX,
        width: link.offsetWidth,
      })
    place()
    if (scroller.scrollWidth > scroller.clientWidth) {
      const target = link.offsetLeft - (scroller.clientWidth - link.offsetWidth) / 2
      scroller.scrollTo({ left: Math.max(0, target), behavior: scrollBehavior() })
    }
    const observer = new ResizeObserver(place)
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [activeHref])

  return (
    <nav
      ref={navRef}
      aria-label={label}
      data-stuck={stuck || undefined}
      className={`jump-bar sticky ${JUMP_BAR_STICKY_TOP} z-40 -mx-2 mb-10 border-b border-border bg-bg-primary/90 px-2 py-1 text-sm font-mono backdrop-blur-xs`}
    >
      <div
        ref={scrollerRef}
        className="relative flex items-center gap-x-5 overflow-x-auto whitespace-nowrap md:flex-wrap md:overflow-visible md:whitespace-normal"
      >
        <span className="hidden sm:inline text-text-secondary uppercase tracking-wider text-xs">{label}</span>
        {items.map((item) => (
          <a
            key={item.href}
            ref={(el) => {
              if (el) linkRefs.current.set(item.href, el)
              else linkRefs.current.delete(item.href)
            }}
            href={item.href}
            onClick={() => {
              clickLockUntil.current = performance.now() + 700
              setActiveHref(item.href)
              onNavigate?.(item.href)
            }}
            aria-current={activeHref === item.href ? 'location' : undefined}
            className={LINK_CLASS}
          >
            {item.label}
          </a>
        ))}
        {indicator && (
          <span
            aria-hidden="true"
            className="jump-indicator pointer-events-none absolute h-0.5 rounded-full bg-accent-orange transition-all duration-300 ease-out motion-reduce:transition-none"
            style={{ left: indicator.left, top: indicator.top, width: indicator.width }}
          />
        )}
      </div>
    </nav>
  )
}
