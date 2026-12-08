'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { FaTimes } from 'react-icons/fa'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { bannerCopy, shareMessages, type BannerTone } from '@/lib/shareMessages'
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

/** Sticky under the header, holiday lights, and any stuck JumpBar. */
const BANNER_STICKY_TOP =
  'top-[calc(var(--site-header-h,69px)+var(--holiday-lights-clearance,0px)+var(--jump-bar-h,0px))]'

/**
 * Dismissible status banner for Share URL apply outcomes. Copy and timing
 * come from `lib/shareMessages.ts`. Sits under the site header (and holiday
 * lights / jump bar) so it stays clear of the DJ stand on small screens.
 */
export function UrlStateBanner() {
  const event = useSyncExternalStore(subscribeUrlStateBanner, getUrlStateBanner, () => null)

  useEffect(() => {
    if (!event) return
    const ms = shareMessages.dismissMs
    if (ms <= 0) return
    const timer = window.setTimeout(() => {
      dismissUrlStateBanner()
    }, ms)
    return () => window.clearTimeout(timer)
  }, [event])

  useEffect(() => {
    if (!event) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // Stop other trays from also handling Escape while the banner is up.
      e.stopPropagation()
      dismissUrlStateBanner()
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [event])

  if (!event) return null

  const copy = bannerCopy(event.kind)

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3 ${BANNER_STICKY_TOP}`}
      data-url-state-banner={event.kind}
      data-placement={shareMessages.placement}
    >
      <div
        role="status"
        className={`pointer-events-auto mt-2 flex max-w-xl items-start gap-3 rounded-lg border px-3 py-2.5 shadow-md backdrop-blur-xs ${TONE_CLASS[copy.tone]}`}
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
