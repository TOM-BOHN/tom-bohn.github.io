'use client'

import Link from 'next/link'
import { useEffect, useRef, type ReactNode } from 'react'
import { SmartLink } from '@/components/ui/SmartLink'
import { TerminalStatusCard } from '@/components/ui/TerminalStatusCard'
import {
  focusRingClass,
  inlineLinkClass,
  primaryButtonClass,
  secondaryButtonClass,
  textButtonClass,
} from '@/components/ui/buttonStyles'
import { LAST_ERROR_STORAGE_KEY, safeResetSiteSettings, type SettingsResetScope } from '@/lib/siteSettings'
import { SITE } from '@/lib/site'

export type ErrorRecoveryProps = {
  error: Error & { digest?: string }
  /** Next.js error boundary retry (re-render the segment). */
  reset?: () => void
  /** A page's own way back (V2ME's saved plan), under the shared buttons. */
  children?: ReactNode
}

/** Log once per mount so digests show up in the console for bug reports. */
function useLogError(error: Error & { digest?: string }) {
  useEffect(() => {
    const detail = {
      name: error.name,
      message: error.message,
      digest: error.digest,
      stack: error.stack,
    }
    console.error('[site-error]', detail)
    try {
      sessionStorage.setItem(
        LAST_ERROR_STORAGE_KEY,
        JSON.stringify({ ...detail, at: new Date().toISOString() }),
      )
    } catch {
      /* private mode / quota */
    }
  }, [error])
}

function resetAndReload(scope: SettingsResetScope) {
  safeResetSiteSettings(scope)
  window.location.assign(window.location.pathname || '/')
}

/**
 * Shared recovery UI for app/error.tsx and app/global-error.tsx: explain,
 * Try again, Reset site settings, Go home / Go back. Styled like the 404 page.
 */
export function ErrorRecovery({ error, reset, children }: ErrorRecoveryProps) {
  useLogError(error)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-16 fade-in-up" role="alert">
      <TerminalStatusCard
        command="open ./this-page"
        result="error: render failed"
        title="This page hit a snag"
        titleRef={headingRef}
      >
        <p className="mt-3 font-sans text-lg text-text-secondary">
          Something on this page crashed while rendering. Theme, star, and Disco
          settings live in your browser — if a bad combination stuck, resetting
          them usually clears it.
        </p>
      </TerminalStatusCard>

      <div className="mt-6 flex flex-wrap gap-3">
        {reset ? (
          <button type="button" className={primaryButtonClass} onClick={() => reset()}>
            Try again
          </button>
        ) : null}
        <button type="button" className={secondaryButtonClass} onClick={() => resetAndReload('site')}>
          Reset theme &amp; Disco settings
        </button>
        <Link href="/" className={secondaryButtonClass}>
          Go home
        </Link>
        <button type="button" className={textButtonClass} onClick={() => window.history.back()}>
          Go back
        </button>
      </div>

      {children}

      <details className="mt-8 rounded-xl border border-border bg-surface p-4 text-sm">
        <summary className={`cursor-pointer font-semibold text-text-primary rounded-sm ${focusRingClass}`}>
          Error details
        </summary>
        <p className="mt-3 font-mono text-xs text-text-secondary break-words whitespace-pre-wrap">
          {error.name}: {error.message}
          {error.digest ? `\ndigest: ${error.digest}` : ''}
        </p>
        <p className="mt-2 text-text-secondary">
          Details are also in the browser console as <code className="font-mono text-xs">[site-error]</code>
          {'. '}
          <SmartLink href={SITE.issuesUrl} className={inlineLinkClass}>
            Report an issue
          </SmartLink>
          {' '}if it keeps happening.
        </p>
      </details>
    </div>
  )
}
