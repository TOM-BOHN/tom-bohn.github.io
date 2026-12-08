'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { FEATURES } from '@/lib/features'
import { STAR_ATTRIBUTE_NAMES, STAR_SETTINGS, isDefaultStars, starAttributes, starCssVars } from '@/lib/starfieldModel'
import { filterLightsForSeason } from '@/lib/discoPartyModel'
import { useDiscoParty } from '@/lib/useDiscoParty'
import { DiscoBall } from './DiscoBall'
import { DjStand } from './DjStand'
import { PartyLights } from './PartyLights'
import { SEASON_ART } from './seasons'
import { useStarControls } from './useStarControls'

/** What Hide text hides and makes inert: the page content column, the footer and Back to top. */
const TEXT_TARGETS = '[data-page-content], body footer, [data-back-to-top]'

/**
 * Applies the visitor's star settings to <html> as CSS variables and data
 * attributes, which app/starfield.css reacts to. The only code that writes
 * these: while star controls are enabled and the settings differ from the
 * defaults. Everything is removed otherwise. Also runs Disco mode (only in
 * the dark theme, so leaving it skips the exits): the mirror ball, the DJ
 * stand and its party state (party lights, Hide text). Party state is
 * persisted for Share settings apply; ending Disco clears it (session reset).
 * The season picks the centerpiece and header decor (SEASON_ART).
 */
export function StarfieldEffects() {
  const { enabled, disco, settings, season } = useStarControls()
  const { party, setParty, clearParty } = useDiscoParty()
  const active = enabled && !isDefaultStars(settings)
  const stand = disco && FEATURES.djStand
  const { Centerpiece, HeaderDecor } = SEASON_ART[season.id]
  const pathname = usePathname()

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

  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    for (const [name, value] of Object.entries(starCssVars(settings))) root.style.setProperty(name, value)
    for (const [name, value] of Object.entries(starAttributes(settings))) {
      if (value === null) root.removeAttribute(name)
      else root.setAttribute(name, value)
    }

    return () => {
      for (const setting of STAR_SETTINGS) root.style.removeProperty(setting.cssVar)
      for (const name of STAR_ATTRIBUTE_NAMES) root.removeAttribute(name)
    }
  }, [active, settings])

  // While the stand is up, the page leaves room for it (app/dj-stand.css).
  useEffect(() => {
    if (!stand) return
    document.documentElement.toggleAttribute('data-disco', true)
    return () => document.documentElement.removeAttribute('data-disco')
  }, [stand])

  // Hide text: fade the page out and take it out of the tab order. Re-run
  // per page, since navigating swaps the content column.
  const textHidden = party.hideText
  useEffect(() => {
    if (!textHidden) return
    const root = document.documentElement
    const hidden = [...document.querySelectorAll<HTMLElement>(TEXT_TARGETS)]
    root.toggleAttribute('data-text-hidden', true)
    for (const el of hidden) el.inert = true
    return () => {
      root.removeAttribute('data-text-hidden')
      for (const el of hidden) el.inert = false
    }
  }, [textHidden, pathname])

  if (!enabled) return null
  return (
    <>
      <DiscoBall show={disco} season={season.id}>
        <Centerpiece />
      </DiscoBall>
      {HeaderDecor && <HeaderDecor key={season.id} show={disco} />}
      {FEATURES.djStand && (
        <>
          <PartyLights on={stand ? party.lights : []} />
          <DjStand show={disco} party={party} onPartyChange={setParty} />
        </>
      )}
    </>
  )
}
