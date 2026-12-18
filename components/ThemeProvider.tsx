'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { DEFAULT_THEME, THEMES, THEME_LABEL, THEME_STORAGE_KEY, isTheme, type Theme } from '@/lib/theme'
import { readStorage } from '@/lib/localStore'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Returning visitors keep their saved choice; everyone else gets DEFAULT_THEME.
  const [theme, saveTheme] = useLocalStorageChoice(THEME_STORAGE_KEY, THEMES, DEFAULT_THEME)
  const [announcement, setAnnouncement] = useState('')

  // A visitor's pick (header menu or the Home card) is announced from here,
  // not from the control: switching to or from Xanga swaps the page layout and
  // remounts the header, which would drop a message, and focus, held there.
  const setTheme = useCallback(
    (next: Theme) => {
      saveTheme(next)
      setAnnouncement(`Theme set to ${THEME_LABEL[next]}`)
    },
    [saveTheme]
  )

  // If that remount took focus with it, put it back on the header's theme button.
  useEffect(() => {
    if (!announcement) return
    const frame = requestAnimationFrame(() => {
      const active = document.activeElement
      if (!active || active === document.body) {
        document.querySelector<HTMLElement>('[data-theme-toggle]')?.focus()
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [announcement])

  // themeInitScript (lib/theme.ts) paints the saved theme before hydration; this keeps
  // <html> in step with later choices (in this tab or another). It applies the
  // saved value, not `theme`: hydration renders DEFAULT_THEME before storage is
  // read, and applying that would flash the default over a saved theme.
  useEffect(() => {
    const saved = readStorage(THEME_STORAGE_KEY)
    if (isTheme(saved)) document.documentElement.setAttribute('data-theme', saved)
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used inside ThemeProvider (app/layout.tsx)')
  }
  return context
}
