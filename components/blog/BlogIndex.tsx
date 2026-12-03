'use client'

import { useMemo, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { FaMedium } from 'react-icons/fa'
import type { BlogPost } from '@/lib/blog'
import { formatContentDate } from '@/lib/dates'
import { ScrollReveal } from '@/components/ScrollReveal'
import { ArrowRightIcon } from '@/components/ui/icons'
import { TagChip } from './TagChip'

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

const ALL = 'All'

const postCount = (count: number) => `${count} post${count === 1 ? '' : 's'}`

// Static export has no server-side query string, so ?topic= (used by the
// topic chips on post pages) is read on the client as an external store.
function subscribeToUrl(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}
const readUrlTopic = () => new URLSearchParams(window.location.search).get('topic')
const readServerTopic = () => null

export function BlogIndex({ posts }: { posts: BlogCard[] }) {
  const topics = useMemo(() => {
    const counts = new Map<string, number>()
    for (const post of posts) {
      for (const tag of post.tags) counts.set(tag, (counts.get(tag) || 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [posts])

  const urlTopic = useSyncExternalStore(subscribeToUrl, readUrlTopic, readServerTopic)
  const [picked, setPicked] = useState<string | null>(null)
  const requested = picked ?? urlTopic
  const topic = requested && topics.some(([t]) => t === requested) ? requested : ALL

  const filterRef = useRef<HTMLDivElement>(null)

  /**
   * Pick a topic; picking the active one again clears the filter. From a chip
   * inside a card, bring the filter bar back into view so the reader sees the
   * list change instead of the posts shifting under them.
   */
  const choose = (requestedTopic: string, fromCard = false) => {
    const next = requestedTopic === topic ? ALL : requestedTopic
    setPicked(next)
    if (fromCard) {
      filterRef.current?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      })
    }
    const url = new URL(window.location.href)
    if (next === ALL) url.searchParams.delete('topic')
    else url.searchParams.set('topic', next)
    window.history.replaceState(null, '', url)
  }

  const visible = topic === ALL ? posts : posts.filter((post) => post.tags.includes(topic))

  return (
    <>
      {topics.length > 1 && (
        <div
          ref={filterRef}
          className="mb-8 flex flex-wrap gap-2 fade-in-up fade-in-up-delay-1"
          role="group"
          aria-label="Filter posts by topic"
        >
          <TagChip tag={ALL} count={posts.length} active={topic === ALL} onClick={() => choose(ALL)} />
          {topics.map(([tag, count]) => (
            <TagChip key={tag} tag={tag} count={count} active={topic === tag} onClick={() => choose(tag)} />
          ))}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {topic === ALL
          ? `Showing all ${postCount(visible.length)}`
          : `Showing ${postCount(visible.length)} about ${topic}`}
      </p>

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

                  <p className="mt-3 text-text-secondary text-sm flex flex-wrap items-center gap-x-2 gap-y-1">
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

                  <p className="mt-3 text-text-secondary leading-relaxed line-clamp-3">{post.excerpt}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    {post.tags.length > 0 ? (
                      <ul className="flex flex-wrap gap-2" aria-label="Topics">
                        {post.tags.map((tag) => (
                          <li key={tag}>
                            <TagChip tag={tag} active={tag === topic} onClick={() => choose(tag, true)} />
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
