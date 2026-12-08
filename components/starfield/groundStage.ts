/**
 * Shared ground measurements for Winter sky toys that land along the bottom
 * (Santa's presents, parachuting elves): where the DJ stand covers the floor,
 * and how high the Snow drift currently sits.
 */

/** Where the DJ stand covers the bottom of the screen (px from the left). */
export interface StandSpan {
  left: number
  right: number
}

/**
 * How far down the drift box the ink pack's irregular rim sits (PartyLights
 * `inkGroundSnow` uses ~0.48). Elves land a hair below that so feet sit in
 * the snow, never floating above the visible edge.
 */
const SNOW_SURFACE_FROM_TOP = 0.55

/** The open (or folded) DJ stand's horizontal span, if it's up. */
export const standSpan = (): StandSpan | null => {
  const box = document.querySelector('.dj-stand')?.getBoundingClientRect()
  return box ? { left: box.left, right: box.right } : null
}

/**
 * CSS `bottom` for an actor standing on the Snow drift's visible surface (px
 * from the viewport bottom). 0 when Snow is off or the bank is still fully
 * below the fold. Uses the ink rim inside the drift box — not the box top —
 * so feet meet the snow edge rather than hovering above it.
 */
export const snowLandBottomPx = (): number => {
  const drift = document.querySelector('.party-snow-drift')
  if (!drift) return 0
  const rect = drift.getBoundingClientRect()
  const surfaceY = rect.top + rect.height * SNOW_SURFACE_FROM_TOP
  if (surfaceY >= window.innerHeight) return 0
  return Math.max(0, window.innerHeight - surfaceY)
}
