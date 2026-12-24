/**
 * Site-wide identity and contact details. One place to change an email or
 * profile URL instead of hunting through pages, the footer, and metadata.
 */
export const SITE = {
  name: 'Thomas Bohn',
  url: 'https://thomaslbohn.com',
  domain: 'thomaslbohn.com',
  /** Headshot used by the Home and About heroes and the Xanga profile applet. */
  photo: '/images/profile.jpg',
  description:
    'Thomas Bohn is a product manager and software designer building AI and data products at Salesforce. Writing, credentials, tools, and how this site is built.',
  email: 'hello@thomaslbohn.com',
  linkedinUrl: 'https://www.linkedin.com/in/thomaslbohn/',
  githubUrl: 'https://github.com/TOM-BOHN',
  mediumUrl: 'https://medium.com/@ThomasLBohn',
  repoUrl: 'https://github.com/TOM-BOHN/tom-bohn.github.io',
  /** Where visitors report a broken link or bug on this site. */
  issuesUrl: 'https://github.com/TOM-BOHN/tom-bohn.github.io/issues/new',
} as const

export function mailto(subject?: string): string {
  return subject ? `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}` : `mailto:${SITE.email}`
}

/** Pre-filled request to join the VIP + Beta list (Home and About CTAs). */
export const VIP_MAILTO = mailto('Join the VIP + Beta list')

export const RSS_PATH = '/feed.xml'

export const OG_IMAGE = {
  url: '/images/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Thomas Bohn - Product Manager & Software Designer',
}

type MetadataImage = { url: string; width?: number; height?: number; alt?: string }

/**
 * Per-page metadata with its own canonical URL. Next.js replaces `alternates`
 * wholesale per page, so the RSS link is repeated here; without a per-page
 * canonical every page would inherit the home page's.
 *
 * Detail pages pass `image` (their own hero) and `type: 'article'`; without
 * an image the shared OG card is used.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
  tags,
}: {
  title?: string
  description: string
  path: string
  image?: MetadataImage
  type?: 'website' | 'article'
  publishedTime?: string
  tags?: string[]
}) {
  const fullTitle = title ? `${SITE.name} - ${title}` : SITE.name
  const images = [image ?? OG_IMAGE]
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: path,
      types: { 'application/rss+xml': [{ url: RSS_PATH, title: `${SITE.name} – Blog` }] },
    },
    // openGraph/twitter also replace the layout's objects wholesale, so restate the shared image.
    openGraph: {
      type,
      siteName: SITE.name,
      title: fullTitle,
      description,
      url: path,
      images,
      ...(type === 'article' ? { publishedTime, tags, authors: [SITE.url] } : {}),
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: images.map((i) => i.url) },
  }
}

/** schema.org Person for the site owner, shared by the site-wide and article JSON-LD. */
export const PERSON_JSON_LD = {
  '@type': 'Person',
  name: SITE.name,
  url: SITE.url,
  jobTitle: 'Product Manager & Software Designer',
  sameAs: [SITE.linkedinUrl, SITE.githubUrl, SITE.mediumUrl],
} as const

/** Absolute URL for a site path (JSON-LD needs absolute URLs). */
export function absoluteUrl(path: string): string {
  return /^https?:/.test(path) ? path : `${SITE.url}${path.startsWith('/') ? '' : '/'}${path}`
}
