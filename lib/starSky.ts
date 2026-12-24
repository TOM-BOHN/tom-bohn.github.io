import starfield from '@/data/starfield.json'
import type { StarSettings } from '@/lib/starfieldModel'

/**
 * The dark theme's sky: where every star is, what the settings make it look
 * like, and how bright it is at a moment. Pure functions (no React, no DOM);
 * components/starfield/StarField.tsx draws the result. Numbers come from
 * data/starfield.json. Spec: docs/specs/star-controls.md (section 3).
 */

type Hsl = { h: number; s: number; l: number }

/** One star's own values, the same on every visit. */
export type Star = {
  /** Place, as a share of the screen (0–1). */
  x: number
  y: number
  /** Radius in px at the default size. */
  radius: number
  tone: Hsl
  alpha: number
  /** How far the Color slider turns its hue, in degrees. */
  hue: number
  /** Seconds from dimmest to brightest. */
  cycle: number
  /** Seconds into its cycle at time 0. */
  offset: number
}

/** A soft round dot: `alpha` in the middle, fading to nothing at `radius` px. */
export type Dot = { radius: number; alpha: number }
/** What the settings make of one star: its color, its core, and the glow behind it. */
export type StarLook = Hsl & { core: Dot; glow: Dot | null }

/** Where full color lands: vivid, mid-light. */
const RAINBOW = { s: 100, l: 65 }
/** A star fades to this share of its brightest. */
const DIM = 0.2
/** At full brightness the glow reaches this many px past the star, at this share of its alpha. */
const GLOW = { reach: 4, alpha: 0.35 }

/** mulberry32: small, fast, seeded PRNG returning floats in [0, 1). */
function seededRandom(seed: number) {
  let state = seed | 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Pick an item in proportion to its weight. */
function weightedPick<T extends { weight: number }>(items: readonly T[], random: () => number): T {
  let roll = random() * items.reduce((sum, item) => sum + item.weight, 0)
  return items.find((item) => (roll -= item.weight) < 0) ?? items[items.length - 1]
}

const between = ({ min, max }: { min: number; max: number }, random: () => number) => min + random() * (max - min)
const mix = (from: number, to: number, share: number) => from + (to - from) * share

/** Every star the widest screen can show at the highest Star count, in random order: any first N are an even spread. */
export function makeSky(): Star[] {
  const { viewports, count, edgeMarginPct, radii, tones, alpha, twinkleS, seed } = starfield
  const random = seededRandom(seed)
  const place = () => (edgeMarginPct + random() * (100 - 2 * edgeMarginPct)) / 100
  const total = Math.max(...viewports.map((viewport) => viewport.stars)) * count.max
  const stars = Array.from({ length: total }, () => ({
    x: place(),
    y: place(),
    radius: weightedPick(radii, random).px,
    tone: weightedPick(tones, random).color,
    alpha: between(alpha, random),
    hue: random() * 360,
    cycle: between(twinkleS, random),
  }))
  return stars.map((star) => ({ ...star, offset: random() * star.cycle * 2 }))
}

/** How many of them show on a screen `width` px wide. */
export function starsShown(width: number, { count }: StarSettings) {
  const fits = starfield.viewports.find(({ maxWidth }) => !maxWidth || width <= maxWidth)!
  return Math.round(fits.stars * count)
}

/** A star's color and dots at these settings. At the defaults: its own tone, no glow. */
export function starLook(star: Star, { brightness, size, color }: StarSettings): StarLook {
  const extra = brightness - 1
  const radius = star.radius * size
  const alpha = Math.min(1, star.alpha * (1 + 0.6 * extra))
  return {
    h: star.tone.h + star.hue * color,
    s: mix(star.tone.s, RAINBOW.s, color),
    l: mix(star.tone.l, RAINBOW.l, color),
    core: { radius, alpha },
    glow: extra > 0 ? { radius: radius + GLOW.reach * extra, alpha: alpha * GLOW.alpha } : null,
  }
}

/**
 * How lit a star is (0–1) `seconds` into the visit: it swells and fades on
 * its own cycle. `null` seconds is reduced motion: held halfway.
 */
export function starLight(star: Star, { brightness, speed }: StarSettings, seconds: number | null) {
  const lit = 0.9 + 0.1 * (brightness - 1)
  const swell = seconds === null ? 0.5 : (1 - Math.cos((Math.PI * (seconds * speed + star.offset)) / star.cycle)) / 2
  return mix(lit * DIM, lit, swell)
}
