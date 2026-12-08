'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { FaTimes } from 'react-icons/fa'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { createBannerDismissTimer } from '@/lib/bannerDismiss'
import { bannerCopy, shareMessages, type BannerTone } from '@/lib/shareMessages'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import {
  dismissUrlStateBanner,
  getUrlStateBanner,
  subscribeUrlStateBanner,
} from '@/lib/urlStateBanner'

const TONE_CLASS: Record<BannerTone, string> = {
  success: 'border-accent/40 bg-bg-primary/95 text-text-primary',
  conflict: 'border-accent-orange/50 bg-bg-primary/95 text-text-primary',
  info: 'border-border bg-bg-primary/95 text-text-primary',
}

/**
 * Dismissible status banner for Share URL apply outcomes. Copy and timing
 * come from `lib/shareMessages.ts` (`dismissMs`, 10s; `bannerGapBelowHeaderPx`
 * for the gap under the live header). Auto-dismiss pauses while hovered or
 * focused; reduced motion skips the opacity transition but keeps the same
 * dismiss budget. Manual dismiss and Escape still work (Escape leaves an
 * open header tray alone).
 */
export function UrlStateBanner() {
  const event = useSyncExternalStore(subscribeUrlStateBanner, getUrlStateBanner, () => null)
  const reducedMotion = usePrefersReducedMotion()
  const timerRef = useRef<ReturnType<typeof createBannerDismissTimer> | null>(null)

  useEffect(() => {
    if (!event) return
    const timer = createBannerDismissTimer({
      dismissMs: shareMessages.dismissMs,
      onDismiss: dismissUrlStateBanner,
    })
    timerRef.current = timer
    timer.start()
    return () => {
      timer.stop()
      timerRef.current = null
    }
  }, [event])

  useEffect(() => {
    if (!event) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // Let an open header tray (Share, theme, stars) handle Escape first.
      if (document.querySelector('[data-header-popover]')) return
      e.stopPropagation()
      dismissUrlStateBanner()
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [event])

  if (!event) return null

  const copy = bannerCopy(event.kind)
  const motionClass = reducedMotion ? '' : 'transition-opacity duration-200'
  // Live header height (--site-header-h) + one editable gap from shareMessages.
  const bannerTop = `calc(var(--site-header-h, 69px) + ${shareMessages.bannerGapBelowHeaderPx}px)`

  const hold = () => timerRef.current?.pause()
  const release = () => timerRef.current?.resume()

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3"
      style={{ top: bannerTop }}
      data-url-state-banner={event.kind}
      data-placement={shareMessages.placement}
      data-banner-gap-px={shareMessages.bannerGapBelowHeaderPx}
    >
      <div
        role="status"
        className={`pointer-events-auto flex max-w-xl items-start gap-3 rounded-lg border px-3 py-2.5 shadow-md backdrop-blur-xs ${motionClass} ${TONE_CLASS[copy.tone]}`}
        onMouseEnter={hold}
        onMouseLeave={release}
        onFocusCapture={hold}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) release()
        }}
      >
        <div className="min-w-0 grow text-sm">
          <p className="font-semibold text-accent">{copy.title}</p>
          <p className="mt-0.5 text-text-secondary">{copy.body}</p>
        </div>
        <button
          type="button"
          onClick={() => dismissUrlStateBanner()}
          className={`inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-sm text-text-secondary hover:bg-bg-secondary hover:text-text-primary ${focusRingClass}`}
          aria-label={shareMessages.dismissLabel}
          title={shareMessages.dismissLabel}
        >
          <FaTimes className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
