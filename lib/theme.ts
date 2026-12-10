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
 * Share keys that only mean something in the dark theme (stars and party
 * toys): alone they imply dark, and with another theme they're a conflict.
 * Read by the script below and by lib/urlState.ts, so first paint and the
 * applied link agree. The season (`s`) isn't one: without a party it changes
 * nothing you can see. Spec: docs/specs/url-deep-link-state.md.
 */
export const DARK_ONLY_SHARE_KEYS = ['d', 'l', 'h', 'm', 'p', 'stars', 'hide'] as const

/** A fixed list of plain words as JavaScript, for the script below. */
const jsList = (words: readonly string[]) => `'${words.join(' ')}'.split(' ')`

/**
 * Inline <head> script that applies the theme before first paint: a Share
 * link's `t=`, or dark when the link only carries dark-only keys. A conflict
 * between the two falls through to the saved theme (or the layout default),
 * and the client shows the conflict banner.
 */
export const THEME_INIT_SCRIPT = `try{var themes=${jsList(THEMES)};var ok=function(t){return themes.indexOf(t)>=0};var p=new URLSearchParams(location.search);var t=p.get('t');var darkOnly=${jsList(DARK_ONLY_SHARE_KEYS)}.some(function(k){return p.has(k)});var theme=darkOnly?(t===null||t==='dark'?'dark':null):t;if(!ok(theme))theme=localStorage.getItem('${THEME_STORAGE_KEY}');if(ok(theme))document.documentElement.setAttribute('data-theme',theme)}catch(e){}`
