import { DataSet, RegExpMatcher, englishDataset, englishRecommendedTransformers, parseRawPattern } from 'obscenity'
import greetings from '@/data/greetings.json'
import { fillCopy } from '@/lib/greetingModel'
import { GREETING_PATH } from '@/lib/nav'
import { URL_STATE_KEYS } from '@/lib/urlState'

/**
 * The holiday card's `?to=` name: what passes as a name, and the card's link
 * for one. Its own module because the profanity list is big: only the card
 * imports it (the layout's scene code imports lib/greetingModel.ts). Spec:
 * docs/specs/greeting-card.md.
 */

/** Query key for the recipient's name: `/greetings/?to=Sarah`. */
export const RECIPIENT_PARAM = URL_STATE_KEYS.to

/** The name rules and word lists, in data/greetings.json so they're edited without code. */
const NAMES = greetings.names

export const RECIPIENT_MAX_LENGTH = NAMES.maxLength
export const RECIPIENT_MAX_WORDS = NAMES.maxWords

/** What the name field says when a name doesn't pass, built from the same rules. */
export const RECIPIENT_RULES = fillCopy(greetings.copy.send.rules, { maxWords: NAMES.maxWords })

/** One word of a name: a letter, then letters and the marks names use inside a word (O’Brien, Anne-Marie, Dr.). */
const WORD = /^\p{L}[\p{L}\p{M}'’.\-]*$/u

/**
 * Profanity, slurs and their disguises (f*ck, sh1t, spaced-out letters), from
 * the obscenity library's English list, plus the card's own `blockedWords`:
 * words that turn a name into a message. `allowedNames` are real names the
 * list flags by mistake.
 */
function nameDataset() {
  const built = NAMES.blockedWords
    .reduce(
      (dataset, word) => dataset.addPhrase((phrase) => phrase.setMetadata({ originalWord: word }).addPattern(parseRawPattern(`|${word}|`))),
      new DataSet<{ originalWord: string }>().addAll(englishDataset),
    )
    .build()
  return { ...built, whitelistedTerms: [...(built.whitelistedTerms ?? []), ...NAMES.allowedNames] }
}

const matcher = new RegExpMatcher({ ...nameDataset(), ...englishRecommendedTransformers })

/**
 * The name to greet, or null (the generic wording) unless it reads like a
 * name: at most `maxLength` characters and `maxWords` words, each starting
 * with a letter (a lone `&` joins two: "Sam & Alex"), and nothing on the
 * blocked lists. The name is shown as text, never as markup.
 */
export function readRecipient(raw: string | null): string | null {
  const name = raw?.normalize('NFC').replace(/\s+/g, ' ').trim() ?? ''
  if (!name || name.length > NAMES.maxLength) return null
  const words = name.split(' ')
  if (words.length > NAMES.maxWords) return null
  const looksLikeAName = words.every((word, i) => WORD.test(word) || (word === '&' && i > 0 && i < words.length - 1))
  return looksLikeAName && !matcher.hasMatch(name) ? name : null
}

/** The card's link, for a name or for everyone, plus any `look` keys (lookParams in lib/sceneModel.ts: the sender's outfit). */
export function greetingUrl(origin: string, name?: string | null, look: Record<string, string> = {}): string {
  const recipient = readRecipient(name ?? null)
  const params = new URLSearchParams({ ...(recipient ? { [RECIPIENT_PARAM]: recipient } : {}), ...look })
  const query = params.toString() ? `?${params}` : ''
  return `${origin.replace(/\/$/, '')}${GREETING_PATH}${query}`
}
