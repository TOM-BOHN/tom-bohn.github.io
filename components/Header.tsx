'use client'

import { useCallback, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from './ThemeProvider'
import { sidebarState, useXangaLayoutOptional } from '@/components/xanga/XangaLayoutContext'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { StarControls } from '@/components/starfield/StarControls'
import { ThemeMenu } from '@/components/header/ThemeMenu'
import { ShareMenu } from '@/components/share/ShareMenu'
import { DesktopNav } from '@/components/header/DesktopNav'
import { MobileNav, MobileNavToggle } from '@/components/header/MobileNav'
import { usePublishedHeight } from '@/lib/usePublishedHeight'
import { useDismiss } from '@/lib/useDismiss'
import { SITE } from '@/lib/site'

export function Header() {
  const pathname = usePathname()
  const { theme } = useTheme()
  const xangaLayout = useXangaLayoutOptional()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  // Publish the header's rendered height as --site-header-h so page-level
  // sticky bars (e.g. the About page's "On this page" menu) can sit right
  // under it. It varies by theme, breakpoint, and the open mobile menu.
  const headerRef = usePublishedHeight<HTMLElement>('--site-header-h')
  // In Xanga mode the theme toggle lines up with the right edge of the
  // centered content shell, whose width depends on the sidebar (see
  // globals.css). Undefined outside Xanga, so the attribute isn't rendered.
  const xangaSidebar =
    theme === 'xanga' && xangaLayout ? sidebarState(xangaLayout.collapsed) : undefined

  // Close the mobile menu whenever the route changes (e.g. after tapping a link).
  // Adjusting state during render avoids an extra effect-driven re-render.
  const [menuPathname, setMenuPathname] = useState(pathname)
  if (pathname !== menuPathname) {
    setMenuPathname(pathname)
    setMobileMenuOpen(false)
  }

  // The mobile tray also closes on Escape (focus back to the toggle), an
  // outside tap, or focus leaving it, like the header's popovers.
  const toggleRef = useRef<HTMLButtonElement>(null)
  const trayRef = useRef<HTMLDivElement>(null)
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), [])
  const focusToggle = useCallback(() => toggleRef.current?.focus(), [])
  useDismiss(mobileMenuOpen, [toggleRef, trayRef], closeMobileMenu, focusToggle)

  return (
    <header
      ref={headerRef}
      className="site-header border-b border-border bg-bg-primary/90 sticky top-0 z-50 backdrop-blur-xs"
      data-xanga-sidebar={xangaSidebar}
    >
      <div className="container mx-auto px-4 py-4">
        {/* Only page links go in the <nav>: theme CSS colors every link inside it. */}
        <div className="flex items-center justify-between">
          <nav className="flex items-center space-x-6">
            <Link
              href="/"
              className={`rounded-sm text-xs min-[360px]:text-sm min-[400px]:text-lg sm:text-xl font-bold text-accent hover:text-accent-orange-text transition-colors font-mono tracking-wide sm:tracking-wider ${focusRingClass}`}
            >
              {SITE.domain.toUpperCase()}
            </Link>
            <DesktopNav pathname={pathname} />
          </nav>
          <div className="flex items-center gap-1">
            <ShareMenu variant="header" />
            <StarControls />
            <ThemeMenu />
            <MobileNavToggle ref={toggleRef} open={mobileMenuOpen} onToggle={() => setMobileMenuOpen((open) => !open)} />
          </div>
        </div>

        <MobileNav ref={trayRef} open={mobileMenuOpen} pathname={pathname} />
      </div>
    </header>
  )
}
