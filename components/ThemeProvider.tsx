'use client'

import { createContext, useContext, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark' | 'xanga'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

/** Theme for first-time visitors (no saved choice). Also set on <html> in
 *  app/layout.tsx so the very first paint is dark, not a light flash. */
export const DEFAULT_THEME: Theme = 'dark'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem('theme') as Theme | null
    // Returning visitors keep their saved choice; everyone else gets
    // DEFAULT_THEME (dark), regardless of OS preference.
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'xanga')) {
      setTheme(savedTheme)
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      document.documentElement.setAttribute('data-theme', theme)
      localStorage.setItem('theme', theme)
    }
  }, [theme, mounted])

  if (!mounted) {
    return <>{children}</>
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    // Return default theme during static generation
    return { theme: DEFAULT_THEME, setTheme: () => {} }
  }
  return context
}
