import type { Metadata } from 'next'
import { fullPostTitle, getBlogPost, getBlogPosts } from '@/lib/blog'
import { formatContentDate } from '@/lib/dates'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { FaMedium } from 'react-icons/fa'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ReadingProgressBar } from '@/components/blog/ReadingProgressBar'
import { ShareButton } from '@/components/blog/ShareButton'
import { TagChip } from '@/components/blog/TagChip'
import { primaryButtonClass, secondaryButtonClass } from '@/components/ui/buttonStyles'
import { NewTabHint } from '@/components/ui/icons'
import { JsonLd } from '@/components/seo/JsonLd'
import { absoluteUrl, pageMetadata, PERSON_JSON_LD } from '@/lib/site'

export const dynamicParams = false

type Params = Promise<{ slug: string }> | { slug: string }

export async function generateStaticParams() {
  const posts = await getBlogPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await Promise.resolve(params)
  const post = await getBlogPost(slug)
  if (!post) return {}

  return pageMetadata({
    title: fullPostTitle(post),
    description: post.excerpt,
    path: `/blog/${post.slug}/`,
    type: 'article',
    publishedTime: post.date,
    tags: post.tags,
    ...(post.heroImage ? { image: { url: post.heroImage, alt: post.heroAlt || post.title } } : {}),
  })
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await Promise.resolve(params)
  const [post, posts] = await Promise.all([getBlogPost(slug), getBlogPosts()])

  if (!post) {
    notFound()
  }

  // Posts are sorted newest first, so "newer" is the previous index.
  const index = posts.findIndex((p) => p.slug === post.slug)
  const newer = index > 0 ? posts[index - 1] : undefined
  const older = index >= 0 && index < posts.length - 1 ? posts[index + 1] : undefined

  return (
    <PageShell>
      <ReadingProgressBar />
      <JsonLd
        data={{
          '@type': 'BlogPosting',
          headline: fullPostTitle(post),
          description: post.excerpt,
          datePublished: post.date,
          url: absoluteUrl(`/blog/${post.slug}/`),
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}/`),
          ...(post.heroImage ? { image: absoluteUrl(post.heroImage) } : {}),
          keywords: post.tags.join(', '),
          author: PERSON_JSON_LD,
          ...(post.mediumUrl ? { sameAs: post.mediumUrl } : {}),
        }}
      />
      <PageHeader
        title="BLOG"
        spacing="compact"
        titleAsLabel
        actions={
          <Link href="/blog/" className={secondaryButtonClass}>
            <span aria-hidden="true">←</span> All posts
          </Link>
        }
      />

      <article className="blog-article fade-in-up fade-in-up-delay-1">
        <header className="mb-8">
          {post.tags.length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-2" aria-label="Topics">
              {post.tags.map((tag) => (
                <li key={tag}>
                  <TagChip tag={tag} href={`/blog/?topic=${encodeURIComponent(tag)}`} />
                </li>
              ))}
            </ul>
          )}
          <h1 className="max-w-4xl text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-text-primary text-balance">
            {post.title}
          </h1>
          {post.subtitle && (
            <p className="mt-3 max-w-4xl text-lg sm:text-xl text-text-secondary font-medium text-balance">
              {post.subtitle}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
            <p className="text-text-secondary text-sm flex flex-wrap items-center gap-x-2 gap-y-1">
              <time dateTime={post.date}>{formatContentDate(post.date)}</time>
              <span aria-hidden="true">&middot;</span>
              <span>{post.readingTimeMinutes} min summary</span>
              {post.fullReadingTimeMinutes && (
                <>
                  <span aria-hidden="true">&middot;</span>
                  <span>{post.fullReadingTimeMinutes} min full article</span>
                </>
              )}
            </p>
            <div className="flex items-center gap-2">
              <ShareButton title={fullPostTitle(post)} />
              {post.mediumUrl && (
                <a
                  href={post.mediumUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryButtonClass}
                >
                  <FaMedium className="w-4 h-4" aria-hidden="true" />
                  <span className="sm:hidden">Medium</span>
                  <span className="hidden sm:inline">Read on Medium</span>
                  <NewTabHint />
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Body in a readable column; outline + post nav in a sticky rail (stacks below on mobile). */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] xl:gap-12">
          <div className="min-w-0">
            {post.heroImage && (
              <figure className="mb-8 overflow-hidden rounded-xl border border-border bg-bg-secondary">
                {/* Static export: next/image optimization is off, so a plain img is equivalent. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.heroImage}
                  alt={post.heroAlt || ''}
                  className="mx-auto w-full h-auto max-h-120 object-contain"
                  fetchPriority="high"
                />
              </figure>
            )}

            {post.dek && <p className="blog-dek mb-8">{post.dek}</p>}

            <div
              className="blog-content text-text-primary"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start" aria-label="Article sidebar">
            {post.mediumUrl && (
              <section className="glass-card rounded-xl p-5" aria-labelledby="continue-reading">
                <h2
                  id="continue-reading"
                  className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-2"
                >
                  Keep reading on Medium
                </h2>
                <p className="text-text-secondary text-sm mb-4">
                  {post.moreSections.length > 0
                    ? `The full article${post.fullReadingTimeMinutes ? ` (${post.fullReadingTimeMinutes} min)` : ''} continues with ${post.moreSections.length} more section${post.moreSections.length === 1 ? '' : 's'}:`
                    : 'The full article continues with more detail, examples, and diagrams.'}
                </p>
                {post.moreSections.length > 0 && (
                  <ol className="blog-outline blog-outline-compact mb-5">
                    {post.moreSections.map((section) => (
                      <li key={section}>{section}</li>
                    ))}
                  </ol>
                )}
                <a
                  href={post.mediumUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 px-4 py-2.5 bg-btn-primary text-btn-primary-text rounded-lg hover:bg-btn-primary-hover transition-colors text-sm font-semibold"
                >
                  <FaMedium className="w-4 h-4" aria-hidden="true" />
                  Continue on Medium
                  <NewTabHint />
                </a>
              </section>
            )}

            {(newer || older) && (
              <nav className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1" aria-label="More posts">
                {newer && (
                  <Link href={`/blog/${newer.slug}/`} className="post-nav-card group">
                    <span className="post-nav-label">Newer →</span>
                    <span className="post-nav-title">{newer.title}</span>
                  </Link>
                )}
                {older && (
                  <Link href={`/blog/${older.slug}/`} className="post-nav-card group">
                    <span className="post-nav-label">← Older</span>
                    <span className="post-nav-title">{older.title}</span>
                  </Link>
                )}
              </nav>
            )}
          </aside>
        </div>
      </article>
    </PageShell>
  )
}
