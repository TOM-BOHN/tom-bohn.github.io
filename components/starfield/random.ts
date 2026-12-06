/** Randomness for the party effects (client only: each visit looks different). */

/** A `[min, max]` range of numbers. */
export type Range = readonly [min: number, max: number]

/** A random number in `range`. */
export const between = ([min, max]: Range) => min + Math.random() * (max - min)

/** A random item of `items`. */
export const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]

/** `value`, kept within `range`. */
export const clampTo = ([min, max]: Range, value: number) => Math.min(max, Math.max(min, value))
