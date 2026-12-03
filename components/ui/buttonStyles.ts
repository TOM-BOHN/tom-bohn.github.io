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
