/**
 * The site's color themes: one list, read by the ThemeProvider, the header's
 * theme menu, the Home page's theme card and the pre-paint script in
 * app/layout.tsx. No React or Node imports, so server and client both use it.
 */
export const THEMES = ['light', 'dark', 'xanga'] as const
export type Theme = (typeof THEMES)[number]

export const THEME_LABEL: Record<Theme, string> = {
  light: 'Light',
  dark: 'Dark',
  xanga: 'Xanga',
}

/** Theme for first-time visitors (no saved choice), whatever the OS prefers.
 *  Also set on <html> in app/layout.tsx so the first paint is dark, not a light flash. */
export const DEFAULT_THEME: Theme = 'dark'

/** localStorage key for the visitor's choice. */
export const THEME_STORAGE_KEY = 'theme'

export function isTheme(value: unknown): value is Theme {
  return (THEMES as readonly unknown[]).includes(value)
}

/**
 * Inline <head> script that applies a returning visitor's saved theme before
 * first paint, so there's no flash of the wrong theme. Built from THEMES so a
 * new theme can't be forgotten here.
 */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(${THEMES.map((theme) => `t==='${theme}'`).join('||')}){document.documentElement.setAttribute('data-theme',t)}}catch(e){}`
