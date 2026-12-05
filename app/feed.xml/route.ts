import { getBlogPosts } from '@/lib/blog'
import { blogPostPath, fullPostTitle } from '@/lib/blogModel'
import { escapeMarkup } from '@/lib/format'
import { SITE } from '@/lib/site'

// Static export: rendered once at build time into out/feed.xml.
export const dynamic = 'force-static'

/** RSS 2.0 feed of blog post summaries, newest first. */
export function GET() {
  const posts = getBlogPosts()
  const items = posts
    .map((post) => {
      const url = `${SITE.url}${blogPostPath(post.slug)}`
      const categories = post.tags.map((tag) => `      <category>${escapeMarkup(tag)}</category>`).join('\n')
      return `    <item>
      <title>${escapeMarkup(fullPostTitle(post))}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${post.date}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeMarkup(post.excerpt)}</description>
${categories}
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeMarkup(SITE.name)} – Blog</title>
    <link>${SITE.url}/blog/</link>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Long-form writing on data products, data governance, technical writing, and engineering leadership.</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
