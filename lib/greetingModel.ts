import greetings from '@/data/greetings.json'
import { isPartyLightId } from '@/lib/discoPartyModel'
import { GREETING_PATH } from '@/lib/nav'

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
  pageDescription: greetings.pageDescription,
  /** Every other word on the card: buttons, headings, hints. */
  copy: greetings.copy,
  /** Party lights that come on when the card opens (Winter's ids). */
  openLights: greetings.openLights.filter(isPartyLightId),
  /** Pages the card suggests next: the nav's label (lib/nav.ts) and a hint written for the card, about the same length each. */
  explore: greetings.explore,
  /** Video-call backgrounds of the winter sky, captured by `npm run greetings:backgrounds` (which writes to these hrefs): a still picture and a video loop. */
  backgrounds: greetings.backgrounds,
  /** The link preview: the opened card, captured by `npm run greetings:og`. */
  ogImage: {
    url: '/images/greetings/og.png',
    width: 1200,
    height: 630,
    alt: `A holiday card from Tom Bohn, ${greetings.year}`,
  },
}

/** A copy template with its `{placeholders}` filled in. */
export const fillCopy = (template: string, values: Readonly<Record<string, string | number>>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))

/** "A card for Sarah" or "A card for you" */
export const envelopeTitle = (name: string | null) =>
  name ? fillCopy(GREETING.copy.envelope.titleFor, { name }) : GREETING.copy.envelope.titleForAnyone

/** "Happy holidays, Sarah!" or "Happy holidays!" */
export const greetingHeadline = (name: string | null) => `${GREETING.headline}${name ? `, ${name}` : ''}!`
