/**
 * Site-wide identity and contact details. One place to change an email or
 * profile URL instead of hunting through pages, the footer, and metadata.
 */
export const SITE = {
  name: 'Thomas Bohn',
  url: 'https://thomaslbohn.com',
  description:
    'Thomas Bohn is a product manager and software designer building AI and data products at Salesforce. Writing, credentials, tools, and how this site is built.',
  email: 'hello@thomaslbohn.com',
  linkedinUrl: 'https://www.linkedin.com/in/thomaslbohn/',
  githubUrl: 'https://github.com/TOM-BOHN',
  mediumUrl: 'https://medium.com/@ThomasLBohn',
  repoUrl: 'https://github.com/TOM-BOHN/tom-bohn.github.io',
} as const

export function mailto(subject?: string): string {
  return subject ? `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}` : `mailto:${SITE.email}`
}

/** Pre-filled request for the VIP + Beta program (Home and About CTAs). */
export const VIP_MAILTO = mailto('VIP + Beta access')

export const RSS_PATH = '/feed.xml'

export const OG_IMAGE = {
  url: '/images/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Thomas Bohn - Product Manager & Software Designer',
}

/**
 * Per-page metadata with its own canonical URL. Next.js replaces `alternates`
 * wholesale per page, so the RSS link is repeated here; without a per-page
 * canonical every page would inherit the home page's.
 */
export function pageMetadata({ title, description, path }: { title?: string; description: string; path: string }) {
  const fullTitle = title ? `${SITE.name} - ${title}` : SITE.name
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: path,
      types: { 'application/rss+xml': [{ url: RSS_PATH, title: `${SITE.name} – Blog` }] },
    },
    // openGraph/twitter also replace the layout's objects wholesale, so restate the shared image.
    openGraph: { type: 'website', siteName: SITE.name, title: fullTitle, description, url: path, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [OG_IMAGE.url] },
  }
}
