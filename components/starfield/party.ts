import type { CSSProperties } from 'react'

/**
 * Disco-session extras on the DJ stand (spec section 6b): the Lights tray
 * (party lights and Hide text). Not saved: they reset whenever Disco ends,
 * so no visitor lands on a page with its text hidden.
 */

/** The party lights, in Lights tray order after Max stars and Hide text (rendered by PartyLights). */
export const PARTY_LIGHTS = [
  { id: 'spots', label: 'Spotlights' },
  { id: 'lasers', label: 'Lasers' },
  { id: 'floor', label: 'Dance floor' },
  { id: 'ship', label: 'Spaceship' },
  { id: 'aliens', label: 'Aliens' },
] as const

export type PartyLightId = (typeof PARTY_LIGHTS)[number]['id']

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

export const PARTY_OFF: PartyState = { hideText: false, lights: [] }

/** Turn one party light on or off. */
export const toggleLight = (party: PartyState, id: PartyLightId): PartyState => ({
  ...party,
  lights: party.lights.includes(id) ? party.lights.filter((light) => light !== id) : [...party.lights, id],
})
