'use client'

import { createContext, useContext, useEffect } from 'react'
import { DEFAULT_THEME, THEMES, THEME_STORAGE_KEY, isTheme, type Theme } from '@/lib/theme'
import { readStorage } from '@/lib/localStore'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Returning visitors keep their saved choice; everyone else gets DEFAULT_THEME.
  const [theme, setTheme] = useLocalStorageChoice(THEME_STORAGE_KEY, THEMES, DEFAULT_THEME)

  // THEME_INIT_SCRIPT paints the saved theme before hydration; this keeps
  // <html> in step with later choices (in this tab or another). It applies the
  // saved value, not `theme`: hydration renders DEFAULT_THEME before storage is
  // read, and applying that would flash the default over a saved theme.
  useEffect(() => {
    const saved = readStorage(THEME_STORAGE_KEY)
    if (isTheme(saved)) document.documentElement.setAttribute('data-theme', saved)
  }, [theme])

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used inside ThemeProvider (app/layout.tsx)')
  }
  return context
}
