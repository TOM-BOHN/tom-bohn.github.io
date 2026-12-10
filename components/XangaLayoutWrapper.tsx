'use client'

import { useEffect } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import {
  XangaLayoutProvider,
  type SidebarSide,
  type VisibleSidebarSide,
} from '@/components/xanga/XangaLayoutContext'
import {
  DEFAULT_XANGA_PANEL,
  URL_STATE_KEYS,
  XANGA_PANEL_LAST_VISIBLE_KEY,
  XANGA_PANEL_STORAGE_KEY,
  XANGA_PANEL_VALUES,
  isXangaPanelValue,
  liveXangaParam,
} from '@/lib/urlState'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import { replaceUrlParam, useUrlParam } from '@/lib/useUrlParam'

const VISIBLE_SIDES = ['left', 'right'] as const satisfies readonly VisibleSidebarSide[]

export function XangaLayoutWrapper({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme()
  const fromUrl = useUrlParam(URL_STATE_KEYS.x)
  const [storedSide, setStoredSidebarSide] = useLocalStorageChoice<SidebarSide>(
    XANGA_PANEL_STORAGE_KEY,
    XANGA_PANEL_VALUES,
    DEFAULT_XANGA_PANEL,
  )
  // Remembers which side the sidebar was last visible on, so "restore" can
  // put it back where the user left it instead of always defaulting to right.
  const [lastVisibleSide, setLastVisibleSide] = useLocalStorageChoice<VisibleSidebarSide>(
    XANGA_PANEL_LAST_VISIBLE_KEY,
    VISIBLE_SIDES,
    'right',
  )

  const isXanga = theme === 'xanga'
  // Live `x=` wins after hydration (same pattern as useUrlState); otherwise storage.
  const sidebarSide: SidebarSide = isXangaPanelValue(fromUrl) ? fromUrl : storedSide

  const persistSetSidebarSide = (side: SidebarSide) => {
    setStoredSidebarSide(side)
    if (side !== 'hide') setLastVisibleSide(side)
    // Live replaceState while Xanga is on (default `right` omitted).
    if (isXanga) replaceUrlParam(URL_STATE_KEYS.x, liveXangaParam(side))
  }

  // When the URL carries a valid panel, keep storage in step (Share apply / paste).
  useEffect(() => {
    if (!isXanga || !isXangaPanelValue(fromUrl) || fromUrl === storedSide) return
    setStoredSidebarSide(fromUrl)
    if (fromUrl !== 'hide') setLastVisibleSide(fromUrl)
  }, [isXanga, fromUrl, storedSide, setStoredSidebarSide, setLastVisibleSide])

  const restoreSidebar = () => persistSetSidebarSide(lastVisibleSide)
  const collapsed = sidebarSide === 'hide'

  if (!isXanga) {
    return <>{children}</>
  }

  return (
    <XangaLayoutProvider
      value={{
        sidebarSide,
        setSidebarSide: persistSetSidebarSide,
        collapsed,
        side: sidebarSide === 'hide' ? lastVisibleSide : sidebarSide,
        restoreSidebar,
      }}
    >
      {children}
    </XangaLayoutProvider>
  )
}
