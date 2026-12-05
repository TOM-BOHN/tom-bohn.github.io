import fs from 'fs'
import matter from 'gray-matter'
import type { BlogPost } from '@/lib/blogModel'
import { newestFirst } from '@/lib/collections'
import { repoPath, listMarkdownSlugs, resolveContentFile } from '@/lib/content'
import { renderMarkdown } from '@/lib/markdown'

/** Build-time loader for content/blog/<slug>.md. Types and helpers: lib/blogModel.ts. */
const postsDirectory = repoPath('content/blog')

function splitTitle(raw: string, subtitle?: string): { title: string; subtitle?: string } {
  if (subtitle) return { title: raw, subtitle }
  const index = raw.indexOf(': ')
  if (index < 0) return { title: raw }
  return { title: raw.slice(0, index), subtitle: raw.slice(index + 2) }
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : []
}

// Average adult silent-reading speed. Used to estimate a "X min read" label
// from the rendered HTML content (tags stripped before counting words).
const WORDS_PER_MINUTE = 225

function estimateReadingTimeMinutes(htmlContent: string): number {
  const text = htmlContent.replace(/<[^>]*>/g, ' ')
  const wordCount = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE))
}

function parsePostFile(slug: string, fullPath: string): BlogPost {
  const { data, content } = matter(fs.readFileSync(fullPath, 'utf8'))
  const contentHtml = renderMarkdown(content)

  const excerpt =
    data.excerpt || content.split('\n\n')[0].substring(0, 200) + '...'

  const { title, subtitle } = splitTitle(String(data.title || slug), data.subtitle)
  const fullReadingTime = Number(data.readingTime)

  return {
    slug,
    title,
    subtitle,
    dek: data.dek ? String(data.dek) : undefined,
    date: String(data.date || new Date().toISOString().slice(0, 10)),
    excerpt,
    content: contentHtml,
    mediumUrl: data.mediumUrl,
    heroImage: data.heroImage ? String(data.heroImage) : undefined,
    heroAlt: data.heroAlt ? String(data.heroAlt) : undefined,
    tags: stringList(data.tags),
    readingTimeMinutes: estimateReadingTimeMinutes(contentHtml),
    fullReadingTimeMinutes: Number.isFinite(fullReadingTime) && fullReadingTime > 0 ? fullReadingTime : undefined,
    moreSections: stringList(data.moreSections),
  }
}

export function getBlogPosts(): BlogPost[] {
  return listMarkdownSlugs(postsDirectory)
    .flatMap((slug) => getBlogPost(slug) ?? [])
    .sort(newestFirst((post) => post.date))
}

export function getBlogPost(slug: string): BlogPost | null {
  const fullPath = resolveContentFile(postsDirectory, slug)
  return fullPath ? parsePostFile(slug, fullPath) : null
}
