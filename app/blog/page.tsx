import type { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blog'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { BlogIndex } from '@/components/blog/BlogIndex'
import { toBlogCard } from '@/lib/blogModel'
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

export default function Blog() {
  // Only ship what the cards need to the client (not the rendered HTML).
  const cards = getBlogPosts().map(toBlogCard)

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
