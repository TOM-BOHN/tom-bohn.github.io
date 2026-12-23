import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/site'

// Static export: written once at build time to out/robots.txt.
export const dynamic = 'force-static'

/** Everything may be crawled; noindex pages say so in their own metadata, which crawlers must be able to read. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: absoluteUrl('/sitemap.xml') }
}
