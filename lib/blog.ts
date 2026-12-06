import fs from 'fs'
import matter from 'gray-matter'
import { readingMinutes, splitTitle, type BlogPost } from '@/lib/blogModel'
import { newestFirst } from '@/lib/collections'
import { repoPath, listMarkdownSlugs, resolveContentFile } from '@/lib/content'
import { renderMarkdown } from '@/lib/markdown'

/** Build-time loader for content/blog/<slug>.md. Types and helpers: lib/blogModel.ts. */
const postsDirectory = repoPath('content/blog')

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : []
}

function estimateReadingTimeMinutes(htmlContent: string): number {
  const text = htmlContent.replace(/<[^>]*>/g, ' ')
  return readingMinutes(text.split(/\s+/).filter(Boolean).length)
}

const EXCERPT_FALLBACK_CHARS = 200

/** The frontmatter excerpt, else the first paragraph (cut, with an ellipsis only when it was cut). */
function excerptOf(data: Record<string, unknown>, content: string): string {
  if (data.excerpt) return String(data.excerpt)
  const first = content.trim().split('\n\n')[0]
  return first.length > EXCERPT_FALLBACK_CHARS ? `${first.slice(0, EXCERPT_FALLBACK_CHARS).trimEnd()}...` : first
}

function parsePostFile(slug: string, fullPath: string): BlogPost {
  const { data, content } = matter(fs.readFileSync(fullPath, 'utf8'))
  const contentHtml = renderMarkdown(content)

  // A post without a date would sort and render differently on every build.
  if (!data.date) throw new Error(`content/blog/${slug}.md: frontmatter needs a date`)

  const raw = String(data.title || slug)
  const { title, subtitle } = data.subtitle ? { title: raw, subtitle: data.subtitle } : splitTitle(raw)
  const fullReadingTime = Number(data.readingTime)

  return {
    slug,
    title,
    subtitle,
    dek: data.dek ? String(data.dek) : undefined,
    date: String(data.date),
    excerpt: excerptOf(data, content),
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
