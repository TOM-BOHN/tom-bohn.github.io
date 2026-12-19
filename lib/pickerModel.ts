/**
 * Pure helpers for the dress-up pickers (components/starfield/PhotoTilePicker.tsx): which
 * stop a key moves to, and the phone and tablet dial's geometry (how many tiles show
 * either side of its window, and which stop rests there). Client-safe (no React, no DOM).
 * Plan: docs/plans/dress-up-dial-picker.md.
 */

/** A row's first stop: nothing of that part worn. */
export const noneStop = (noun: string) => ({ id: 'none', label: `No ${noun}`, short: 'None' }) as const

/** Copies of a row drawn end to end on a dial, so it turns as if it had no ends. */
export const DIAL_COPIES = 5
/** The copy the dial is brought back to whenever it comes to rest. */
export const DIAL_HOME_COPY = Math.floor(DIAL_COPIES / 2)

/**
 * How many whole tiles show on each side of the dial's window: as many as fit in
 * `width` (at least one), but never so many that a stop shows twice.
 */
export function dialSide(width: number, step: number, stops: number): number {
  const fit = Math.floor((width / step - 1) / 2)
  return Math.max(1, Math.min(fit, Math.floor((stops - 1) / 2)))
}

/** The tile under the window at a scroll position: its place along the whole strip, its copy and its stop. */
export function dialRest(scrollLeft: number, step: number, side: number, stops: number) {
  const slot = Math.round(scrollLeft / step) + side
  return { copy: Math.floor(slot / stops), stop: ((slot % stops) + stops) % stops }
}

/** Keys that move along a row, and how: a step back or on (wrapping around), or an end. */
const MOVES: Readonly<Record<string, (index: number, count: number) => number>> = {
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  ArrowUp: (i, n) => (i - 1 + n) % n,
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowDown: (i, n) => (i + 1) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
}

/**
 * The stop a key moves to from `index`, stepping over a stop that can't be picked
 * (`skip`) the way it was going; null for any other key.
 */
export function keyedStop(key: string, index: number, count: number, skip = -1): number | null {
  const move = MOVES[key]
  if (!move) return null
  const next = move(index, count)
  if (next !== skip) return next
  const back = key === 'End' || key === 'ArrowLeft' || key === 'ArrowUp'
  return (next + (back ? -1 : 1) + count) % count
}
