'use client'

import type { ComponentType } from 'react'
import type { DiscoSeasonId } from '@/lib/discoSeasonModel'
import { MirrorBallWithBeams } from './MirrorBall'
import { MoonArt } from './Moon'

/**
 * The art each Disco season brings (its row in DISCO_SEASONS,
 * lib/discoSeasonModel.ts, holds the rest). `Centerpiece` hangs in the sky
 * from DiscoBall's stage. Party lights aren't here: their ids are unique
 * across seasons, so PartyLights and the DJ stand map them directly.
 */
export const SEASON_ART: Record<DiscoSeasonId, { Centerpiece: ComponentType }> = {
  space: { Centerpiece: MirrorBallWithBeams },
  winter: { Centerpiece: MoonArt },
}
