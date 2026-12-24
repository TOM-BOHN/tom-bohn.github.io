import starfield from '@/data/starfield.json'

/**
 * Star-field settings: one table drives the sliders, defaults, validation and
 * read-outs. Client-safe (no React, no DOM). What each setting does to a star
 * is in lib/starSky.ts. Spec: docs/specs/star-controls.md (section 4).
 */

/** Slider read-outs: multipliers ("1.5×") and fractions shown as percent ("40%"). */
const UNIT_FORMAT = {
  times: (value: number) => `${Number(value.toFixed(2))}×`,
  percent: (value: number) => `${Math.round(value * 100)}%`,
} as const

/** One row per slider. Star count's range lives in data/starfield.json, with the sky's other numbers. */
export const STAR_SETTINGS = [
  { id: 'brightness', label: 'Brightness', min: 1, max: 2, step: 0.25, default: 1, unit: 'times' },
  { id: 'speed', label: 'Twinkle speed', min: 1, max: 4, step: 0.5, default: 1, unit: 'times' },
  { id: 'count', label: 'Star count', ...starfield.count, unit: 'times' },
  { id: 'size', label: 'Star size', min: 1, max: 4, step: 0.5, default: 1, unit: 'times' },
  { id: 'color', label: 'Color', min: 0, max: 1, step: 0.2, default: 0, unit: 'percent' },
] as const

type StarSetting = (typeof STAR_SETTINGS)[number]
export type StarSettingId = StarSetting['id']
export type StarSettings = Record<StarSettingId, number>

export const DEFAULT_STARS = Object.fromEntries(STAR_SETTINGS.map((s) => [s.id, s.default])) as StarSettings

/** Every slider at its max (the DJ stand's Max stars). */
export const MAX_STARS = Object.fromEntries(STAR_SETTINGS.map((s) => [s.id, s.max])) as StarSettings

/** Clamp into range and snap to the slider's step (also clears float noise like 1.2000000000000002). */
const toStep = (value: number, { min, max, step }: StarSetting) => {
  const snapped = min + Math.round((Math.min(max, Math.max(min, value)) - min) / step) * step
  return Number(snapped.toFixed(4))
}

/** Validate saved settings: clamps and snaps each value, fills gaps with defaults, drops unknown keys. */
export function normalizeStars(input: unknown): StarSettings | null {
  if (typeof input !== 'object' || input === null) return null
  const saved = input as Record<string, unknown>
  return Object.fromEntries(
    STAR_SETTINGS.map((s) => {
      const value = saved[s.id]
      return [s.id, typeof value === 'number' && Number.isFinite(value) ? toStep(value, s) : s.default]
    })
  ) as StarSettings
}

/** True when every slider is at its max. */
export const isMaxStars = (settings: StarSettings) => STAR_SETTINGS.every((s) => settings[s.id] === s.max)

/** True when every setting sits at its default. */
export const isDefaultStars = (settings: StarSettings) => STAR_SETTINGS.every((s) => settings[s.id] === s.default)

/** How far along its range each slider sits, averaged: 0 with all at min, 1 with all at max. */
export const starIntensity = (settings: StarSettings) =>
  STAR_SETTINGS.reduce((sum, s) => sum + (settings[s.id] - s.min) / (s.max - s.min), 0) / STAR_SETTINGS.length

/** Disco starts once the sliders, together, reach this share of their range. */
export const DISCO_THRESHOLD = 0.8

/** Disco mode: the sliders together at DISCO_THRESHOLD or more (a tiny tolerance absorbs float noise). */
export const isDisco = (settings: StarSettings) => starIntensity(settings) >= DISCO_THRESHOLD - 1e-9

/**
 * One-click looks, each a step further toward max: Default (a light
 * business touch), Medium (clearly noticeable) and High (as much as stays
 * under Disco). Sliders move at their own pace, not in lockstep. High sits
 * just under DISCO_THRESHOLD, and no slider in it is past 83% of its range,
 * so maxing any one of them tips it into Disco (spec section 4a).
 */
export const STAR_PRESETS = [
  { id: 'default', label: 'Default', settings: DEFAULT_STARS },
  { id: 'medium', label: 'Medium', settings: { brightness: 1.25, speed: 2, count: 1.25, size: 2, color: 0.4 } },
  { id: 'high', label: 'High', settings: { brightness: 1.75, speed: 3.5, count: 1.75, size: 3, color: 0.8 } },
] as const satisfies readonly { id: string; label: string; settings: StarSettings }[]

type StarPreset = (typeof STAR_PRESETS)[number]
export type StarPresetId = StarPreset['id']

/** The preset the settings match exactly, or null once a slider has moved off it. */
export const matchingPreset = (settings: StarSettings): StarPreset | null =>
  STAR_PRESETS.find((preset) => STAR_SETTINGS.every((s) => preset.settings[s.id] === settings[s.id])) ?? null

/** Slider read-out for a value, in the setting's unit. */
export const formatStarSetting = (setting: StarSetting, value: number) => UNIT_FORMAT[setting.unit](value)
