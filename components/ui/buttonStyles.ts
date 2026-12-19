/*
 * The site's button and link styles. Buttons share the CTA's shape (12px
 * corners, as .gradient-btn in globals.css) so every button on a page reads as
 * one family:
 *   - primary: the filled gradient CTA, compact size for in-content actions.
 *     Full-size hero CTAs ("Get in touch") use `ctaButtonClass`.
 *   - secondary: quiet outline for Back, Share, RSS, Copy, and similar.
 * Navigation that isn't an action ("More about me →") is a text link, not a
 * button: see textLinkClass. Every interactive style here (except the bare
 * linkColorClass) carries the focus ring, so call sites never add it.
 */

/** Keyboard focus ring shared by buttons and controls (accent outline, keyboard only). */
export const focusRingClass =
  'focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** The same ring drawn inside the element, for full-width rows in a menu or a clipped container. */
export const focusRingInsetClass =
  'focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent'

/**
 * Dims a control that can't act right now. Covers `disabled` and
 * `aria-disabled` (used where focus must stay on the control, e.g. right after
 * a reset); the aria variant also drops hover so it doesn't look clickable.
 */
export const disabledControlClass =
  'disabled:opacity-40 disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:pointer-events-none'

const SECONDARY_BASE = `inline-flex items-center gap-x-2 rounded-xl border border-btn-secondary-border bg-btn-secondary text-btn-secondary-text font-semibold transition-colors hover:border-btn-secondary-hover-border hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text ${focusRingClass}`

/** Quiet outline button (theme tokens): Back, Share, RSS, Copy, and similar secondary actions. */
export const secondaryButtonClass = `${SECONDARY_BASE} h-10 whitespace-nowrap px-4 text-sm`

/**
 * A secondary button with a quieter detail after its label (a file's type and size): on
 * narrow screens the detail wraps under the label rather than pushing past the card.
 */
export const secondaryButtonDetailClass = `${SECONDARY_BASE} min-h-10 flex-wrap px-4 py-2 text-left text-sm`

/** The quieter detail inside `secondaryButtonDetailClass`: the button's own colour, so it keeps its contrast on filled buttons. */
export const buttonDetailClass = 'font-normal opacity-90'

/** A square secondary button holding only an icon (with an aria-label), e.g. the dress-up's Full screen. */
export const secondaryIconButtonClass = `${SECONDARY_BASE} h-9 w-9 justify-center`

/** Compact secondary button for tight spaces such as header trays. */
export const secondaryButtonSmClass = `${SECONDARY_BASE} h-8 whitespace-nowrap px-3 text-xs`

/** Full-size gradient call to action, for hero CTAs ("Get in touch"). */
export const ctaButtonClass = `gradient-btn ${focusRingClass}`

/** Filled call-to-action button (theme tokens), e.g. "Read on Medium": the compact gradient CTA. */
export const primaryButtonClass = `gradient-btn gradient-btn-compact whitespace-nowrap ${focusRingClass}`

/** Link colors alone, for building a link style; on its own it has no focus ring. */
export const linkColorClass = 'text-link hover:text-link-hover'

/** A link inside a sentence: underlined so it reads as a link without relying on color. */
export const inlineLinkClass = `rounded-sm ${linkColorClass} font-semibold underline underline-offset-2 ${focusRingClass}`

/** Trailing text link with an arrow ("More about me →", "How it works"). */
export const textLinkClass = `inline-flex items-center gap-2 rounded-sm ${linkColorClass} font-semibold group ${focusRingClass}`

/** A link in a list of links (sidebar "Related" lists, PR numbers): no underline, medium weight. */
export const listLinkClass = `rounded-sm ${linkColorClass} font-medium ${focusRingClass}`

/** The arrow text link at card-footer size ("Learn more →", "Open project →"). */
export const textLinkSmClass = `${textLinkClass} text-sm`

/** A button that looks like a link ("Clear", "Show as table", "+3 more"), 32px tall so it's easy to tap. */
export const textButtonClass = `inline-flex min-h-8 items-center rounded-sm ${linkColorClass} font-semibold ${focusRingClass}`

/** Focus for text fields and selects: an accent border and a soft ring (no offset outline, which clicks would also show). */
export const fieldFocusClass = 'focus:outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/30'

const TEXT_FIELD_BASE = `w-full border border-border bg-bg-secondary text-sm text-text-primary placeholder:text-text-secondary/70 aria-invalid:border-accent-orange ${fieldFocusClass}`

/** A text box (list filters, the holiday card's name field). */
export const textFieldClass = `h-10 rounded-md px-3 py-2 ${TEXT_FIELD_BASE}`

/** A compact text box inside a card (V2ME entries). */
export const textFieldSmClass = `rounded-sm px-2 py-1 ${TEXT_FIELD_BASE}`

/** Square 36px icon button in the site header (star settings, theme menu, mobile menu). Add a text color. */
export const headerIconButtonClass = `relative w-9 h-9 flex items-center justify-center rounded-sm hover:bg-bg-secondary transition-colors ${focusRingClass}`

const TOGGLE_SIZE = {
  md: 'px-3 py-1 text-xs tracking-wide',
  sm: 'px-2 py-0.5 text-[0.7rem]',
} as const
export type ToggleSize = keyof typeof TOGGLE_SIZE

/**
 * A pressable toggle (aria-pressed): one segment of a SegmentedControl, or a
 * standalone on/off chip. At least 32px tall so it's an easy tap target.
 */
export const toggleButtonClass = (pressed: boolean, size: ToggleSize = 'md') =>
  `inline-flex min-h-8 items-center justify-center rounded font-semibold transition-colors ${focusRingClass} ${TOGGLE_SIZE[size]} ${
    pressed ? 'bg-toggle-on text-toggle-on-text' : 'text-toggle-idle-text hover:text-toggle-hover-text'
  }`
