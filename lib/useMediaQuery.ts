'use client'

import { useSyncExternalStore } from 'react'

/** One-off read of a media query, for event handlers and snapshots (false without `matchMedia`). */
export function matchesMedia(query: string) {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches
}

/**
 * Live media query, safe for SSR/static export: the server renders `false`,
 * and React re-renders right after hydration if the visitor's screen matches.
 */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}
      const mediaQuery = window.matchMedia(query)
      mediaQuery.addEventListener('change', onChange)
      return () => mediaQuery.removeEventListener('change', onChange)
    },
    () => matchesMedia(query),
    () => false,
  )
}
