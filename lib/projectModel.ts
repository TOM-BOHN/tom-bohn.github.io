import { countKeywords } from '@/lib/collections'
import { formatPeriod } from '@/lib/dates'
import { escapeMarkup, NEW_TAB_LABEL } from '@/lib/format'

// No Node imports: project types, labels, validation and markup shared by
// server pages and client components. Loaders: lib/projects.ts (themes) and
// lib/projectPages.ts (child pages).

/** A project page's `status:` frontmatter; anything else is read as `active`. */
export const PROJECT_STATUSES = ['active', 'shipped', 'archived', 'retired', 'completed'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export const isProjectStatus = (value: unknown): value is ProjectStatus =>
  (PROJECT_STATUSES as readonly unknown[]).includes(value)

/** Display labels for the statuses in use: still going, or done. Others show as written. */
const PROJECT_STATUS_LABEL: Partial<Record<ProjectStatus, string>> = {
  active: 'Active',
  shipped: 'Shipped',
}

export const projectStatusLabel = (status: ProjectStatus) => PROJECT_STATUS_LABEL[status] ?? status

/** Work that is still going (the timeline's compact rows name only these). */
export const isOngoing = (status: ProjectStatus) => status === 'active'

/** A stack item becomes a filter keyword on /projects/ once this many pages share it. */
const STACK_KEYWORD_MIN_PAGES = 2

/**
 * The stack items /projects/ can filter by, with how many pages use each, most
 * used first. Detail pages link a stack chip only when its item is one of these.
 */
export function stackKeywords(pages: readonly { stack: readonly string[] }[]): [string, number][] {
  return [...countKeywords(pages, (page) => page.stack).entries()]
    .filter(([, count]) => count >= STACK_KEYWORD_MIN_PAGES)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

/** A project page's URL. */
export const projectPath = (slug: string) => `/projects/${encodeURIComponent(slug)}/`

/** The slug of an internal project page link (`/projects/<slug>/`); undefined for anything else. */
export const projectSlugFromPath = (href: string) => href.match(/^\/projects\/([^/?#]+)\/?$/)?.[1]

/** The /projects/ index filtered to one stack keyword. */
export const projectTopicPath = (keyword: string) => `/projects/?topic=${encodeURIComponent(keyword)}`

/** A theme's section on the /projects/ index. */
export const projectThemePath = (themeId: string) => `/projects/#${themeId}`

const GITHUB = 'https://github.com/'

/** The GitHub URL of a repository given as "owner/name". */
export const githubRepoUrl = (repo: string) => `${GITHUB}${repo}`

/** "owner/name" from a GitHub repository URL; undefined for any other URL. */
export function repoSlugFromUrl(url: string): string | undefined {
  return url.startsWith(GITHUB) ? url.slice(GITHUB.length).replace(/\/+$/, '') : undefined
}

/** GitHub names are case-insensitive: compare repositories by this key. */
export const repoKey = (repo: string) => repo.toLowerCase()

/**
 * A page's weight on the /projects/ timeline: work projects ("major") anchor the
 * axis; data science and side projects ("minor") sit beside them, smaller.
 */
export type TimelineTier = 'major' | 'minor'

export const isTimelineTier = (value: unknown): value is TimelineTier => value === 'major' || value === 'minor'

export interface ProjectArtifact {
  id: string
  title: string
  description?: string
  type: 'artifact' | 'deliverable' | 'phase' | 'example'
  url?: string
  date?: string
  /** Slug of a child page under /projects/<slug>/ (content/projects/<slug>.md). */
  project?: string
}

export interface ProjectTheme {
  id: string
  title: string
  description: string
  artifacts: ProjectArtifact[]
  /** Default timeline weight for this theme's pages (a page can override it); "minor" when unset. */
  timeline?: TimelineTier
  /** Hides the theme from the site (e.g. scaffolding not yet filled with real work). */
  draft?: boolean
}

/** Short card data for a child project page, grouped under its theme. */
export interface ProjectPageCard {
  slug: string
  title: string
  summary: string
  status: ProjectStatus
  hero?: string
  /** e.g. "Oct 2023 – Present". */
  period?: string
  /** `YYYY-MM` frontmatter dates; the timeline view places a page by `start`. */
  start?: string
  end?: string
  /** Tools and methods (the page's `stack`), used as filter keywords. */
  stack: string[]
  /** Timeline weight: the page's `timeline:` override, else its theme's default. */
  tier: TimelineTier
}

/** The /projects/ card for a page: its tier is the page's override, else its theme's default, else minor. */
export function toProjectCard(page: ProjectPage, themeTier?: TimelineTier): ProjectPageCard {
  return {
    slug: page.slug,
    title: page.title,
    summary: page.summary,
    status: page.status,
    hero: page.hero?.src,
    period: formatPeriod(page.start, page.end),
    start: page.start,
    end: page.end,
    stack: page.stack,
    tier: page.timeline ?? themeTier ?? 'minor',
  }
}

export interface ProjectLink {
  label: string
  url: string
  /** Set when the original is gone; the page then labels the link as offline. */
  offline?: boolean
  /** A durable copy (e.g. a web.archive.org snapshot) shown beside the link. */
  archived?: string
}

/**
 * Hosts a page may embed figures from (app/layout.tsx builds the CSP's
 * img-src from this list). Figures are embedded from the publisher, not copied here:
 * they are the publisher's images, credited and linked to their source.
 */
export const FIGURE_HOSTS = [
  'res.cloudinary.com', // Trailhead
  'engineering.salesforce.com',
  'www.salesforce.com', // Salesforce blog
  'prod-or-s3-cdssf-storage.s3.us-west-2.amazonaws.com', // Salesforce Help
] as const

export function isFigureHost(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url)
    return protocol === 'https:' && (FIGURE_HOSTS as readonly string[]).includes(hostname)
  } catch {
    return false
  }
}

export interface ProjectFigure {
  id: string
  src: string
  alt: string
  caption?: string
  /** Who published it, e.g. "Trailhead". */
  credit: string
  /** The page the figure comes from. */
  source?: string
  /** Archived copy of that page, taken from the matching `links` entry. */
  archived?: string
}

export interface ArchivedAsset {
  src: string
  kind: 'image' | 'screenshot'
  caption?: string
  sourceUrl: string
  capturedAt: string
  sha256: string
  bytes: number
}

/**
 * A page's lead image, resolved once by the loader. `figure`: an embedded
 * publisher figure, credited on the page. `image`: a local image, captioned with
 * its description. `card`: the generated title card (`npm run projects:heroes`),
 * used as the list thumbnail and share image but not shown on the page.
 */
export type ProjectHero = {
  src: string
  /** Its description: the share image's alt, and an `image` hero's caption. */
  alt?: string
} & ({ kind: 'figure'; figure: ProjectFigure } | { kind: 'image' } | { kind: 'card' })

export interface ProjectPage {
  slug: string
  title: string
  summary: string
  theme: string
  /** One line on the result. Set, it features the page on Home. */
  featured?: string
  status: ProjectStatus
  role?: string
  /** Course the project was built for, e.g. "DTSA 5510 Unsupervised Algorithms in Machine Learning". */
  course?: string
  /** GitHub repository ("owner/name") holding the code; shown as a "View the code" button. */
  repo?: string
  start?: string
  end?: string
  /** Frontmatter `timeline: major|minor`, overriding the theme's default weight on the timeline. */
  timeline?: TimelineTier
  stack: string[]
  links: ProjectLink[]
  related: { label: string; href: string }[]
  /** The lead image: list thumbnail, share image, and (unless it's the title card) the page's first figure. */
  hero?: ProjectHero
  figures: ProjectFigure[]
  /** Archived images and screenshots, newest capture first. */
  archive: ArchivedAsset[]
  contentHtml: string
}

const NEW_TAB = `<span class="sr-only">${NEW_TAB_LABEL}</span>`

/**
 * Credited figure markup, shared by the hero and the in-body figures. The
 * "missing" note is shown by CSS when FigureFallback marks the image broken.
 */
export function figureHtml(figure: ProjectFigure, { hero = false }: { hero?: boolean } = {}): string {
  const credit = figure.source
    ? `<a href="${escapeMarkup(figure.source)}" target="_blank" rel="noopener noreferrer">${escapeMarkup(figure.credit)}${NEW_TAB}</a>`
    : escapeMarkup(figure.credit)
  const archived = figure.archived
    ? ` <a href="${escapeMarkup(figure.archived)}" target="_blank" rel="noopener noreferrer">See the archived source${NEW_TAB}</a>.`
    : ''
  const loading = hero ? 'fetchpriority="high"' : 'loading="lazy"'
  return [
    `<figure class="project-figure${hero ? ' project-figure-hero' : ''}" data-figure>`,
    `<img src="${escapeMarkup(figure.src)}" alt="${escapeMarkup(figure.alt)}" ${loading} decoding="async" referrerpolicy="no-referrer">`,
    `<p class="project-figure-missing">This image is no longer available from ${escapeMarkup(figure.credit)}.${archived}</p>`,
    '<figcaption>',
    figure.caption ? `<span>${escapeMarkup(figure.caption)}</span>` : '',
    `<span class="project-figure-credit">Image: ${credit}</span>`,
    '</figcaption>',
    '</figure>',
  ].join('')
}

/** Replace `{{figure:id}}` paragraphs (after sanitizing) with figure markup. */
export function insertFigures(htmlText: string, figures: ProjectFigure[]): string {
  return htmlText.replace(/<p>\{\{figure:([a-z0-9-]+)\}\}<\/p>/g, (_, id: string) => {
    const figure = figures.find((f) => f.id === id)
    return figure ? figureHtml(figure) : ''
  })
}
