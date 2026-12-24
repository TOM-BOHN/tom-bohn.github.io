'use client'

import '@/app/party.css'
import { useEffect, type Dispatch, type SetStateAction } from 'react'
import { usePathname } from 'next/navigation'
import type { DiscoPartyState } from '@/lib/discoPartyModel'
import type { DiscoSeasonId } from '@/lib/discoSeasonModel'
import { FEATURES } from '@/lib/features'
import { DiscoBall } from './DiscoBall'
import { DjStand } from './DjStand'
import { PartyLights } from './PartyLights'
import { SEASON_ART } from './seasons'

/** What Hide text hides and makes inert: the page content column, the footer and Back to top. */
const TEXT_TARGETS = '[data-page-content], body footer, [data-back-to-top]'

interface DiscoPartyProps {
  /** Disco is on; when it turns off, everything here plays its exit. */
  show: boolean
  season: DiscoSeasonId
  party: DiscoPartyState
  onPartyChange: Dispatch<SetStateAction<DiscoPartyState>>
}

/**
 * Everything Disco mode shows: the mirror ball, header decor, party lights and
 * the DJ stand, plus Hide text. The season picks the centerpiece and header
 * decor (SEASON_ART). Downloaded with its CSS when a party first starts
 * (`discoParty`, ./parts.ts), so import it nowhere else.
 */
export function DiscoParty({ show, season, party, onPartyChange }: DiscoPartyProps) {
  const stand = show && FEATURES.djStand
  const { Centerpiece, HeaderDecor } = SEASON_ART[season]
  const pathname = usePathname()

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

  return (
    <>
      <DiscoBall show={show} season={season}>
        <Centerpiece />
      </DiscoBall>
      {HeaderDecor && <HeaderDecor key={season} show={show} />}
      {FEATURES.djStand && (
        <>
          <PartyLights on={stand ? party.lights : []} />
          <DjStand show={show} party={party} onPartyChange={onPartyChange} />
        </>
      )}
    </>
  )
}
