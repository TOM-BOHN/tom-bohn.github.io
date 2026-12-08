import type { ComponentType, CSSProperties } from 'react'
import type { PartyLightId } from '@/lib/discoSeasonModel'

/**
 * Disco-session extras on the DJ stand (spec section 6b): the Lights tray
 * (party lights and Hide text). Each season has its own party lights
 * (DISCO_SEASONS in lib/discoSeasonModel.ts). Persisted under `disco-party`
 * for Share settings apply (lib/useDiscoParty.ts); ending Disco clears them.
 */

export interface PartyState {
  /** Page text faded out, so only the sky is left. */
  hideText: boolean
  /** Party lights switched on. */
  lights: readonly PartyLightId[]
}

/** One of several flyers of a kind (saucers, space aliens): its place in the flock, and the flock's size. */
export interface FlyerProps {
  index: number
  count: number
}

/** The flock position as CSS variables; the CSS spreads flyers out and parks them from these. */
export const flockStyle = ({ index, count }: FlyerProps) => ({ '--flock-i': index, '--flock-n': count }) as CSSProperties

/** A light's own twinkle clock (the n-th bulb), so a string sparkles instead of chasing. ~1.4–2.4s alternate: livelier than the old slow shimmer, still under WCAG 2.3.1. CSS: --twinkle-s, --twinkle-delay. */
export const twinkleStyle = (n: number) =>
  ({ '--twinkle-s': `${1.4 + ((n * 7) % 5) * 0.25}s`, '--twinkle-delay': `${-((n * 11) % 13) * 0.29}s` }) as CSSProperties

/** The art for each party light (PartyLights' sky effects, the stand's dancers). */
export type LightArt = Partial<Record<PartyLightId, ComponentType>>

export const PARTY_OFF: PartyState = { hideText: false, lights: [] }

/** Turn one party light on or off. */
export const toggleLight = (party: PartyState, id: PartyLightId): PartyState => ({
  ...party,
  lights: party.lights.includes(id) ? party.lights.filter((light) => light !== id) : [...party.lights, id],
})
