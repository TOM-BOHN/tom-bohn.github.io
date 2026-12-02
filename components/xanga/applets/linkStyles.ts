// Shared link style for Xanga sidebar applets: theme link color, underline,
// link-hover color on hover/focus.
//
// Uses the CSS variables directly instead of `hover:text-accent-orange`: the
// Xanga theme's [class*="text-accent-orange"] substring rule in globals.css
// also matches the hover: variant and would make the link orange all the time.
export const APPLET_LINK_CLASS =
  'text-(--link) underline underline-offset-2 hover:text-(--link-hover) focus-visible:text-(--link-hover)'
