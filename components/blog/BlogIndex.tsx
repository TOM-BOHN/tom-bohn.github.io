'use client'

import { useMemo, useRef } from 'react'
import Link from 'next/link'
import { FaMedium } from 'react-icons/fa'
import type { BlogPost } from '@/lib/blog'
import { matchesSearch, useKeywordCounts, useListFilter } from '@/lib/useListFilter'
import { ListFilter } from '@/components/ui/ListFilter'
import { EmptyState } from '@/components/ui/EmptyState'
import { ScrollReveal } from '@/components/ScrollReveal'
import { ArrowRightIcon } from '@/components/ui/icons'
import { PostMeta } from './PostMeta'
import { TagChip } from './TagChip'
import { plural } from '@/lib/format'

export type BlogCard = Pick<
  BlogPost,
  | 'slug'
  | 'title'
  | 'subtitle'
  | 'date'
  | 'excerpt'
  | 'mediumUrl'
  | 'heroImage'
  | 'heroAlt'
  | 'tags'
  | 'fullReadingTimeMinutes'
  | 'readingTimeMinutes'
>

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
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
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
        examples={['governance', 'leadership']}
        query={filter.query}
        onQueryChange={filter.setQuery}
        keywords={topics}
        keyword={filter.keyword}
        onKeyword={filter.toggleKeyword}
        active={filter.active}
        onClear={filter.clear}
        status={filter.active ? `${visible.length} of ${postCount(posts.length)} match` : postCount(posts.length)}
      />

      {visible.length === 0 && (
        <EmptyState title="No posts match.">
          <button type="button" onClick={filter.clear} className="text-link hover:text-link-hover font-semibold">
            Clear the filter
          </button>
        </EmptyState>
      )}

      <div className="space-y-6">
        {visible.map((post, index) => (
          <ScrollReveal key={post.slug} delayMs={Math.min(index, 4) * 60}>
            <article className="blog-card glass-card rounded-xl overflow-hidden hover:border-accent transition-all">
              <div className="flex flex-col md:flex-row">
                {post.heroImage && (
                  <Link
                    href={`/blog/${post.slug}/`}
                    className="blog-card-thumb md:order-2 md:w-64 lg:w-72 shrink-0"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.heroImage} alt="" loading="lazy" decoding="async" />
                  </Link>
                )}
                <div className="flex-1 min-w-0 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <Link href={`/blog/${post.slug}/`} className="flex-1 group/title">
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
                      <a
                        href={post.mediumUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 p-2 -m-1 hover:bg-bg-primary rounded-sm transition-colors"
                        title="Read on Medium"
                        aria-label={`Read “${post.title}” on Medium (opens in a new tab)`}
                      >
                        <FaMedium className="w-5 h-5 text-text-secondary hover:text-accent-orange transition-colors" aria-hidden="true" />
                      </a>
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
                      href={`/blog/${post.slug}/`}
                      className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group"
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
