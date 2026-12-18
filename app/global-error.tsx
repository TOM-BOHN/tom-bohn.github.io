'use client'

import { Open_Sans } from 'next/font/google'
import { ErrorRecovery } from '@/components/ErrorRecovery'
import { DEFAULT_THEME, themeInitScript } from '@/lib/theme'
import { PAGE_THEMES } from '@/lib/sceneModel'
import './globals.css'

const openSans = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-open-sans',
  fallback: [
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI',
    'Roboto',
    'Oxygen',
    'Ubuntu',
    'Cantarell',
    'Fira Sans',
    'Droid Sans',
    'Helvetica Neue',
    'sans-serif',
  ],
})

/**
 * Root-layout error UI (must supply its own <html> / <body>). Catches crashes
 * in providers and StarfieldEffects when a local boundary doesn't.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript(PAGE_THEMES) }} />
      </head>
      <body className={`${openSans.className} ${openSans.variable}`} suppressHydrationWarning>
        <div className="min-h-screen flex flex-col bg-bg-primary text-text-primary">
          <main className="grow px-4 sm:px-6">
            <ErrorRecovery error={error} reset={reset} />
          </main>
        </div>
      </body>
    </html>
  )
}
