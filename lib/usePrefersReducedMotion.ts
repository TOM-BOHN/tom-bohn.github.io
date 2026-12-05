'use client'

import { useSyncExternalStore } from 'react'

/** The media query for visitors who asked for less motion. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

/** One-off read of the preference, for event handlers (a hook re-renders on change; this doesn't need to). */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/** `scrollIntoView` / `scrollTo` behavior: instant for reduced motion, smooth otherwise. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}

// The server can't know the visitor's preference, so it renders the
// full-motion version; React re-renders right after hydration if needed.
function getServerSnapshot() {
  return false
}

/** Live `prefers-reduced-motion: reduce` media query, safe for SSR/static export. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, getServerSnapshot)
}
