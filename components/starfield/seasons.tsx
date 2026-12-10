'use client'

import type { ComponentType } from 'react'
import type { DiscoSeasonId } from '@/lib/discoSeasonModel'
import { MirrorBall } from './MirrorBall'
import { HolidayLights } from './HolidayLights'
import { MoonArt } from './Moon'
import { StandSnow } from './StandSnow'

interface SeasonArt {
  Centerpiece: ComponentType
  HeaderDecor?: ComponentType<{ show: boolean }>
  StandDecor?: ComponentType
}

/**
 * The art each Disco season brings (its row in DISCO_SEASONS,
 * lib/discoSeasonModel.ts, holds the rest). `Centerpiece` hangs in the sky
 * from DiscoBall's stage; `HeaderDecor` (optional) hangs from the header,
 * shown while Disco is on; `StandDecor` (optional) dresses the DJ stand.
 * Party lights aren't here: their ids are unique
 * across seasons, so PartyLights and the DJ stand map them directly.
 */
export const SEASON_ART: Record<DiscoSeasonId, SeasonArt> = {
  space: { Centerpiece: MirrorBall },
  winter: { Centerpiece: MoonArt, HeaderDecor: HolidayLights, StandDecor: StandSnow },
}
