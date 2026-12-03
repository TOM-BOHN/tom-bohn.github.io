import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import html from 'remark-html'
import sanitizeHtml from 'sanitize-html'

const postsDirectory = path.join(process.cwd(), 'content/blog')

// Blog HTML is generated from Markdown (local files plus Medium-synced content).
// remark-html does not sanitize its output, so raw HTML embedded in a Markdown
// file (e.g. <script>, event handlers, <iframe>) would otherwise be rendered
// as-is via dangerouslySetInnerHTML. Sanitize with an allowlist before it ever
// reaches the page.
function sanitizeBlogHtml(unsafeHtml: string): string {
  return sanitizeHtml(unsafeHtml, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
      img: sanitizeHtml.simpleTransform('img', { loading: 'lazy', decoding: 'async' }, true),
    },
  })
}

// Guards against a slug like `../../secret` escaping content/blog when
// resolving a file path, even though slugs currently only ever come from
// build-time generateStaticParams() (derived from real filenames), not from
// live user/request input.
function resolvePostPath(slug: string): string | null {
  const fullPath = path.join(postsDirectory, `${slug}.md`)
  const resolved = path.resolve(fullPath)
  const resolvedDir = path.resolve(postsDirectory)
  if (resolved !== resolvedDir && !resolved.startsWith(resolvedDir + path.sep)) {
    return null
  }
  return resolved
}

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

async function parsePostFile(slug: string, fullPath: string): Promise<BlogPost> {
  const fileContents = fs.readFileSync(fullPath, 'utf8')
  const { data, content } = matter(fileContents)

  const processedContent = await remark().use(html).process(content)
  const contentHtml = sanitizeBlogHtml(processedContent.toString())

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

export async function getBlogPosts(): Promise<BlogPost[]> {
  if (!fs.existsSync(postsDirectory)) {
    return []
  }

  const fileNames = fs.readdirSync(postsDirectory)
  const allPostsData = await Promise.all(
    fileNames
      .filter((name) => name.endsWith('.md'))
      .map(async (fileName) => {
        const slug = fileName.replace(/\.md$/, '')
        const fullPath = path.join(postsDirectory, fileName)
        return parsePostFile(slug, fullPath)
      })
  )

  return allPostsData.sort((a, b) => (a.date < b.date ? 1 : -1))
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const fullPath = resolvePostPath(slug)

  if (!fullPath || !fs.existsSync(fullPath)) {
    return null
  }

  return parsePostFile(slug, fullPath)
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
  return posts
    .filter((other) => other.slug !== post.slug && !exclude.includes(other.slug))
    .map((other) => ({ other, shared: other.tags.filter((tag) => topics.has(tag)).length }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared || (a.other.date < b.other.date ? 1 : -1))
    .slice(0, limit)
    .map(({ other }) => other)
}
