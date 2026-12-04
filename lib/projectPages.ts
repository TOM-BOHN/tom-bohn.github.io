import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import html from 'remark-html'
import gfm from 'remark-gfm'
import sanitizeHtml from 'sanitize-html'

/**
 * Child project pages ("case studies") under /projects/<slug>/.
 *
 * Source:   content/projects/<slug>.md      (frontmatter + Markdown body)
 * Archive:  public/images/projects/<slug>/   (images + screenshots, committed)
 *           public/images/projects/<slug>/manifest.json
 *
 * The archive is written by `npm run projects:archive` and is append-only:
 * every capture is kept with its source URL, capture date, and checksum, so
 * the page still has its evidence after the original site changes or goes
 * away. See content/projects/README.md.
 */

const projectsDirectory = path.join(process.cwd(), 'content/projects')
const archiveRoot = path.join(process.cwd(), 'public/images/projects')

export type ProjectStatus = 'active' | 'shipped' | 'archived' | 'retired' | 'completed'

export interface ProjectLink {
  label: string
  url: string
  /** Set when the original is gone; the page then labels the link as offline. */
  offline?: boolean
  /** A durable copy (e.g. a web.archive.org snapshot) shown beside the link. */
  archived?: string
}

/**
 * Hosts a page may embed figures from (also allowed in the CSP's img-src in
 * app/layout.tsx). Figures are embedded from the publisher, not copied here:
 * they are the publisher's images, credited and linked to their source.
 */
export const FIGURE_HOSTS = [
  'res.cloudinary.com', // Trailhead
  'engineering.salesforce.com',
  'www.salesforce.com', // Salesforce blog
  'prod-or-s3-cdssf-storage.s3.us-west-2.amazonaws.com', // Salesforce Help
] as const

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

export interface ProjectPage {
  slug: string
  title: string
  summary: string
  theme: string
  status: ProjectStatus
  role?: string
  /** Course the project was built for, e.g. "DTSA 5510 Unsupervised Algorithms in Machine Learning". */
  course?: string
  /** GitHub repository ("owner/name") holding the code; shown as a "View the code" button. */
  repo?: string
  start?: string
  end?: string
  /** Frontmatter `timeline: major|minor`, overriding the theme's default weight on the timeline. */
  timeline?: 'major' | 'minor'
  stack: string[]
  links: ProjectLink[]
  related: { label: string; href: string }[]
  hero?: string
  heroAlt?: string
  /** Set when the hero is an embedded publisher figure (credited on the page). */
  heroFigure?: ProjectFigure
  /**
   * True when `hero` is the generated title card (`npm run projects:heroes`):
   * used as the list thumbnail and share image, but not shown on the page.
   */
  heroIsCard?: boolean
  figures: ProjectFigure[]
  /** Archived images and screenshots, newest capture first. */
  archive: ArchivedAsset[]
  contentHtml: string
}

function listMarkdownFiles(): string[] {
  if (!fs.existsSync(projectsDirectory)) return []
  return fs
    .readdirSync(projectsDirectory)
    .filter((name) => name.endsWith('.md') && name.toLowerCase() !== 'readme.md')
}

function readManifest(slug: string): ArchivedAsset[] {
  const manifestPath = path.join(archiveRoot, slug, 'manifest.json')
  if (!fs.existsSync(manifestPath)) return []
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    const assets: ArchivedAsset[] = Array.isArray(parsed.assets) ? parsed.assets : []
    return [...assets].sort((a, b) => (a.capturedAt < b.capturedAt ? 1 : -1))
  } catch {
    return []
  }
}

function asList<T>(value: unknown, map: (item: Record<string, unknown>) => T | null): T[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => (item && typeof item === 'object' ? map(item as Record<string, unknown>) : null))
    .filter((item): item is T => item !== null)
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function isFigureHost(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url)
    return protocol === 'https:' && (FIGURE_HOSTS as readonly string[]).includes(hostname)
  } catch {
    return false
  }
}

const NEW_TAB = '<span class="sr-only"> (opens in a new tab)</span>'

/**
 * Credited figure markup, shared by the hero and the in-body figures. The
 * "missing" note is shown by CSS when FigureFallback marks the image broken.
 */
export function figureHtml(figure: ProjectFigure, { hero = false }: { hero?: boolean } = {}): string {
  const credit = figure.source
    ? `<a href="${escapeHtml(figure.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(figure.credit)}${NEW_TAB}</a>`
    : escapeHtml(figure.credit)
  const archived = figure.archived
    ? ` <a href="${escapeHtml(figure.archived)}" target="_blank" rel="noopener noreferrer">See the archived source${NEW_TAB}</a>.`
    : ''
  const loading = hero ? 'fetchpriority="high"' : 'loading="lazy"'
  return [
    `<figure class="project-figure${hero ? ' project-figure-hero' : ''}" data-figure>`,
    `<img src="${escapeHtml(figure.src)}" alt="${escapeHtml(figure.alt)}" ${loading} decoding="async" referrerpolicy="no-referrer">`,
    `<p class="project-figure-missing">This image is no longer available from ${escapeHtml(figure.credit)}.${archived}</p>`,
    '<figcaption>',
    figure.caption ? `<span>${escapeHtml(figure.caption)}</span>` : '',
    `<span class="project-figure-credit">Image: ${credit}</span>`,
    '</figcaption>',
    '</figure>',
  ].join('')
}

/** Replace `{{figure:id}}` paragraphs (after sanitizing) with figure markup. */
function insertFigures(htmlText: string, figures: ProjectFigure[]): string {
  return htmlText.replace(/<p>\{\{figure:([a-z0-9-]+)\}\}<\/p>/g, (_, id: string) => {
    const figure = figures.find((f) => f.id === id)
    return figure ? figureHtml(figure) : ''
  })
}

async function renderMarkdown(markdown: string): Promise<string> {
  const processed = await remark().use(gfm).use(html).process(markdown)
  return sanitizeHtml(processed.toString(), {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h2']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      img: sanitizeHtml.simpleTransform('img', { loading: 'lazy' }, true),
    },
  })
}

async function parseProject(fileName: string): Promise<ProjectPage | null> {
  const slug = fileName.replace(/\.md$/, '')
  const { data, content } = matter(fs.readFileSync(path.join(projectsDirectory, fileName), 'utf8'))
  if (data.draft === true) return null

  const archive = readManifest(slug)
  const firstImage = archive.find((asset) => asset.kind === 'image') || archive[0]

  const links: ProjectLink[] = asList(data.links, (l) =>
    l.url
      ? {
          label: String(l.label || l.url),
          url: String(l.url),
          offline: l.offline === true,
          ...(typeof l.archived === 'string' && /^https:\/\//.test(l.archived) ? { archived: l.archived } : {}),
        }
      : null
  )

  const figures: ProjectFigure[] = asList(data.figures, (f) => {
    const src = String(f.src || '')
    if (!f.id || !isFigureHost(src)) return null
    const source = f.source ? String(f.source) : undefined
    return {
      id: String(f.id),
      src,
      alt: String(f.alt || f.caption || ''),
      caption: f.caption ? String(f.caption) : undefined,
      credit: String(f.credit || new URL(src).hostname),
      source,
      archived: links.find((l) => l.url === source)?.archived,
    }
  })
  const heroFigure = data.heroFigure ? figures.find((f) => f.id === String(data.heroFigure)) : undefined
  const hero = heroFigure?.src ?? (data.hero ? String(data.hero) : firstImage?.src)
  const card = `/images/projects/cards/${slug}.png`
  const heroIsCard = !hero && fs.existsSync(path.join(process.cwd(), 'public', card))

  return {
    slug,
    title: String(data.title || slug),
    summary: String(data.summary || ''),
    theme: String(data.theme || ''),
    status: (data.status as ProjectStatus) || 'active',
    role: data.role ? String(data.role) : undefined,
    course: data.course ? String(data.course) : undefined,
    repo: typeof data.repo === 'string' && /^[\w.-]+\/[\w.-]+$/.test(data.repo) ? data.repo : undefined,
    start: data.start ? String(data.start) : undefined,
    end: data.end ? String(data.end) : undefined,
    timeline: data.timeline === 'major' || data.timeline === 'minor' ? data.timeline : undefined,
    stack: Array.isArray(data.stack) ? data.stack.map(String) : [],
    links,
    related: asList(data.related, (r) =>
      r.href ? { label: String(r.label || r.href), href: String(r.href) } : null
    ),
    hero: heroIsCard ? card : hero,
    heroAlt: heroIsCard
      ? `Title card for ${String(data.title || slug)}`
      : heroFigure?.alt ?? (data.heroAlt ? String(data.heroAlt) : firstImage?.caption),
    heroFigure,
    heroIsCard,
    figures,
    archive,
    contentHtml: insertFigures(await renderMarkdown(content), figures),
  }
}

export async function getProjectPages(): Promise<ProjectPage[]> {
  const pages = await Promise.all(listMarkdownFiles().map(parseProject))
  return pages
    .filter((page): page is ProjectPage => page !== null)
    .sort((a, b) => ((a.start || '') < (b.start || '') ? 1 : -1))
}

export async function getProjectPage(slug: string): Promise<ProjectPage | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null
  const fileName = `${slug}.md`
  if (!fs.existsSync(path.join(projectsDirectory, fileName))) return null
  return parseProject(fileName)
}
