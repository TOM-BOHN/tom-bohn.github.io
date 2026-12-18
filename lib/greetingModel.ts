import greetings from '@/data/greetings.json'
import { isPartyLightId } from '@/lib/discoPartyModel'
import { GREETING_PATH } from '@/lib/nav'
import { isWinterHatId } from '@/lib/winterHatModel'

/**
 * The holiday card at /greetings/: its words and setup (data/greetings.json).
 * The `?to=` name is screened in lib/greetingName.ts, apart from this, so the
 * profanity list loads only on the card. Client-safe (no React, no DOM). Spec:
 * docs/specs/greeting-card.md.
 */

export { GREETING_PATH }

export const GREETING_OPENED_KEY = 'greeting-opened'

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
  /** Pages the card suggests next: the nav's label (lib/nav.ts) and a hint written for the card, about the same length each. */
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
