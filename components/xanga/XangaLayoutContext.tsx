'use client'

import { createContext, useContext } from 'react'

export type SidebarSide = 'left' | 'right' | 'hide'
export type VisibleSidebarSide = 'left' | 'right'

type XangaLayoutContextValue = {
  sidebarSide: SidebarSide
  setSidebarSide: (side: SidebarSide) => void
  /** The sidebar is hidden (sidebarSide is 'hide'). */
  collapsed: boolean
  /** The side the sidebar sits on, or sat on before it was hidden (defaults to 'right'). */
  side: VisibleSidebarSide
  /** Brings the sidebar back on whichever side it was on before it was hidden. */
  restoreSidebar: () => void
}

export const XangaLayoutContext = createContext<XangaLayoutContextValue | null>(null)

export function XangaLayoutProvider({
  value,
  children,
}: {
  value: XangaLayoutContextValue
  children: React.ReactNode
}) {
  return (
    <XangaLayoutContext.Provider value={value}>
      {children}
    </XangaLayoutContext.Provider>
  )
}

export function useXangaLayoutOptional() {
  return useContext(XangaLayoutContext)
}
