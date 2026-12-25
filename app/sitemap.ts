import type { MetadataRoute } from 'next'
import { getBlogPosts } from '@/lib/blog'
import { blogPostPath } from '@/lib/blogModel'
import { ALL_NAV_ITEMS, GREETING_PATH, isVipHref } from '@/lib/nav'
import { projectPath } from '@/lib/projectModel'
import { getProjectPages } from '@/lib/projectPages'
import { absoluteUrl } from '@/lib/site'

// Static export: written once at build time to out/sitemap.xml.
export const dynamic = 'force-static'

/** Every page search engines should list. The holiday card is noindex and VIP pages are locked, so they stay out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ALL_NAV_ITEMS.map((item) => item.href).filter((href) => href !== GREETING_PATH && !isVipHref(href))
  return [
    ...pages.map((href) => ({ url: absoluteUrl(href) })),
    ...getBlogPosts().map((post) => ({ url: absoluteUrl(blogPostPath(post.slug)), lastModified: post.date })),
    ...getProjectPages().map((page) => ({ url: absoluteUrl(projectPath(page.slug)) })),
  ]
}
