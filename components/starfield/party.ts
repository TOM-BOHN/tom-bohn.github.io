/**
 * Disco-session extras on the DJ stand (spec section 6b): the Lights tray
 * (party lights and Hide text). Not saved: they reset whenever Disco ends,
 * so no visitor lands on a page with its text hidden.
 */

/** The party lights panel, one toggle per row (rendered by PartyLights). */
export const PARTY_LIGHTS = [
  { id: 'ship', label: 'Spaceship' },
  { id: 'lasers', label: 'Lasers' },
  { id: 'spots', label: 'Spotlights' },
] as const

export type PartyLightId = (typeof PARTY_LIGHTS)[number]['id']

export interface PartyState {
  /** Page text faded out, so only the sky is left. */
  hideText: boolean
  /** Party lights switched on. */
  lights: readonly PartyLightId[]
}

export const PARTY_OFF: PartyState = { hideText: false, lights: [] }

/** Turn one party light on or off. */
export const toggleLight = (party: PartyState, id: PartyLightId): PartyState => ({
  ...party,
  lights: party.lights.includes(id) ? party.lights.filter((light) => light !== id) : [...party.lights, id],
})
