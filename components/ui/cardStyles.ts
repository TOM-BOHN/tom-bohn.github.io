import { focusRingClass } from './buttonStyles'

/** The frame alone, for cards that don't react to hover (a nested panel, a progress card). */
export const cardFrameClass = 'theme-card rounded-lg border border-border/60 bg-bg-primary'

/** A tinted panel (release cards, chart figures, the release legend) on the site's one card surface, frosted like the glass cards. Add the border color. */
export const panelFrameClass = 'theme-card glass rounded-lg border bg-surface'

/**
 * The glass card frame, without padding: a card straight on the page, with no glass
 * section around it, so the sky shows through instead of a solid box. It lifts on
 * hover; glassStaticFrameClass is the one that doesn't (a card that isn't a link).
 */
export const glassFrameClass = 'glass-card rounded-xl'

export const glassStaticFrameClass = `${glassFrameClass} glass-static`

/** A dashed placeholder frame around a group of minor items. */
export const dashedFrameClass = 'theme-card theme-dashed rounded-lg border border-dashed border-border/80'

/** A framed image or video inside a card. */
export const mediaFrameClass = 'theme-card rounded-lg border border-border bg-bg-secondary'

/** A rule between parts of a card (a footer, a caption, table rows). Add the border color. */
export const dividerClass = 'theme-divider border-t'

/** A card's padding and its hover: the frame lights up. */
const cardTileClass = 'p-3 transition-all hover:border-accent hover:shadow-md'

/** A card inside a list or panel (link tiles, project cards, artifacts): a hairline frame on the page color that lights up on hover. */
export const cardClass = `${cardFrameClass} ${cardTileClass}`

/** The same card when the whole card is a link. */
export const cardLinkClass = `group ${cardClass} ${focusRingClass}`

/** A glass card that is a link, straight on the page (page tiles, a post's newer/older links). Add the padding. */
export const glassCardLinkClass = `group ${glassFrameClass} ${focusRingClass}`

/** A card link's title: lights up with the card's hover (needs `group` on the card, as cardLinkClass has). */
export const linkTitleClass = 'font-semibold text-link-title group-hover:text-accent transition-colors'
