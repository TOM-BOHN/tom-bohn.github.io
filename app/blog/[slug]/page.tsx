import type { Metadata } from 'next'
import { getBlogPost, getBlogPosts } from '@/lib/blog'
import { fullPostTitle, relatedPosts } from '@/lib/blogModel'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { FaMedium } from 'react-icons/fa'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ReadingProgressBar } from '@/components/blog/ReadingProgressBar'
import { PostMeta } from '@/components/blog/PostMeta'
import { ShareButton } from '@/components/ui/ShareButton'
import { TagChip } from '@/components/ui/TagChip'
import { focusRingClass, primaryButtonClass, secondaryButtonClass } from '@/components/ui/buttonStyles'
import { DetailColumns, DetailHeader, HeroFigure, RelatedLinkList } from '@/components/ui/DetailPage'
import { TitledCard } from '@/components/ui/TitledCard'
import { JsonLd } from '@/components/seo/JsonLd'
import { absoluteUrl, pageMetadata, PERSON_JSON_LD } from '@/lib/site'
import { plural } from '@/lib/format'
import { SmartLink } from '@/components/ui/SmartLink'

export const dynamicParams = false

type Params = Promise<{ slug: string }> | { slug: string }

export function generateStaticParams() {
  const posts = getBlogPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await Promise.resolve(params)
  const post = getBlogPost(slug)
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
  const post = getBlogPost(slug)
  const posts = getBlogPosts()

  if (!post) {
    notFound()
  }

  // Posts are sorted newest first, so "newer" is the previous index.
  const index = posts.findIndex((p) => p.slug === post.slug)
  const newer = index > 0 ? posts[index - 1] : undefined
  const older = index >= 0 && index < posts.length - 1 ? posts[index + 1] : undefined
  const related = relatedPosts(post, posts, {
    exclude: [newer?.slug, older?.slug].filter((slug): slug is string => Boolean(slug)),
  })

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
        <DetailHeader
          title={post.title}
          lead={post.subtitle}
          eyebrow={
            post.tags.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Topics">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <TagChip tag={tag} href={`/blog/?topic=${encodeURIComponent(tag)}`} />
                  </li>
                ))}
              </ul>
            )
          }
        >
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
            <PostMeta
              date={post.date}
              readingTimeMinutes={post.readingTimeMinutes}
              fullReadingTimeMinutes={post.fullReadingTimeMinutes}
            />
            <div className="flex items-center gap-2">
              <ShareButton title={fullPostTitle(post)} />
              {post.mediumUrl && (
                <SmartLink href={post.mediumUrl} className={primaryButtonClass}>
                  <FaMedium className="w-4 h-4" aria-hidden="true" />
                  <span className="sm:hidden">Medium</span>
                  <span className="hidden sm:inline">Read on Medium</span>
                </SmartLink>
              )}
            </div>
          </div>
        </DetailHeader>

        {/* Body in a readable column; outline + post nav in a sticky rail (stacks below on mobile). */}
        <DetailColumns
          sidebarLabel="Article sidebar"
          sidebar={
            <>
              {post.mediumUrl && (
                <TitledCard id="continue-reading" title="Keep reading on Medium" as="section">
                  <p className="text-text-secondary text-sm mb-4">
                    {post.moreSections.length > 0
                      ? `The full article${post.fullReadingTimeMinutes ? ` (${post.fullReadingTimeMinutes} min)` : ''} continues with ${plural(post.moreSections.length, 'more section')}:`
                      : 'The full article continues with more detail, examples, and diagrams.'}
                  </p>
                  {post.moreSections.length > 0 && (
                    <ol className="blog-outline blog-outline-compact mb-5">
                      {post.moreSections.map((section) => (
                        <li key={section}>{section}</li>
                      ))}
                    </ol>
                  )}
                  <SmartLink href={post.mediumUrl} className={`${primaryButtonClass} w-full justify-center`}>
                    <FaMedium className="w-4 h-4" aria-hidden="true" />
                    Continue on Medium
                  </SmartLink>
                </TitledCard>
              )}

              {related.length > 0 && (
                <TitledCard id="related-posts" title="On similar topics">
                  <RelatedLinkList
                    links={related.map((other) => ({
                      href: `/blog/${other.slug}/`,
                      label: other.title,
                      meta: other.tags.filter((tag) => post.tags.includes(tag)).join(' · '),
                    }))}
                  />
                </TitledCard>
              )}

              {(newer || older) && (
                <nav className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1" aria-label="More posts">
                  {newer && (
                    <Link href={`/blog/${newer.slug}/`} className={`post-nav-card group ${focusRingClass}`}>
                      <span className="post-nav-label">Newer →</span>
                      <span className="post-nav-title">{newer.title}</span>
                    </Link>
                  )}
                  {older && (
                    <Link href={`/blog/${older.slug}/`} className={`post-nav-card group ${focusRingClass}`}>
                      <span className="post-nav-label">← Older</span>
                      <span className="post-nav-title">{older.title}</span>
                    </Link>
                  )}
                </nav>
              )}
            </>
          }
        >
          {post.heroImage && <HeroFigure src={post.heroImage} alt={post.heroAlt} />}

          {post.dek && <p className="blog-dek mb-8">{post.dek}</p>}

          <div className="blog-content text-text-primary" dangerouslySetInnerHTML={{ __html: post.content }} />
        </DetailColumns>
      </article>
    </PageShell>
  )
}
