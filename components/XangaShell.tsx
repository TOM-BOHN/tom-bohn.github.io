'use client'

import { useTheme } from '@/components/ThemeProvider'
import { XangaSidebarRail } from '@/components/xanga/XangaSidebarRail'
import { onDemand, useOnDemand } from '@/lib/onDemand'
import { oppositeSide, sidebarState, useXangaLayoutOptional } from '@/components/xanga/XangaLayoutContext'

const SIDEBAR_PANEL_ID = 'xanga-sidebar-panel'

/** The sidebar's applets, downloaded when Xanga is on. */
const xangaSidebar = onDemand(() => import('@/components/xanga/XangaSidebar'))
// The first paint is already Xanga (THEME_INIT_SCRIPT): don't wait for React to ask.
if (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'xanga') xangaSidebar.load()

export function XangaShell({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme()
  const layout = useXangaLayoutOptional()
  const sidebar = useOnDemand(xangaSidebar, theme === 'xanga')

  if (theme !== 'xanga' || !layout) return <>{children}</>

  const { collapsed, side } = layout
  // Desktop: the tray (and the rail within it) sits on the sidebar's side.
  const rowDirection = side === 'left' ? 'lg:flex-row-reverse' : 'lg:flex-row'

  return (
    <div className="xanga-shell mx-auto" data-sidebar={sidebarState(collapsed)}>
      {/* Desktop: main column + (rail + sidebar) side by side; the sidebar is
          added outside the main column's width. Mobile: the sidebar simply
          stacks below the content - no rail, and the collapsed state is
          ignored so the applets stay reachable. */}
      <div className={`flex flex-col gap-6 lg:items-stretch lg:gap-[var(--xanga-gap)] ${rowDirection}`}>
        <div className="min-w-0 flex-1 xanga-main-content">{children}</div>
        <div
          className={`xanga-tray flex items-stretch ${rowDirection}`}
          data-side={side}
          data-collapsed={collapsed}
        >
          <XangaSidebarRail
            side={side}
            collapsed={collapsed}
            panelId={SIDEBAR_PANEL_ID}
            onToggle={() => (collapsed ? layout.restoreSidebar() : layout.setSidebarSide('hide'))}
            onSwapSide={() => layout.setSidebarSide(oppositeSide(side))}
          />
          <aside
            id={SIDEBAR_PANEL_ID}
            aria-label="Sidebar"
            className={`xanga-sidebar w-full min-w-0 lg:shrink-0 ${collapsed ? 'lg:hidden' : ''}`}
          >
            {sidebar && <sidebar.XangaSidebar />}
          </aside>
        </div>
      </div>
    </div>
  )
}
