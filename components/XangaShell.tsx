'use client'

import { useTheme } from '@/components/ThemeProvider'
import { XangaSidebar } from '@/components/xanga/XangaSidebar'
import { XangaSidebarRail } from '@/components/xanga/XangaSidebarRail'
import { useXangaLayoutOptional } from '@/components/xanga/XangaLayoutContext'

const SIDEBAR_PANEL_ID = 'xanga-sidebar-panel'

export function XangaShell({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme()
  const layout = useXangaLayoutOptional()

  if (theme !== 'xanga' || !layout) return <>{children}</>

  const { sidebarSide } = layout
  const collapsed = sidebarSide === 'hide'
  // When collapsed, the rail stays on whichever side the sidebar lived on.
  const side = sidebarSide === 'hide' ? layout.lastVisibleSide : sidebarSide

  return (
    <div className="xanga-shell mx-auto" data-sidebar={collapsed ? 'collapsed' : 'expanded'}>
      {/* Desktop: main column + (rail + sidebar) side by side; the sidebar is
          added outside the main column's width. Mobile: the sidebar simply
          stacks below the content - no rail, and the collapsed state is
          ignored so the applets stay reachable. */}
      <div className={`flex flex-col gap-6 lg:items-stretch lg:gap-[var(--xanga-gap)] ${side === 'left' ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}>
        <div className="min-w-0 flex-1 xanga-main-content">{children}</div>
        <div
          className={`xanga-tray flex items-stretch ${side === 'left' ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}
          data-side={side}
          data-collapsed={collapsed}
        >
          <XangaSidebarRail
            side={side}
            collapsed={collapsed}
            panelId={SIDEBAR_PANEL_ID}
            onToggle={() => (collapsed ? layout.restoreSidebar() : layout.setSidebarSide('hide'))}
            onSwapSide={() => layout.setSidebarSide(side === 'left' ? 'right' : 'left')}
          />
          <aside
            id={SIDEBAR_PANEL_ID}
            aria-label="Sidebar"
            className={`xanga-sidebar w-full min-w-0 lg:shrink-0 ${collapsed ? 'lg:hidden' : ''}`}
          >
            <XangaSidebar />
          </aside>
        </div>
      </div>
    </div>
  )
}
