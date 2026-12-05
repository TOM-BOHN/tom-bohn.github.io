'use client'

import { useTheme } from '@/components/ThemeProvider'
import { XangaLayoutProvider, type SidebarSide, type VisibleSidebarSide } from '@/components/xanga/XangaLayoutContext'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'

const SIDEBAR_SIDES = ['left', 'right', 'hide'] as const satisfies readonly SidebarSide[]
const VISIBLE_SIDES = ['left', 'right'] as const satisfies readonly VisibleSidebarSide[]

export function XangaLayoutWrapper({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme()
  const [sidebarSide, setStoredSidebarSide] = useLocalStorageChoice<SidebarSide>(
    'xangaSidebarSide',
    SIDEBAR_SIDES,
    'right'
  )
  // Remembers which side the sidebar was last visible on, so "restore" can
  // put it back where the user left it instead of always defaulting to right.
  const [lastVisibleSide, setLastVisibleSide] = useLocalStorageChoice<VisibleSidebarSide>(
    'xangaSidebarLastVisibleSide',
    VISIBLE_SIDES,
    'right'
  )

  const isXanga = theme === 'xanga'

  const persistSetSidebarSide = (side: SidebarSide) => {
    setStoredSidebarSide(side)
    if (side !== 'hide') setLastVisibleSide(side)
  }

  const restoreSidebar = () => persistSetSidebarSide(lastVisibleSide)
  const collapsed = sidebarSide === 'hide'

  // Only provide context in Xanga mode, otherwise just render children
  if (!isXanga) {
    return <>{children}</>
  }

  return (
    <XangaLayoutProvider
      value={{
        sidebarSide,
        setSidebarSide: persistSetSidebarSide,
        collapsed,
        // When collapsed, the rail stays on whichever side the sidebar lived on.
        side: sidebarSide === 'hide' ? lastVisibleSide : sidebarSide,
        restoreSidebar,
      }}
    >
      {children}
    </XangaLayoutProvider>
  )
}
