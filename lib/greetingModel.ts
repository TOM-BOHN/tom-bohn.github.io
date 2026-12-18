import greetings from '@/data/greetings.json'
import { isPartyLightId } from '@/lib/discoPartyModel'
import { GREETING_PATH } from '@/lib/nav'
import { URL_STATE_KEYS } from '@/lib/urlState'
import { isWinterHatId } from '@/lib/winterHatModel'

/**
 * The holiday card at /greetings/: its words and setup (data/greetings.json)
 * and the optional `?to=` name. Client-safe (no React, no DOM). Spec:
 * docs/specs/greeting-card.md.
 */

export { GREETING_PATH }

/** Query key for the recipient's name: `/greetings/?to=Sarah`. */
export const RECIPIENT_PARAM = URL_STATE_KEYS.to

/** sessionStorage key: the card was opened in this tab, so a reload doesn't seal it again. */
export const GREETING_OPENED_KEY = 'greeting-opened'

export const RECIPIENT_MAX_LENGTH = 40

/** Letters (any language), spaces and the punctuation names use: ' ’ - . & , */
const RECIPIENT_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} '’\-.&,]*$/u

/** The name to greet, or null (generic wording) when it's missing, too long or not a plain name. */
export function readRecipient(raw: string | null): string | null {
  const name = raw?.replace(/\s+/g, ' ').trim() ?? ''
  if (!name || name.length > RECIPIENT_MAX_LENGTH) return null
  return RECIPIENT_PATTERN.test(name) ? name : null
}

/** The card's link, for a name or for everyone. */
export function greetingUrl(origin: string, name?: string | null): string {
  const recipient = readRecipient(name ?? null)
  const query = recipient ? `?${new URLSearchParams({ [RECIPIENT_PARAM]: recipient })}` : ''
  return `${origin.replace(/\/$/, '')}${GREETING_PATH}${query}`
}

export const GREETING = {
  year: greetings.year,
  eyebrow: greetings.eyebrow,
  headline: greetings.headline,
  message: greetings.message,
  signoff: greetings.signoff,
  /** The hat Tom wears when the card opens. */
  defaultHat: isWinterHatId(greetings.defaultHat) ? greetings.defaultHat : 'none',
  /** Party lights that come on when the card opens (Winter's ids). */
  openLights: greetings.openLights.filter(isPartyLightId),
  /** Pages the card suggests next, by href (blurbs from lib/nav.ts). */
  explore: greetings.explore,
  /** The link preview: the opened card, captured by `npm run greetings:og`. */
  ogImage: {
    url: '/images/greetings/og.png',
    width: 1200,
    height: 630,
    alt: `A holiday card from Tom Bohn, ${greetings.year}`,
  },
}

/** "Happy holidays, Sarah!" or "Happy holidays!" */
export const greetingHeadline = (name: string | null) => `${GREETING.headline}${name ? `, ${name}` : ''}!`
