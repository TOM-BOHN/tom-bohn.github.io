import type { Metadata } from 'next'
import { getBlogPost, getBlogPosts } from '@/lib/blog'
import { blogPostPath, fullPostTitle, relatedPosts, type BlogPost } from '@/lib/blogModel'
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
import { eyebrowClass } from '@/components/ui/textStyles'
import { JsonLd } from '@/components/seo/JsonLd'
import { absoluteUrl, pageMetadata, PERSON_JSON_LD } from '@/lib/site'
import { plural } from '@/lib/format'
import { SmartLink } from '@/components/ui/SmartLink'

export const dynamicParams = false

/** The article element the reading progress bar measures. */
const ARTICLE_ID = 'post'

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
    path: blogPostPath(post.slug),
    type: 'article',
    publishedTime: post.date,
    tags: post.tags,
    ...(post.heroImage ? { image: { url: post.heroImage, alt: post.heroAlt || post.title } } : {}),
  })
}

/**
 * A newer/older post link in the sidebar's "More posts" nav. `post-nav-card`
 * has no CSS of its own: app/xanga.css styles every class containing "card".
 */
function PostNavCard({ label, post }: { label: string; post: Pick<BlogPost, 'slug' | 'title'> }) {
  return (
    <Link
      href={blogPostPath(post.slug)}
      className={`post-nav-card flex flex-col gap-[0.35rem] rounded-xl border border-border bg-bg-secondary px-5 py-4 hover:border-accent motion-safe:transition motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 ${focusRingClass}`}
    >
      <span className={`${eyebrowClass} text-accent-orange-text`}>{label}</span>
      <span className="font-semibold text-text-primary">{post.title}</span>
    </Link>
  )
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
      <ReadingProgressBar targetId={ARTICLE_ID} />
      <JsonLd
        data={{
          '@type': 'BlogPosting',
          headline: fullPostTitle(post),
          description: post.excerpt,
          datePublished: post.date,
          url: absoluteUrl(blogPostPath(post.slug)),
          mainEntityOfPage: absoluteUrl(blogPostPath(post.slug)),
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

      <article id={ARTICLE_ID} className="fade-in-up fade-in-up-delay-1">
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
                    <ol className="mb-5 grid gap-2 text-sm leading-[1.4] text-text-primary">
                      {post.moreSections.map((section, index) => (
                        <li key={section} className="flex gap-3">
                          <span aria-hidden="true" className="pt-[0.1rem] font-mono text-[0.75rem] text-accent-orange-text">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          {section}
                        </li>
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
                      href: blogPostPath(other.slug),
                      label: other.title,
                      meta: other.tags.filter((tag) => post.tags.includes(tag)).join(' · '),
                    }))}
                  />
                </TitledCard>
              )}

              {(newer || older) && (
                <nav className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1" aria-label="More posts">
                  {newer && <PostNavCard label="Newer →" post={newer} />}
                  {older && <PostNavCard label="← Older" post={older} />}
                </nav>
              )}
            </>
          }
        >
          {post.heroImage && <HeroFigure src={post.heroImage} alt={post.heroAlt} />}

          {post.dek && (
            <p className="mb-8 border-l-3 border-accent-orange pl-4 text-[1.2rem] leading-[1.6] italic text-text-secondary">
              {post.dek}
            </p>
          )}

          <div className="blog-content text-text-primary" dangerouslySetInnerHTML={{ __html: post.content }} />
        </DetailColumns>
      </article>
    </PageShell>
  )
}
