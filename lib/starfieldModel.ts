/**
 * Star-field settings: one table drives the sliders, defaults, validation,
 * read-outs, the CSS variables and the data attributes. Client-safe (no
 * React, no DOM). Spec: docs/specs/star-controls.md (section 4). The CSS side
 * of each variable lives in app/starfield.css; its default there must match
 * `default` here.
 */

/** Slider read-outs: multipliers ("1.5×") and fractions shown as percent ("40%"). */
const UNIT_FORMAT = {
  times: (value: number) => `${Number(value.toFixed(2))}×`,
  percent: (value: number) => `${Math.round(value * 100)}%`,
} as const

/**
 * One row per slider. `attribute` (optional) is a data attribute set on
 * <html> while the setting is off its default, switching on CSS that costs
 * nothing at defaults (rainbow tones, glow).
 */
export const STAR_SETTINGS = [
  { id: 'brightness', label: 'Brightness', cssVar: '--star-brightness', min: 1, max: 2, step: 0.25, default: 1, unit: 'times', attribute: 'data-star-glow' },
  { id: 'speed', label: 'Twinkle speed', cssVar: '--star-speed', min: 1, max: 4, step: 0.5, default: 1, unit: 'times' },
  { id: 'size', label: 'Star size', cssVar: '--star-size', min: 1, max: 4, step: 0.5, default: 1, unit: 'times' },
  { id: 'color', label: 'Color', cssVar: '--star-color', min: 0, max: 1, step: 0.2, default: 0, unit: 'percent', attribute: 'data-star-color' },
] as const

export type StarSetting = (typeof STAR_SETTINGS)[number]
export type StarSettingId = StarSetting['id']
export type StarSettings = Record<StarSettingId, number>

export const DEFAULT_STARS = Object.fromEntries(STAR_SETTINGS.map((s) => [s.id, s.default])) as StarSettings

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

/** True when every setting sits at the given column's value. */
const allAt = (column: 'default' | 'max') => (settings: StarSettings) =>
  STAR_SETTINGS.every((s) => settings[s.id] === s[column])

export const isDefaultStars = allAt('default')

/** Disco mode: every slider at its max. */
export const isDisco = allAt('max')

/** CSS custom properties for <html>, e.g. { '--star-size': '2' }. */
export const starCssVars = (settings: StarSettings): Record<string, string> =>
  Object.fromEntries(STAR_SETTINGS.map((s) => [s.cssVar, String(settings[s.id])]))

/** The settings that switch on a data attribute (see STAR_SETTINGS). */
const ATTRIBUTE_SETTINGS = STAR_SETTINGS.filter(
  (s): s is Extract<StarSetting, { attribute: string }> => 'attribute' in s
)

/** Data attributes for <html>: on while their setting is off its default. */
export const starAttributes = (settings: StarSettings): Record<string, boolean> =>
  Object.fromEntries(ATTRIBUTE_SETTINGS.map((s) => [s.attribute, settings[s.id] !== s.default]))

/** Every data attribute the settings can set, for clean-up. */
export const STAR_ATTRIBUTE_NAMES = ATTRIBUTE_SETTINGS.map((s) => s.attribute)

/** Slider read-out for a value, in the setting's unit. */
export const formatStarSetting = (setting: StarSetting, value: number) => UNIT_FORMAT[setting.unit](value)
