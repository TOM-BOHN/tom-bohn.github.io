/**
 * Site navigation, shared by the header (desktop bar + mobile menu) and the
 * footer's page list. Grouped into sections: core pages | open reference
 * pages | VIP + Beta pages.
 */
export type NavItem = { href: string; label: string }

export type NavSection = {
  id: string
  /** Shown as a divider label in the mobile menu (desktop uses a bar; the footer lists every page in one row). */
  label?: string
  /** VIP sections show a lock + "VIP" hover badge (VIP + Beta program). */
  vip?: boolean
  items: NavItem[]
}

/** Tooltip on VIP + Beta links (desktop bar and mobile menu). */
export const VIP_TITLE = 'VIP + Beta content'

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'main',
    items: [
      { href: '/', label: 'Home' },
      { href: '/about/', label: 'About' },
      { href: '/blog/', label: 'Blog' },
      { href: '/contact/', label: 'Contact' },
    ],
  },
  {
    id: 'explore',
    label: 'Explore',
    items: [
      { href: '/hub/', label: 'Hub' },
      { href: '/links/', label: 'Links' },
      { href: '/certifications/', label: 'Learning' },
    ],
  },
  {
    id: 'vip',
    label: 'VIP',
    vip: true,
    items: [
      { href: '/v2me/', label: 'V2ME' },
      { href: '/projects/', label: 'Projects' },
    ],
  },
]

/**
 * Pages linked from the footer only (not the header): reference pages a
 * visitor seldom needs from every page.
 */
export const FOOTER_ONLY_ITEMS: NavItem[] = [{ href: '/releases/', label: 'Release Notes' }]

export function isActivePath(pathname: string | null, href: string) {
  return pathname === href || (href !== '/' && Boolean(pathname?.startsWith(href.replace(/\/$/, ''))))
}
