/**
 * Scroll margin for sections and anchors on a page with a sticky jump bar
 * (`AboutJumpBar`): clears the site header (Header publishes its height as
 * --site-header-h) plus the bar. Not a client module, so server pages can
 * import it.
 */
export const JUMP_BAR_SCROLL_MT = 'scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]'
