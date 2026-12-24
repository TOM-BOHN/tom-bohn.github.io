import fs from 'fs'
import matter from 'gray-matter'
import { newestFirst } from '@/lib/collections'
import { repoPath, listMarkdownSlugs, resolveContentFile } from '@/lib/content'
import { readJsonFile } from '@/lib/json'
import { renderMarkdown } from '@/lib/markdown'
import {
  insertFigures,
  isFigureHost,
  isProjectStatus,
  isTimelineTier,
  type ArchivedAsset,
  type ProjectFigure,
  type ProjectHero,
  type ProjectLink,
  type ProjectPage,
} from '@/lib/projectModel'

/**
 * Build-time loader for the child project pages ("case studies") under
 * /projects/<slug>/. Types, labels and figure markup: lib/projectModel.ts.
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

const projectsDirectory = repoPath('content/projects')

function readManifest(slug: string): ArchivedAsset[] {
  const { assets } = readJsonFile<{ assets?: ArchivedAsset[] }>(repoPath('public/images/projects', slug, 'manifest.json'), {})
  return Array.isArray(assets) ? [...assets].sort(newestFirst((asset) => asset.capturedAt)) : []
}

function asList<T>(value: unknown, map: (item: Record<string, unknown>) => T | null): T[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => (item && typeof item === 'object' ? map(item as Record<string, unknown>) : null))
    .filter((item): item is T => item !== null)
}

/** The lead image: a named publisher figure, else `hero:` or the first archived image, else the title card. */
function resolveHero(
  slug: string,
  title: string,
  data: Record<string, unknown>,
  figures: ProjectFigure[],
  firstImage?: ArchivedAsset,
): ProjectHero | undefined {
  const figure = data.heroFigure ? figures.find((f) => f.id === String(data.heroFigure)) : undefined
  if (figure) return { kind: 'figure', src: figure.src, alt: figure.alt, figure }
  const src = data.hero ? String(data.hero) : firstImage?.src
  if (src) return { kind: 'image', src, alt: data.heroAlt ? String(data.heroAlt) : firstImage?.caption }
  const card = `/images/projects/cards/${slug}.png`
  return fs.existsSync(repoPath('public', card)) ? { kind: 'card', src: card, alt: `Title card for ${title}` } : undefined
}

function parseProject(slug: string, file: string): ProjectPage | null {
  const { data, content } = matter(fs.readFileSync(file, 'utf8'))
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
  const title = String(data.title || slug)
  const hero = resolveHero(slug, title, data, figures, firstImage)

  return {
    slug,
    title,
    summary: String(data.summary || ''),
    theme: String(data.theme || ''),
    featured: data.featured ? String(data.featured) : undefined,
    status: isProjectStatus(data.status) ? data.status : 'active',
    role: data.role ? String(data.role) : undefined,
    course: data.course ? String(data.course) : undefined,
    repo: typeof data.repo === 'string' && /^[\w.-]+\/[\w.-]+$/.test(data.repo) ? data.repo : undefined,
    start: data.start ? String(data.start) : undefined,
    end: data.end ? String(data.end) : undefined,
    timeline: isTimelineTier(data.timeline) ? data.timeline : undefined,
    stack: Array.isArray(data.stack) ? data.stack.map(String) : [],
    links,
    related: asList(data.related, (r) =>
      r.href ? { label: String(r.label || r.href), href: String(r.href) } : null
    ),
    hero,
    figures,
    archive,
    contentHtml: insertFigures(renderMarkdown(content), figures),
  }
}

export function getProjectPages(): ProjectPage[] {
  return listMarkdownSlugs(projectsDirectory)
    .flatMap((slug) => getProjectPage(slug) ?? [])
    .sort(newestFirst((page) => page.start || ''))
}

export function getProjectPage(slug: string): ProjectPage | null {
  const file = resolveContentFile(projectsDirectory, slug)
  return file ? parseProject(slug, file) : null
}
