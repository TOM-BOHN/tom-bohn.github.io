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

/** The open (or folded) DJ stand's horizontal span, if it's up. */
export const standSpan = (): StandSpan | null => {
  const box = document.querySelector('.dj-stand')?.getBoundingClientRect()
  return box ? { left: box.left, right: box.right } : null
}

/**
 * How far above the viewport bottom the Snow drift's visible top sits (px).
 * 0 when Snow is off or the bank is still fully below the fold.
 */
export const snowLandBottomPx = (): number => {
  const drift = document.querySelector('.party-snow-drift')
  if (!drift) return 0
  const rect = drift.getBoundingClientRect()
  const top = Math.min(Math.max(rect.top, 0), window.innerHeight)
  return Math.max(0, window.innerHeight - top)
}
