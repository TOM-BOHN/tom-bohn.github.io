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

  const title = fullPostTitle(post)
  const url = `/blog/${post.slug}/`
  const images = post.heroImage ? [{ url: post.heroImage, alt: post.heroAlt || post.title }] : undefined

  return {
    title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title,
      description: post.excerpt,
      url,
      publishedTime: post.date,
      tags: post.tags,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title,
      description: post.excerpt,
      ...(images ? { images: images.map((image) => image.url) } : {}),
    },
  }
}

const secondaryButton =
  'inline-flex h-9 items-center gap-2 px-3 whitespace-nowrap bg-btn-secondary text-btn-secondary-text border border-btn-secondary-border rounded-sm hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text hover:border-btn-secondary-hover transition-colors text-sm font-semibold'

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
      <PageHeader
        title="BLOG"
        spacing="compact"
        titleAsLabel
        actions={
          <Link href="/blog/" className={secondaryButton}>
            <span aria-hidden="true">←</span> All posts
          </Link>
        }
      />

      <article className="blog-article mx-auto max-w-3xl fade-in-up fade-in-up-delay-1">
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
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-text-primary text-balance">
            {post.title}
          </h1>
          {post.subtitle && (
            <p className="mt-3 text-lg sm:text-xl text-text-secondary font-medium text-balance">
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
                  className="inline-flex h-9 items-center gap-2 px-3 whitespace-nowrap bg-btn-primary text-btn-primary-text rounded-sm hover:bg-btn-primary-hover transition-colors text-sm font-semibold"
                >
                  <FaMedium className="w-4 h-4" aria-hidden="true" />
                  <span className="sm:hidden">Medium</span>
                  <span className="hidden sm:inline">Read on Medium</span>
                </a>
              )}
            </div>
          </div>
        </header>

        {post.heroImage && (
          <figure className="mb-8 overflow-hidden rounded-xl border border-border bg-bg-secondary">
            {/* Static export: next/image optimization is off, so a plain img is equivalent. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.heroImage}
              alt={post.heroAlt || ''}
              className="mx-auto w-full h-auto max-h-112 object-contain"
              fetchPriority="high"
            />
          </figure>
        )}

        {post.dek && <p className="blog-dek mb-8">{post.dek}</p>}

        <div
          className="blog-content text-text-primary"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {post.mediumUrl && (
          <aside className="mt-10 glass-card rounded-xl p-6" aria-labelledby="continue-reading">
            <h2 id="continue-reading" className="text-lg font-semibold text-text-primary mb-1">
              Keep reading on Medium
            </h2>
            <p className="text-text-secondary text-sm mb-4">
              {post.moreSections.length > 0
                ? `The full article${post.fullReadingTimeMinutes ? ` (${post.fullReadingTimeMinutes} min)` : ''} continues with ${post.moreSections.length} more section${post.moreSections.length === 1 ? '' : 's'}:`
                : 'The full article continues with more detail, examples, and diagrams.'}
            </p>
            {post.moreSections.length > 0 && (
              <ol className="blog-outline mb-5">
                {post.moreSections.map((section) => (
                  <li key={section}>{section}</li>
                ))}
              </ol>
            )}
            <a
              href={post.mediumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-btn-primary text-btn-primary-text rounded-lg hover:bg-btn-primary-hover transition-colors font-semibold"
            >
              <FaMedium className="w-5 h-5" aria-hidden="true" />
              Continue reading on Medium
            </a>
          </aside>
        )}

        {(newer || older) && (
          <nav className="mt-10 grid gap-4 sm:grid-cols-2" aria-label="More posts">
            {older ? (
              <Link href={`/blog/${older.slug}/`} className="post-nav-card group">
                <span className="post-nav-label">← Older</span>
                <span className="post-nav-title">{older.title}</span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {newer && (
              <Link href={`/blog/${newer.slug}/`} className="post-nav-card group sm:text-right">
                <span className="post-nav-label">Newer →</span>
                <span className="post-nav-title">{newer.title}</span>
              </Link>
            )}
          </nav>
        )}
      </article>
    </PageShell>
  )
}
