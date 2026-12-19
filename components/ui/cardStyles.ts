import { focusRingClass } from './buttonStyles'

/**
 * A card inside a list or panel (link tiles, project cards, artifacts): a
 * hairline frame on the page color that lights up on hover.
 */
const cardEdgeClass = 'theme-card rounded-lg border border-border/60'

/** The frame alone, for cards that don't react to hover (a nested panel, a progress card). */
export const cardFrameClass = `${cardEdgeClass} bg-bg-primary`

/**
 * The same frame for a card straight on the page, with no glass section around it
 * (the holiday card's next steps, the 404 page): frosted like the glass cards, so
 * the sky shows through instead of a solid box.
 */
export const glassFrameClass = `${cardEdgeClass} glass bg-surface`

/** A tinted panel (release cards, chart figures, the release legend) on the site's one card surface, frosted like the glass cards. Add the border color. */
export const panelFrameClass = 'theme-card glass rounded-lg border bg-surface'

/** A dashed placeholder frame around a group of minor items. */
export const dashedFrameClass = 'theme-card theme-dashed rounded-lg border border-dashed border-border/80'

/** A framed image or video inside a card. */
export const mediaFrameClass = 'theme-card rounded-lg border border-border bg-bg-secondary'

/** A rule between parts of a card (a footer, a caption, table rows). Add the border color. */
export const dividerClass = 'theme-divider border-t'

const cardHoverClass = 'p-3 transition-all hover:border-accent hover:shadow-md'

export const cardClass = `${cardFrameClass} ${cardHoverClass}`

/** The same card when the whole card is a link. */
export const cardLinkClass = `group ${cardClass} ${focusRingClass}`

/** cardLinkClass on the glass frame, for a card link straight on the page. */
export const glassCardLinkClass = `group ${glassFrameClass} ${cardHoverClass} ${focusRingClass}`

/** A card link's title: lights up with the card's hover (needs `group` on the card, as cardLinkClass has). */
export const linkTitleClass = 'font-semibold text-link-title group-hover:text-accent transition-colors'
