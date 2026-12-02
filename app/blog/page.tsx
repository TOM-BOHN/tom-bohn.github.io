import type { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blog'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { BlogIndex, type BlogCard } from '@/components/blog/BlogIndex'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Long-form writing on data products, data governance, technical writing, and engineering leadership.',
}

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
        description="Long-form writing on data products, data governance, technical writing, and engineering leadership. Posts are synced from Medium; each one here is a summary that links to the full article."
      />

      {cards.length === 0 ? (
        <div className="text-center py-12 glass-card rounded-xl fade-in-up fade-in-up-delay-1">
          <p className="text-text-secondary mb-4">No blog posts yet.</p>
          <p className="text-text-secondary text-sm">Check back soon for new content!</p>
        </div>
      ) : (
        <BlogIndex posts={cards} />
      )}
    </PageShell>
  )
}
