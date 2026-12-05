import { newestFirst } from '@/lib/collections'

// No Node imports: blog post types and helpers shared by server pages and client components.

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

/** Headline + subtitle, e.g. for <title> and share text. */
export function fullPostTitle(post: Pick<BlogPost, 'title' | 'subtitle'>): string {
  return post.subtitle ? `${post.title}: ${post.subtitle}` : post.title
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
