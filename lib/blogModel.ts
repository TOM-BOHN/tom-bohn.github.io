import { newestFirst } from '@/lib/collections'
import vocab from './blogVocab.json'

// No Node imports: blog post types and helpers shared by server pages and client components.
// Reading speed and the title separator live in lib/blogVocab.json, which
// scripts/blog/sync-medium-content.js reads too.

const TITLE_SEPARATOR = vocab.titleSeparator

export interface BlogPost {
  slug: string
  /** Headline (text before the first ": " when no explicit subtitle is set). */
  title: string
  subtitle?: string
  /** Medium's standfirst, shown as the article lead when present. */
  dek?: string
  date: string
  excerpt: string
  content: string
  mediumUrl?: string
  heroImage?: string
  heroAlt?: string
  tags: string[]
  /** Reading time of the summary rendered on this site. */
  readingTimeMinutes: number
  /** Reading time of the full article on Medium, when known. */
  fullReadingTimeMinutes?: number
  /** Section headings of the full article not included in the summary. */
  moreSections: string[]
}

/**
 * "Short name: longer description" → { title: 'Short name', subtitle: 'Longer description' }
 * (the inverse of fullPostTitle). A title with no colon has no subtitle.
 */
/**
 * The on-site path of a post: the one place post URLs are built. Slugs are
 * kebab-case file names, so encoding changes nothing today, but it keeps any
 * other character in a file name from changing what the link points to.
 */
export const blogPostPath = (slug: string) => `/blog/${encodeURIComponent(slug)}/`

export function splitTitle(raw: string): { title: string; subtitle?: string } {
  const at = raw.indexOf(TITLE_SEPARATOR)
  if (at <= 0) return { title: raw }
  const rest = raw.slice(at + TITLE_SEPARATOR.length)
  return { title: raw.slice(0, at), subtitle: rest.charAt(0).toUpperCase() + rest.slice(1) }
}

/** Headline + subtitle, e.g. for <title> and share text. */
export function fullPostTitle(post: Pick<BlogPost, 'title' | 'subtitle'>): string {
  return post.subtitle ? `${post.title}${TITLE_SEPARATOR}${post.subtitle}` : post.title
}

/** Average adult silent-reading speed → a "X min read" estimate (at least 1); scripts/blog/text.js has the same rule. */
export function readingMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / vocab.wordsPerMinute))
}

/** The fields a blog index card needs: no rendered HTML, so the index ships none to the client. */
const BLOG_CARD_FIELDS = [
  'slug',
  'title',
  'subtitle',
  'date',
  'excerpt',
  'mediumUrl',
  'heroImage',
  'heroAlt',
  'tags',
  'fullReadingTimeMinutes',
  'readingTimeMinutes',
] as const satisfies readonly (keyof BlogPost)[]

export type BlogCard = Pick<BlogPost, (typeof BLOG_CARD_FIELDS)[number]>

export function toBlogCard(post: BlogPost): BlogCard {
  return Object.fromEntries(BLOG_CARD_FIELDS.map((field) => [field, post[field]])) as BlogCard
}

/**
 * Up to `limit` other posts that share the most topics with `post` (newest
 * first on ties), skipping any slugs in `exclude` (e.g. the newer/older links
 * already shown beside it).
 */
export function relatedPosts<T extends Pick<BlogPost, 'slug' | 'tags' | 'date'>>(
  post: T,
  posts: T[],
  { limit = 3, exclude = [] }: { limit?: number; exclude?: string[] } = {}
): T[] {
  const topics = new Set(post.tags)
  const byDate = newestFirst<T>((other) => other.date)
  return posts
    .filter((other) => other.slug !== post.slug && !exclude.includes(other.slug))
    .map((other) => ({ other, shared: other.tags.filter((tag) => topics.has(tag)).length }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared || byDate(a.other, b.other))
    .slice(0, limit)
    .map(({ other }) => other)
}
