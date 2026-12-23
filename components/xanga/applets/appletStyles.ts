// Shared text styles for the Xanga sidebar applets.

// Link: theme link color, underline, link-hover color on hover/focus; padded to a 24px tap target.
export const APPLET_LINK_CLASS = 'inline-block py-1 text-link underline underline-offset-2 hover:text-link-hover focus-visible:text-link-hover'

/** An applet's body text and status lines ("Loading…", plain error messages). */
export const APPLET_TEXT_CLASS = 'text-sm text-text-secondary'

/** The one wording for an applet whose data didn't load (the details go to the console). */
export const couldNotLoad = (what: string) => `Couldn’t load ${what} right now.`

/** A small caps label over a block of applet content ("About", a show's name). */
export const APPLET_LABEL_CLASS = 'text-xs font-bold tracking-widest uppercase text-text-primary'

/** The fine print at the bottom of an applet ("Updated: …", "Real hits"). */
export const APPLET_NOTE_CLASS = 'text-[11px] text-text-secondary'
