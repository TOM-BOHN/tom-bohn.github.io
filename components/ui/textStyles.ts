/*
 * Shared text roles, so the same kind of text looks the same on every page.
 * Colors stay with the caller where they vary (an eyebrow is secondary text
 * in a sidebar, orange above a project title).
 */

/** The "⟩ TITLE" heading: a page's h1 (PageHeader) and its h2 sections (SectionHeading) share one scale. */
export const chevronTitleClass = 'text-2xl font-bold text-text-primary font-mono flex items-center gap-3'

/** Small monospace label above or beside content: sidebar card titles, chart captions, status lines. */
export const eyebrowClass = 'font-mono text-xs uppercase tracking-wider'
