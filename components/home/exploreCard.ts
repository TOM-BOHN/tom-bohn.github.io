/**
 * Layout shared by the Explore cards with a control (Try Xanga Mode, Try
 * Disco Mode): the story on the left and the control in a fixed-width column
 * on the right, so the two cards' columns line up. The column fits the
 * Light / Dark / Xanga switcher; on phones the control drops below the text.
 */
export const EXPLORE_CARD_GRID = 'grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem] md:items-center'

/** The right-hand control column: a small label over the control, centered. */
export const EXPLORE_CARD_CONTROL = 'flex flex-col items-start gap-2 md:items-center'
