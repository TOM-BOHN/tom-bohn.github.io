/**
 * Data shaping for the Release Notes charts (GrowthChart,
 * InvestmentImpactChart): plot coordinates in each chart's SVG units, with no
 * React, so the views only draw.
 */

import { isHeadline, type Release, type ReleaseTier } from '@/lib/releaseModel'
import { DAY_MS } from '@/lib/dates'

// ---------------------------------------------------------------------------
// Growth: one step line per measure, x by release date.
// ---------------------------------------------------------------------------

/** A growth panel's SVG size and padding (it stretches to its column). */
export const GROWTH_W = 200
export const GROWTH_H = 56
export const GROWTH_PAD = { top: 6, bottom: 4, left: 2, right: 2 }

export interface GrowthPoint {
  x: number
  release: Release
}

/** Releases oldest first, placed by end date across the panel width. */
export function growthPoints(releases: Release[]): GrowthPoint[] {
  const ordered = [...releases].reverse()
  const t0 = Date.parse(ordered[0].to)
  const t1 = Date.parse(ordered[ordered.length - 1].to)
  const span = Math.max(t1 - t0, DAY_MS)
  return ordered.map((release) => ({
    release,
    x: GROWTH_PAD.left + ((Date.parse(release.to) - t0) / span) * (GROWTH_W - GROWTH_PAD.left - GROWTH_PAD.right),
  }))
}

// ---------------------------------------------------------------------------
// Investment × impact: one dot per initiative.
// ---------------------------------------------------------------------------

/** The scatter's SVG size and padding (room for the axis labels). */
export const SCATTER_W = 320
export const SCATTER_H = 220
export const SCATTER_PAD = { top: 12, right: 12, bottom: 26, left: 26 }

/** At most this many dots get a direct label… */
export const MAX_LABELS = 3
/** …at least this far apart vertically, so labels don't overlap. */
const LABEL_GAP = 12

/** Dots are colored by group: headline tiers, improvements, and the rest. */
export type DotGroup = 'major' | 'improvement' | 'minor'

/** Drawing order: minor dots first so the important ones sit on top. */
export const DOT_GROUPS: DotGroup[] = ['minor', 'improvement', 'major']

const groupOf = (tier: ReleaseTier): DotGroup => (isHeadline(tier) ? 'major' : tier === 'improvement' ? 'improvement' : 'minor')

export interface Dot {
  id: string
  title: string
  release: Release
  tier: ReleaseTier
  group: DotGroup
  prs: number
  investment: number
  impact: number
  cx: number
  cy: number
}

const plotX = (share: number) => SCATTER_PAD.left + share * (SCATTER_W - SCATTER_PAD.left - SCATTER_PAD.right)
const plotY = (share: number) => SCATTER_PAD.top + (1 - share) * (SCATTER_H - SCATTER_PAD.top - SCATTER_PAD.bottom)

/** The plot's center lines (the quadrant guides). */
export const MID_X = plotX(0.5)
export const MID_Y = plotY(0.5)

/** Every initiative as a dot, in drawing order. */
export function initiativeDots(releases: Release[]): Dot[] {
  const dots: Dot[] = []
  for (const release of releases)
    for (const it of release.initiatives)
      dots.push({
        id: `${release.id}:${it.id}`,
        title: it.title,
        release,
        tier: it.tier,
        group: groupOf(it.tier),
        prs: it.prs.length,
        investment: it.investment,
        impact: it.impact,
        cx: plotX(it.investment),
        cy: plotY(it.impact),
      })
  return dots.sort((a, b) => DOT_GROUPS.indexOf(a.group) - DOT_GROUPS.indexOf(b.group))
}

/**
 * Ids of the dots that get a direct label: up to MAX_LABELS of the
 * biggest-impact headline initiatives, skipping any that would sit on a label
 * already placed.
 */
export function labeledDots(dots: Dot[]): Set<string> {
  const placed: Dot[] = []
  for (const d of dots.filter((d) => d.group === 'major').sort((a, b) => a.cy - b.cy)) {
    if (placed.length === MAX_LABELS) break
    if (placed.every((p) => Math.abs(p.cy - d.cy) >= LABEL_GAP)) placed.push(d)
  }
  return new Set(placed.map((d) => d.id))
}

/** A relative score in words; the numbers themselves are never shown. */
export const level = (v: number) => (v >= 0.75 ? 'high' : v >= 0.45 ? 'medium' : 'low')
