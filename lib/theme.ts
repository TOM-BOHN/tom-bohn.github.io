/**
 * The site's color themes: one list, read by the ThemeProvider, the header's
 * theme menu, the Home page's theme card and the pre-paint script in
 * app/layout.tsx. No React or Node imports, so server and client both use it.
 *
 * Disco-implying Share keys for the init script stay aligned with
 * `searchImpliesDisco` in lib/urlState.ts (`d`, `s`, `l`, `h`, `m`, `p`,
 * `stars`, `hide`). Spec: docs/specs/url-deep-link-state.md.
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
 * Inline <head> script that applies theme before first paint.
 * Prefer a safe Share `t=` (valid theme, no incompatible Disco keys). Disco-
 * implying Share keys without a conflicting `t` force dark. True conflicts
 * fall through to localStorage / the layout default — the client shows the
 * conflict banner.
 */
export const THEME_INIT_SCRIPT = `try{var p=new URLSearchParams(location.search);var qt=p.get('t');var disco=p.get('d')==='1'||p.has('s')||p.has('l')||p.has('h')||p.get('hide')==='1'||p.has('m')||p.has('stars')||p.has('p');var okT=${THEMES.map((theme) => `qt==='${theme}'`).join('||')};var conflict=okT&&qt!=='dark'&&disco;var theme=null;if(!conflict&&okT)theme=qt;else if(!conflict&&disco)theme='dark';else{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(${THEMES.map((theme) => `t==='${theme}'`).join('||')})theme=t}if(theme)document.documentElement.setAttribute('data-theme',theme)}catch(e){}`
