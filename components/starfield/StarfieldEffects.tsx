'use client'

import { useEffect, useRef } from 'react'
import { FEATURES } from '@/lib/features'
import { filterLightsForSeason } from '@/lib/discoPartyModel'
import { useOnDemand } from '@/lib/onDemand'
import { useDiscoParty } from '@/lib/useDiscoParty'
import { discoParty } from './parts'
import { useStarControls } from './useStarControls'

/**
 * Runs Disco mode (only in the dark theme, so leaving it skips the exits):
 * keeps the party state (party lights, Hide text) and shows DiscoParty,
 * downloaded when a party first starts. Party state is persisted for Share
 * settings apply; ending Disco clears it (session reset). The stars
 * themselves are drawn by StarField.
 */
export function StarfieldEffects() {
  const { enabled, disco, season } = useStarControls()
  const { party, setParty, clearParty } = useDiscoParty()
  const stand = disco && FEATURES.djStand
  const visuals = useOnDemand(discoParty, disco)

  // Ending Disco clears persisted party extras (session reset). Only clear on
  // a true → false transition so a Share apply that turns Disco on isn't wiped
  // by the mount effect that still saw stand=false. Switching season drops
  // lights that don't belong on the new tray.
  const wasStand = useRef(stand)
  useEffect(() => {
    if (wasStand.current && !stand) clearParty()
    wasStand.current = stand
    if (!stand) return
    setParty((prev) => {
      const { lights } = filterLightsForSeason(prev.lights, season.id)
      if (lights.length === prev.lights.length) return prev
      return { ...prev, lights }
    })
  }, [stand, season.id, clearParty, setParty])

  if (!enabled || !visuals) return null
  return <visuals.DiscoParty show={disco} season={season.id} party={party} onPartyChange={setParty} />
}
