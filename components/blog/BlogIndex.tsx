'use client'

import { useMemo, useRef } from 'react'
import Link from 'next/link'
import { FaMedium } from 'react-icons/fa'
import { blogPostPath, type BlogCard } from '@/lib/blogModel'
import { matchesSearch, useKeywordCounts, useListFilter } from '@/lib/useListFilter'
import { ListFilter } from '@/components/ui/ListFilter'
import { NoMatches } from '@/components/ui/NoMatches'
import { ScrollReveal } from '@/components/ScrollReveal'
import { ArrowRightIcon } from '@/components/ui/icons'
import { PostMeta } from './PostMeta'
import { TagChip } from '@/components/ui/TagChip'
import { plural } from '@/lib/format'
import { focusRingClass, textLinkClass } from '@/components/ui/buttonStyles'
import { SmartLink } from '@/components/ui/SmartLink'
import { scrollBehavior } from '@/lib/usePrefersReducedMotion'

const postCount = (count: number) => plural(count, 'post')
const tagsOf = (post: BlogCard) => post.tags

export function BlogIndex({ posts }: { posts: BlogCard[] }) {
  const allTags = useMemo(() => [...new Set(posts.flatMap((post) => post.tags))], [posts])
  // The bar shows topics shared by at least two posts; rarer ones stay on their cards.
  const topics = useKeywordCounts(posts, tagsOf, 2)
  const filter = useListFilter(allTags)
  const filterRef = useRef<HTMLDivElement>(null)

  /** From a chip inside a card, bring the filter bar back into view so the reader sees the list change. */
  const chooseFromCard = (tag: string) => {
    filter.toggleKeyword(tag)
    filterRef.current?.scrollIntoView({
      behavior: scrollBehavior(),
      block: 'start',
    })
  }

  const visible = posts.filter(
    (post) =>
      (!filter.keyword || post.tags.includes(filter.keyword)) &&
      matchesSearch(`${post.title} ${post.subtitle ?? ''} ${post.excerpt} ${post.tags.join(' ')}`, filter.search),
  )

  return (
    <>
      <ListFilter
        ref={filterRef}
        noun="posts"
        filter={filter}
        examples={['governance', 'leadership']}
        keywords={topics}
        status={filter.active ? `${visible.length} of ${postCount(posts.length)} match` : postCount(posts.length)}
      />

      {visible.length === 0 && (
        <NoMatches noun="posts" onClear={filter.clear} />
      )}

      <div className="space-y-6">
        {visible.map((post, index) => (
          <ScrollReveal key={post.slug} staggerIndex={index}>
            <article className="group/card glass-card rounded-xl overflow-hidden hover:border-accent transition-all">
              <div className="flex flex-col md:flex-row">
                {post.heroImage && (
                  // blog-card-thumb is only a hook: app/xanga.css frames every class containing "card".
                  <Link
                    href={blogPostPath(post.slug)}
                    className="blog-card-thumb block aspect-2/1 shrink-0 overflow-hidden border-b border-border bg-bg-secondary md:order-2 md:aspect-auto md:w-64 md:border-b-0 md:border-l lg:w-72"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.heroImage}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-400 motion-safe:group-hover/card:scale-[1.04]"
                    />
                  </Link>
                )}
                <div className="flex-1 min-w-0 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <Link href={blogPostPath(post.slug)} className={`flex-1 group/title rounded-sm ${focusRingClass}`}>
                      <h2 className="text-xl sm:text-2xl font-semibold leading-snug text-text-primary group-hover/title:text-accent transition-colors text-balance">
                        {post.title}
                      </h2>
                      {post.subtitle && (
                        <p className="mt-1 text-base sm:text-lg text-text-secondary font-medium text-balance">
                          {post.subtitle}
                        </p>
                      )}
                    </Link>
                    {post.mediumUrl && (
                      <SmartLink
                        href={post.mediumUrl}
                        className={`shrink-0 p-2 -m-1 hover:bg-bg-primary rounded-sm transition-colors ${focusRingClass}`}
                        title="Read on Medium"
                        aria-label={`Read “${post.title}” on Medium`}
                      >
                        <FaMedium className="w-5 h-5 text-text-secondary hover:text-accent-orange transition-colors" aria-hidden="true" />
                      </SmartLink>
                    )}
                  </div>

                  <PostMeta
                    className="mt-3"
                    date={post.date}
                    readingTimeMinutes={post.readingTimeMinutes}
                    fullReadingTimeMinutes={post.fullReadingTimeMinutes}
                  />

                  <p className="mt-3 text-text-secondary leading-relaxed line-clamp-3">{post.excerpt}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    {post.tags.length > 0 ? (
                      <ul className="flex flex-wrap gap-2" aria-label="Topics">
                        {post.tags.map((tag) => (
                          <li key={tag}>
                            <TagChip tag={tag} active={tag === filter.keyword} onClick={() => chooseFromCard(tag)} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span />
                    )}
                    <Link
                      href={blogPostPath(post.slug)}
                      className={textLinkClass}
                    >
                      Read summary
                      <span className="sr-only">: {post.title}</span>
                      <ArrowRightIcon />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </>
  )
}
