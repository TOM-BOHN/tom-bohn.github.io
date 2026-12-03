import type { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blog'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { BlogIndex, type BlogCard } from '@/components/blog/BlogIndex'
import { EmptyState } from '@/components/ui/EmptyState'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { FaRss } from 'react-icons/fa'
import { RSS_PATH, pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'Blog',
  path: '/blog/',
  description:
    'Long-form writing by Thomas Bohn on data products, data governance, technical writing, and engineering leadership.',
})

export default async function Blog() {
  const posts = await getBlogPosts()

  // Only ship what the cards need to the client (not the rendered HTML).
  const cards: BlogCard[] = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    subtitle: post.subtitle,
    date: post.date,
    excerpt: post.excerpt,
    mediumUrl: post.mediumUrl,
    heroImage: post.heroImage,
    heroAlt: post.heroAlt,
    tags: post.tags,
    fullReadingTimeMinutes: post.fullReadingTimeMinutes,
    readingTimeMinutes: post.readingTimeMinutes,
  }))

  return (
    <PageShell>
      <PageHeader
        title="BLOG"
        description="Long-form writing on data products, data governance, technical writing, and engineering leadership. Each post here is a short summary of a Medium article, with a link to the full piece. Search or filter by topic below."
        actions={
          <a
            href={RSS_PATH}
            className={secondaryButtonClass}
          >
            <FaRss className="w-3.5 h-3.5" aria-hidden="true" />
            RSS
          </a>
        }
      />

      {cards.length === 0 ? (
        <EmptyState title="No blog posts yet.">Check back soon for new writing.</EmptyState>
      ) : (
        <BlogIndex posts={cards} />
      )}
    </PageShell>
  )
}
