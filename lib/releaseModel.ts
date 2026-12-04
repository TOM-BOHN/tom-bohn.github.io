/**
 * Release Notes types and labels, with no Node imports so client components
 * can use them. Data comes from data/releases.json, written by
 * `npm run releases` (scripts/releases/build-releases.js); the build-time
 * loader is lib/releases.ts. Spec: docs/specs/release-notes-timeline.md
 */

export type ReleaseTier = 'milestone' | 'major' | 'improvement' | 'polish' | 'upkeep'

export type ReleaseArea =
  | 'projects'
  | 'blog'
  | 'xanga'
  | 'hub'
  | 'v2me'
  | 'home'
  | 'design'
  | 'pipeline'
  | 'deps'
  | 'docs'

export type ReleaseKind = 'feature' | 'fix' | 'content' | 'design' | 'upkeep' | 'docs'

export interface ReleasePR {
  number: number
  title: string
  mergedAt: string
  url: string
}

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
  prs: ReleasePR[]
}

export interface ReleaseGrowth {
  routes: number
  projects: number
  posts: number
  badges: number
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
  /** The release's last merge commit (on sandbox). */
  commit: string
  /** Measured by `npm run releases:shots`: share of pixels changed since the previous release. */
  visual?: { change: number; pages: { page: string; label: string; change: number }[] }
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

export const RELEASE_TIER_LABEL: Record<ReleaseTier, string> = {
  milestone: 'Milestone',
  major: 'Major feature',
  improvement: 'Improvement',
  polish: 'Polish & fixes',
  upkeep: 'Upkeep',
}

/** Low to high, for "this tier or above" filters. */
export const RELEASE_TIER_ORDER: ReleaseTier[] = ['upkeep', 'polish', 'improvement', 'major', 'milestone']

export const tierRank = (tier: ReleaseTier) => RELEASE_TIER_ORDER.indexOf(tier)

export const RELEASE_AREA_LABEL: Record<ReleaseArea, string> = {
  projects: 'Projects',
  blog: 'Blog',
  xanga: 'Xanga',
  hub: 'Hub & Learning',
  v2me: 'V2ME',
  home: 'Home & About',
  design: 'Design system',
  pipeline: 'Pipeline',
  deps: 'Dependencies',
  docs: 'Docs',
}

export const RELEASE_KIND_LABEL: Record<ReleaseKind, string> = {
  feature: 'Feature',
  fix: 'Fix',
  content: 'Content',
  design: 'Design',
  upkeep: 'Upkeep',
  docs: 'Docs',
}

/** Milestones and majors: the tiers a release is "about", labeled by tier rather than kind. */
export const isHeadline = (tier: ReleaseTier) => tier === 'milestone' || tier === 'major'

/** Areas that work is filtered and tagged by (dependency and docs work go by significance instead). */
const FILTERABLE_AREAS = new Set<ReleaseArea>(['projects', 'blog', 'xanga', 'hub', 'v2me', 'home', 'design', 'pipeline'])

/** The area labels an initiative counts under. */
export const areaLabels = (it: ReleaseInitiative) =>
  it.areas.filter((area) => FILTERABLE_AREAS.has(area)).map((area) => RELEASE_AREA_LABEL[area])
