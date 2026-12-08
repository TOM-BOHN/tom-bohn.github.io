'use client'

import { Component, type ErrorInfo, type ReactNode } from 'react'
import { secondaryButtonClass, textButtonClass } from '@/components/ui/buttonStyles'
import { safeResetSiteSettings } from '@/lib/siteSettings'

type Props = { children: ReactNode }
type State = { error: Error | null }

/**
 * Keeps the page usable when Disco / star toys throw. Clears party-layer
 * settings so a persisted bad state can't immediately re-crash on retry.
 */
export class StarfieldErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[starfield-error]', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
    })
    safeResetSiteSettings('party')
  }

  private retry = () => {
    safeResetSiteSettings('party')
    this.setState({ error: null })
  }

  private reloadClean = () => {
    safeResetSiteSettings('party')
    window.location.reload()
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div
        role="alert"
        // Same content-column right rail as Back to top; sit above it (z-50 vs z-40)
        // and a bit higher so the two don't stack on the same corner.
        className="fixed bottom-20 z-50 max-w-lg rounded-xl border border-border bg-surface p-4 shadow-lg"
        style={{ right: 'max(1rem, calc(50vw - var(--content-half, 36rem) + 1rem))' }}
      >
        <p className="font-semibold text-text-primary">Star / Disco settings hit a snag</p>
        <p className="mt-1 text-sm text-text-secondary">
          Party lights and star settings were reset so the rest of the page can keep working.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={secondaryButtonClass} onClick={this.retry}>
            Try again
          </button>
          <button type="button" className={textButtonClass} onClick={this.reloadClean}>
            Reload
          </button>
        </div>
      </div>
    )
  }
}
