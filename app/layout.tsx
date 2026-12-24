import type { Metadata } from 'next'
import { Open_Sans } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { XangaShell } from '@/components/XangaShell'
import { XangaLayoutWrapper } from '@/components/XangaLayoutWrapper'
import { BackToTop } from '@/components/BackToTop'
import { StarfieldEffects } from '@/components/starfield/StarfieldEffects'
import { StarfieldErrorBoundary } from '@/components/starfield/StarfieldErrorBoundary'
import { UrlStateHost } from '@/components/share/UrlStateHost'
import { PERSON_JSON_LD, SITE, pageMetadata } from '@/lib/site'
import { DEFAULT_THEME } from '@/lib/theme'
import { THEME_INIT_SCRIPT } from '@/lib/sceneModel'
import { SceneHost } from '@/components/scene/SceneHost'
import { VisitCounter } from '@/components/VisitCounter'
import { PullToRefresh } from '@/components/PullToRefresh'
import { FIGURE_HOSTS } from '@/lib/projectModel'
import { visitCounterOrigin } from '@/lib/visitCounter'
import { JsonLd } from '@/components/seo/JsonLd'
import { InkDefs } from '@/components/illustration/ink'

const openSans = Open_Sans({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-open-sans',
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', 'sans-serif'],
})

// The home page's OG / Twitter cards double as the site-wide defaults.
const { openGraph, twitter } = pageMetadata({ description: SITE.description, path: '/' })

export const metadata: Metadata = {
  title: {
    default: SITE.name,
    template: `${SITE.name} - %s`,
  },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  manifest: '/manifest.json',
  icons: {
    icon: '/icons/icon.svg',
    shortcut: '/icons/icon.svg',
    apple: '/icons/apple-touch-icon.png',
  },
  openGraph,
  twitter,
}

// This site is statically exported to GitHub Pages, which does not support
// setting custom HTTP response headers (no server, no _headers file). A CSP
// delivered via <meta http-equiv> is the only mechanism available in this
// environment - it can't enforce frame-ancestors, X-Frame-Options,
// Strict-Transport-Security, or Permissions-Policy (those require a real
// HTTP header and a hosting layer that can send one), but it does restrict
// which origins scripts, styles, images, fonts, and connections can load
// from, which is the main defense-in-depth value here.
//
// script-src includes 'unsafe-inline' because Next.js's static export embeds
// its RSC hydration payload as inline <script> tags with content that
// differs on every build; per-script hashing/nonces are not available
// without a server-rendering runtime (not used here). All other directives
// are scoped to the exact external origins this app actually calls (see the
// Xanga sidebar applets under components/xanga/applets/).
//
// 'unsafe-eval' is added in development only: React's dev build uses eval()
// to reconstruct callstacks and logs a console error without it. Production
// React never calls eval(), so the exported site keeps the stricter policy.
const isDev = process.env.NODE_ENV === 'development'

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  // w.soundcloud.com: the Widget API, loaded only by the DJ stand in Disco mode (lib/soundCloudWidget.ts).
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://itunes.apple.com https://w.soundcloud.com`,
  "style-src 'self' 'unsafe-inline'",
  // images.credly.com: badge art; the rest are the hosts project pages embed
  // publisher figures from (FIGURE_HOSTS), and the visit counter once it has an account.
  ["img-src 'self' data: https://images.credly.com", ...FIGURE_HOSTS.map((host) => `https://${host}`), visitCounterOrigin() ?? []].flat().join(' '),
  "font-src 'self' data:",
  "connect-src 'self' https://api.allorigins.win https://api.open-meteo.com https://abacus.jasoncameron.dev",
  "frame-src https://w.soundcloud.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning>
      <head>
        {/* Apply a returning visitor's saved theme before first paint (new
            visitors keep the DEFAULT_THEME above), so there's no
            flash of the wrong theme. Allowed by the CSP's 'unsafe-inline'. */}
        <script
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
        <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className={`${openSans.className} ${openSans.variable}`} suppressHydrationWarning>
        {/* The ink illustration style's shared filters and patterns, once for the site. */}
        <InkDefs />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:rounded-sm focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent focus:shadow-lg"
        >
          Skip to content
        </a>
        <JsonLd
          data={{
            '@type': 'WebSite',
            name: SITE.name,
            url: SITE.url,
            description: SITE.description,
            author: PERSON_JSON_LD,
          }}
        />
        <VisitCounter />
        <ThemeProvider>
          {/* Outside the layout wrapper, so a theme change that swaps layouts can't end a page's scene. */}
          <SceneHost />
          <XangaLayoutWrapper>
            <div className="min-h-screen flex flex-col">
              <Header />
              <UrlStateHost />
              <main id="main-content" className="grow">
                <XangaShell>{children}</XangaShell>
              </main>
              <Footer />
              <BackToTop />
              <PullToRefresh />
            </div>
          </XangaLayoutWrapper>
          {/* Last, so Disco's DJ stand comes after the page in the tab order.
              Boundary: a party-light crash must not take down the whole layout. */}
          <StarfieldErrorBoundary>
            <StarfieldEffects />
          </StarfieldErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  )
}
