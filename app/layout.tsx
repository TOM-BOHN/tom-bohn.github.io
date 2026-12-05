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
import { OG_IMAGE, PERSON_JSON_LD, SITE } from '@/lib/site'
import { JsonLd } from '@/components/seo/JsonLd'

const openSans = Open_Sans({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-open-sans',
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', 'sans-serif'],
})

export const metadata: Metadata = {
  title: {
    default: 'Thomas Bohn',
    template: 'Thomas Bohn - %s',
  },
  description: SITE.description,
  metadataBase: new URL('https://thomaslbohn.com'),
  manifest: '/manifest.json',
  icons: {
    icon: '/icons/icon.svg',
    shortcut: '/icons/icon.svg',
    apple: '/icons/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Thomas Bohn',
    description: SITE.description,
    url: 'https://thomaslbohn.com',
    siteName: 'Thomas Bohn',
    type: 'website',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Thomas Bohn',
    description: SITE.description,
    images: [OG_IMAGE.url],
  },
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
  // Project pages embed publisher figures from these hosts (keep in sync with
  // FIGURE_HOSTS in lib/projectModel.ts).
  "img-src 'self' data: https://images.credly.com https://res.cloudinary.com https://engineering.salesforce.com https://www.salesforce.com https://prod-or-s3-cdssf-storage.s3.us-west-2.amazonaws.com",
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
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Apply a returning visitor's saved theme before first paint (new
            visitors keep the data-theme="dark" default above), so there's no
            flash of the wrong theme. Allowed by the CSP's 'unsafe-inline'. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'||t==='xanga'){document.documentElement.setAttribute('data-theme',t)}}catch(e){}",
          }}
        />
        <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className={`${openSans.className} ${openSans.variable}`} suppressHydrationWarning>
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
        <ThemeProvider>
          <XangaLayoutWrapper>
            <div className="min-h-screen flex flex-col">
              <Header />
              <main id="main-content" className="grow">
                <XangaShell>{children}</XangaShell>
              </main>
              <Footer />
              <BackToTop />
            </div>
          </XangaLayoutWrapper>
          {/* Last, so Disco's DJ stand comes after the page in the tab order. */}
          <StarfieldEffects />
        </ThemeProvider>
      </body>
    </html>
  )
}
