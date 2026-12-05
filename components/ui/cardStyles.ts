import { focusRingClass } from './buttonStyles'

/**
 * A card inside a list or panel (link tiles, project cards, artifacts): a
 * hairline frame on the page color that lights up on hover.
 */
export const cardClass =
  'rounded-lg border border-border/60 bg-bg-primary p-3 transition-all hover:border-accent hover:shadow-md'

/** The same card when the whole card is a link. */
export const cardLinkClass = `group ${cardClass} ${focusRingClass}`
