import { FEATURES } from '@/lib/features'

/**
 * Site navigation, shared by the header (desktop bar + mobile menu) and the
 * footer's page list. Grouped into sections: core pages | open reference
 * pages | VIP + Beta pages.
 */
export type NavItem = {
  href: string
  label: string
  /** One-line description (lowercase, no period), where Home and About list the page. */
  blurb?: string
}

export type NavSection = {
  id: string
  /** Shown as a divider label in the mobile menu (desktop uses a bar; the footer lists every page in one row). */
  label?: string
  /** VIP sections show a lock + "VIP" hover badge: their pages need a sign-in (VIP + Beta program). */
  vip?: boolean
  items: NavItem[]
}

/** Tooltip on VIP + Beta links (desktop bar and mobile menu). */
export const VIP_TITLE = 'VIP + Beta: sign-in required'

/**
 * The badge on a VIP + Beta page's tile, and the note under it. Cloudflare
 * locks these pages, not this code: a new one needs its path added there too
 * (DEPLOYMENT.md, "Cloudflare Access and VIP pages").
 */
export const VIP_BADGE_LABEL = 'VIP + Beta'
export const VIP_TILE_NOTE = 'Early access: sign in with an email on the VIP list.'

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'main',
    items: [
      { href: '/', label: 'Home' },
      { href: '/about/', label: 'About' },
      {
        href: '/projects/',
        label: 'Projects',
        blurb:
          "case studies of products I've led, each covering the problem, how it works, my role, and the public sources behind it",
      },
      { href: '/blog/', label: 'Blog' },
      { href: '/contact/', label: 'Contact' },
    ],
  },
  {
    id: 'explore',
    label: 'Explore',
    items: [
      { href: '/hub/', label: 'Hub', blurb: 'every profile and credential in one place' },
      { href: '/links/', label: 'Links', blurb: 'the tools and docs I use, grouped by workflow' },
      { href: '/certifications/', label: 'Learning', blurb: 'degrees, certifications, and yearly learning goals' },
    ],
  },
  {
    id: 'vip',
    label: 'VIP',
    vip: true,
    items: [
      {
        href: '/v2me/',
        label: 'V2ME',
        blurb: 'an interactive planner for my yearly V2MOM (Vision, Values, Methods, Obstacles, Measures)',
      },
    ],
  },
]

/** The pages of one nav section: `explore` (open reference pages) or `vip` (VIP + Beta). */
export function navItems(id: 'explore' | 'vip'): NavItem[] {
  return NAV_SECTIONS.find((section) => section.id === id)?.items ?? []
}

/** The holiday card's path (lib/greetingModel.ts). It lives here, with no imports, so the header doesn't load the card's words. */
export const GREETING_PATH = '/greetings/'

/**
 * Pages linked from the footer only (not the header): reference pages a
 * visitor seldom needs from every page.
 */
export const FOOTER_ONLY_ITEMS: NavItem[] = [
  { href: '/releases/', label: 'Release Notes' },
  // The holiday card is sent as a link; the footer is its only way in.
  ...(FEATURES.greetingsCard ? [{ href: GREETING_PATH, label: 'Holiday Card' }] : []),
]

/** Every page in the header and the footer, in the footer's order. */
export const ALL_NAV_ITEMS: NavItem[] = [...NAV_SECTIONS.flatMap((section) => section.items), ...FOOTER_ONLY_ITEMS]

/** Whether a page is in the VIP + Beta program (still taking shape, and locked by Cloudflare). */
export const isVipHref = (href: string): boolean => navItems('vip').some((item) => item.href === href)

/** A page's nav entry by href, for pages that point at others. */
export const navItemByHref = (href: string): NavItem | undefined => ALL_NAV_ITEMS.find((item) => item.href === href)

export function isActivePath(pathname: string | null, href: string) {
  return pathname === href || (href !== '/' && Boolean(pathname?.startsWith(href.replace(/\/$/, ''))))
}
