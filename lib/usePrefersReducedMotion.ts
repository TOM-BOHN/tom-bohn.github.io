'use client'

import { matchesMedia, useMediaQuery } from './useMediaQuery'

/** The media query for visitors who asked for less motion. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** One-off read of the preference, for event handlers (a hook re-renders on change; this doesn't need to). */
export function prefersReducedMotion() {
  return matchesMedia(REDUCED_MOTION_QUERY)
}

/** `scrollIntoView` / `scrollTo` behavior: instant for reduced motion, smooth otherwise. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}

/**
 * Live `prefers-reduced-motion: reduce` media query, safe for SSR/static export. The server
 * can't know the visitor's preference, so it renders the full-motion version.
 */
export function usePrefersReducedMotion() {
  return useMediaQuery(REDUCED_MOTION_QUERY)
}
