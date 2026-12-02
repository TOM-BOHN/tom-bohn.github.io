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

export type ProjectStatus = 'active' | 'shipped' | 'archived' | 'retired'

export interface ProjectLink {
  label: string
  url: string
  /** Set when the original is gone; the page then labels the link as offline. */
  offline?: boolean
  /** A durable copy (e.g. a web.archive.org snapshot) shown beside the link. */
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
  start?: string
  end?: string
  stack: string[]
  links: ProjectLink[]
  related: { label: string; href: string }[]
  hero?: string
  heroAlt?: string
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

  return {
    slug,
    title: String(data.title || slug),
    summary: String(data.summary || ''),
    theme: String(data.theme || ''),
    status: (data.status as ProjectStatus) || 'active',
    role: data.role ? String(data.role) : undefined,
    start: data.start ? String(data.start) : undefined,
    end: data.end ? String(data.end) : undefined,
    stack: Array.isArray(data.stack) ? data.stack.map(String) : [],
    links: asList(data.links, (l) =>
      l.url
        ? {
            label: String(l.label || l.url),
            url: String(l.url),
            offline: l.offline === true,
            ...(typeof l.archived === 'string' && /^https:\/\//.test(l.archived) ? { archived: l.archived } : {}),
          }
        : null
    ),
    related: asList(data.related, (r) =>
      r.href ? { label: String(r.label || r.href), href: String(r.href) } : null
    ),
    hero: data.hero ? String(data.hero) : firstImage?.src,
    heroAlt: data.heroAlt ? String(data.heroAlt) : firstImage?.caption,
    archive,
    contentHtml: await renderMarkdown(content),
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
