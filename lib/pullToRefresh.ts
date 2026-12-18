/**
 * Pull to refresh, for the site saved to a phone's home screen: there the page
 * opens as its own app (display-mode standalone), with no address bar and no
 * reload button. Pulling down from the top of the page reloads it. Pure numbers
 * here; the gesture lives in components/PullToRefresh.tsx.
 */

/** How far the badge travels, in px, before letting go reloads the page. */
export const PULL_THRESHOLD = 64

/** The badge stops here however far the finger goes. */
export const PULL_MAX = 96

/** Finger travel per px of badge travel: the badge lags, so a reload takes a real pull. */
const RESISTANCE = 2

/** Finger movement before the gesture counts as a pull (or as a sideways swipe). */
export const PULL_SLOP = 8

/** Where the badge sits for a finger moved `fingerDy` px down (0 for an upward move). */
export const pullDistance = (fingerDy: number): number => Math.min(PULL_MAX, Math.max(0, fingerDy) / RESISTANCE)

/** Whether letting go at this distance reloads the page. */
export const pullArmed = (distance: number): boolean => distance >= PULL_THRESHOLD

/** How far toward a reload, 0 to 1 (the badge fades in and turns with it). */
export const pullProgress = (distance: number): number => Math.min(1, distance / PULL_THRESHOLD)

/** Whether the site runs as an installed home-screen app (no browser reload button). */
export function isStandaloneApp(): boolean {
  if (typeof window === 'undefined') return false
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia?.('(display-mode: standalone)').matches === true
}
