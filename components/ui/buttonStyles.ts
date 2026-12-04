/*
 * The site's two button styles. Both share the CTA's shape (12px corners, as
 * .gradient-btn in globals.css) so every button on a page reads as one family:
 *   - primary: the filled gradient CTA, compact size for in-content actions.
 *     Full-size hero CTAs ("Get in touch") use plain `gradient-btn`.
 *   - secondary: quiet outline for Back, Share, RSS, Copy, and similar.
 * Navigation that isn't an action ("More about me →") is a text link, not a
 * button: see textLinkClass.
 */

/** Quiet outline button (theme tokens): Back, Share, RSS, Copy, and similar secondary actions. */
export const secondaryButtonClass =
  'inline-flex h-10 items-center gap-2 px-4 whitespace-nowrap rounded-xl border border-btn-secondary-border bg-btn-secondary text-btn-secondary-text text-sm font-semibold transition-colors hover:border-btn-secondary-hover hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text'

/** Filled call-to-action button (theme tokens), e.g. "Read on Medium": the compact gradient CTA. */
export const primaryButtonClass = 'gradient-btn gradient-btn-compact whitespace-nowrap'

/** Trailing text link with an arrow ("More about me →", "How it works"). */
export const textLinkClass =
  'inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group'

/** Square 36px icon button in the site header (theme menu, mobile menu). Add a text color. */
export const headerIconButtonClass =
  'relative w-9 h-9 flex items-center justify-center rounded-sm hover:bg-bg-secondary transition-colors focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

const TOGGLE_SIZE = {
  md: 'px-3 py-1 text-xs tracking-wide',
  sm: 'px-2 py-0.5 text-[0.7rem]',
} as const
export type ToggleSize = keyof typeof TOGGLE_SIZE

/** A pressable toggle (aria-pressed): one segment of a SegmentedControl, or a standalone on/off chip. */
export const toggleButtonClass = (pressed: boolean, size: ToggleSize = 'md') =>
  `rounded font-semibold transition-colors ${TOGGLE_SIZE[size]} ${
    pressed ? 'bg-accent-orange/15 text-accent-orange' : 'text-text-secondary hover:text-accent-orange'
  }`
