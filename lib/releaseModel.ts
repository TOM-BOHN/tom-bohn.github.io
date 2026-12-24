/**
 * Release Notes types and labels, with no Node imports so client components
 * can use them. Data comes from data/releases.json, written by
 * `npm run releases` (scripts/releases/build-releases.js); the build-time
 * loader is lib/releases.ts. Spec: docs/specs/release-notes-timeline.md
 *
 * Tier and area names and labels live in lib/releaseVocab.json, which the
 * generator scripts read too, so the two can't drift.
 */

import vocab from './releaseVocab.json'

export type ReleaseTier = keyof typeof vocab.tierLabel

export type ReleaseArea = keyof typeof vocab.areaLabel

export type ReleaseKind = 'feature' | 'fix' | 'content' | 'design' | 'upkeep' | 'docs'

export interface ReleaseInitiative {
  id: string
  title: string
  tier: ReleaseTier
  kind: ReleaseKind
  areas: ReleaseArea[]
  /** 0–1, relative to the largest initiative. Sizes visuals; never shown as a number. */
  investment: number
  /** 0–1: how much a visitor's experience changed. */
  impact: number
  /** Its pull requests' numbers; their titles load on demand (PR_TITLES_PATH). */
  prs: number[]
}

export interface ReleaseGrowth {
  routes: number
  projects: number
  posts: number
  badges: number
}

/** What each growth count measures, in display order. */
export const RELEASE_GROWTH_LABEL: Record<keyof ReleaseGrowth, string> = {
  routes: 'Pages',
  projects: 'Project pages',
  posts: 'Blog posts',
  badges: 'Badges',
}

export interface Release {
  id: string
  title: string
  summary?: string
  era: string | null
  from: string
  to: string
  tier: ReleaseTier
  investment: number
  impact: number
  growth: ReleaseGrowth
  /** Before/after desktop thumbnails, biggest change first (milestones and majors only). */
  screenshots?: ReleaseScreenshot[]
  initiatives: ReleaseInitiative[]
}

export interface ReleaseScreenshot {
  page: string
  label: string
  /** page: a main page · detail: a sample blog post or project page · mode: Xanga mode or a view toggle. */
  kind: 'page' | 'detail' | 'mode'
  /** 0–1 share of pixels changed, averaged over desktop and phone widths (1 for a new page). */
  change: number
  /** The page type didn't exist before this release. */
  new?: boolean
  /** Null when the page is new. */
  before: string | null
  after: string
}

export interface ReleaseEra {
  id: string
  title: string
  from: string
  to: string
}

export interface ReleasesData {
  generatedAt: string
  totals: { prs: number; releases: number; firstMerge: string; lastMerge: string }
  /** PRs merged per week; `week` is that week's Monday (YYYY-MM-DD). */
  activity: { week: string; prs: number }[]
  eras: ReleaseEra[]
  /** Newest first. */
  releases: Release[]
}

/** Every merged pull request's title by number: a third of the page's data, wanted only by its lists and search. */
export type PrTitles = Record<number, string>

/** The static file holding PrTitles (app/releases/pull-requests.json/route.ts). */
export const PR_TITLES_PATH = '/releases/pull-requests.json'

export const RELEASE_TIER_LABEL: Record<ReleaseTier, string> = vocab.tierLabel

/** Low to high, for "this tier or above" filters. */
const RELEASE_TIER_ORDER = vocab.tierOrder as ReleaseTier[]

export const tierRank = (tier: ReleaseTier) => RELEASE_TIER_ORDER.indexOf(tier)

const RELEASE_AREA_LABEL: Record<ReleaseArea, string> = vocab.areaLabel

export const RELEASE_KIND_LABEL: Record<ReleaseKind, string> = {
  feature: 'Feature',
  fix: 'Fix',
  content: 'Content',
  design: 'Design',
  upkeep: 'Upkeep',
  docs: 'Docs',
}

/** The size `npm run releases:shots` writes Before & after thumbnails at (lib/releaseVocab.json). */
export const THUMB_SIZE = vocab.thumbnail

/** How many PRs these initiatives merged. */
export const prCount = (initiatives: ReleaseInitiative[]) => initiatives.reduce((n, it) => n + it.prs.length, 0)

/** Milestones and majors: the tiers a release is "about", labeled by tier rather than kind. */
export const isHeadline = (tier: ReleaseTier) => vocab.headlineTiers.includes(tier)

/** Areas that work is filtered and tagged by (dependency and docs work go by significance instead). */
const FILTERABLE_AREAS = new Set([...vocab.visitorAreas, 'pipeline'] as ReleaseArea[])

/** The area labels an initiative counts under. */
export const areaLabels = (it: ReleaseInitiative) =>
  it.areas.filter((area) => FILTERABLE_AREAS.has(area)).map((area) => RELEASE_AREA_LABEL[area])
