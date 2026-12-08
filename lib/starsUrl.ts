/**
 * Encode / decode star slider packs for the `stars=` Share key.
 * Order matches STAR_SETTINGS. Spec: docs/specs/url-deep-link-state.md.
 */

import {
  MAX_STARS,
  STAR_PRESETS,
  STAR_SETTINGS,
  isDisco,
  matchingPreset,
  normalizeStars,
  type StarPresetId,
  type StarSettings,
} from '@/lib/starfieldModel'

/** Compact `brightness,speed,count,size,color` encoding. */
export function encodeStars(settings: StarSettings): string {
  return STAR_SETTINGS.map((row) => String(settings[row.id])).join(',')
}

/** Parse `stars=`; null when the pack is the wrong length or non-numeric. */
export function decodeStars(raw: string): StarSettings | null {
  const parts = raw.split(',').map((part) => part.trim())
  if (parts.length !== STAR_SETTINGS.length) return null
  const draft: Record<string, number> = {}
  for (let i = 0; i < STAR_SETTINGS.length; i++) {
    const value = Number(parts[i])
    if (!Number.isFinite(value)) return null
    draft[STAR_SETTINGS[i].id] = value
  }
  return normalizeStars(draft)
}

/** Prefer a preset id when the look matches; otherwise a raw `stars=` pack. */
export function starsShareFields(settings: StarSettings): {
  preset?: StarPresetId
  stars?: string
  disco: boolean
} {
  const disco = isDisco(settings)
  const preset = matchingPreset(settings)
  if (preset) {
    if (preset.id === 'default') return { disco }
    return { preset: preset.id, disco }
  }
  return { stars: encodeStars(settings), disco }
}

/** Resolve star settings from a Share state (preset, raw pack, or disco-on → max). */
export function resolveShareStars(state: {
  disco?: boolean
  preset?: StarPresetId
  stars?: string
}): StarSettings | null {
  if (state.stars) {
    const decoded = decodeStars(state.stars)
    if (!decoded) return null
    return decoded
  }
  if (state.preset) {
    const preset = STAR_PRESETS.find((row) => row.id === state.preset)
    return preset ? preset.settings : null
  }
  if (state.disco) return MAX_STARS
  return null
}
