/**
 * Offsets that keep content clear of the sticky site header (Header publishes
 * its rendered height as --site-header-h; 69px is its one-row height, used
 * before that runs) and of a sticky `JumpBar` under it (which publishes
 * --jump-bar-h the same way; 2.75rem is its one-row height). Anchors land
 * 1.75rem below the bar. Winter Disco's holiday lights hang below the header
 * and set `--holiday-lights-clearance` in plain px (app/winter.css) so the
 * jump bar pins under the bulb glass with a consistent frost cushion at
 * every viewport (JumpBar's stuck check parseFloats the value); a frosted
 * bridge (header chrome) fills that gap only while the bar is stuck,
 * matching the jump bar's published left/width (not the viewport). Tailwind
 * only sees whole class names, so each is written out in full here, the one
 * place these numbers live. Not a client module, so server pages can import
 * it.
 */

/** Scroll margin for anchors on a page without a jump bar: the header plus 1rem. */
export const HEADER_SCROLL_MT = 'scroll-mt-[calc(var(--site-header-h,69px)+var(--holiday-lights-clearance,0px)+1rem)]'

/** Scroll margin for sections and anchors on a page with a sticky jump bar. */
export const JUMP_BAR_SCROLL_MT =
  'scroll-mt-[calc(var(--site-header-h,69px)+var(--holiday-lights-clearance,0px)+var(--jump-bar-h,2.75rem)+1.75rem)]'

/** Where the jump bar sticks: under the header, and under hanging holiday lights when they're up. */
export const JUMP_BAR_STICKY_TOP = 'top-[calc(var(--site-header-h,69px)+var(--holiday-lights-clearance,0px))]'

/** From md up, sticks a side column (About's photo) just under the jump bar. */
export const MD_STICKY_BELOW_JUMP_BAR =
  'md:sticky md:top-[calc(var(--site-header-h,69px)+var(--holiday-lights-clearance,0px)+var(--jump-bar-h,2.75rem)+1.75rem)]'

/**
 * Class for the Share / URL-state banner. Sticky top lives in `app/globals.css`
 * (header + `--url-banner-gap` from `shareMessages.bannerGapBelowHeaderPx`;
 * when a JumpBar is stuck, also clears lights clearance + `--jump-bar-h`).
 */
export const URL_STATE_BANNER_CLASS = 'url-state-banner'
