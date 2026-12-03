import { fullPostTitle, getBlogPosts } from '@/lib/blog'
import { SITE } from '@/lib/site'

// Static export: rendered once at build time into out/feed.xml.
export const dynamic = 'force-static'

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char]!)

/** RSS 2.0 feed of blog post summaries, newest first. */
export async function GET() {
  const posts = await getBlogPosts()
  const items = posts
    .map((post) => {
      const url = `${SITE.url}/blog/${post.slug}/`
      const categories = post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join('\n')
      return `    <item>
      <title>${escapeXml(fullPostTitle(post))}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${post.date}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
${categories}
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.name)} – Blog</title>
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
