// Small text helpers shared by the Medium sync script and its HTML converter.

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
}

function decodeHtmlEntities(text) {
  if (!text) return ''
  return text
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&([a-z]+);/g, (match, name) => NAMED_ENTITIES[name] ?? match)
    .replace(/ /g, ' ')
}

function normalizeWhitespace(text) {
  return String(text || '').replace(/\s+/g, ' ').trim()
}

/** Normalize a string for loose comparisons (quotes, dashes, case). */
function looseKey(text) {
  return normalizeWhitespace(text)
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Trim text to at most `maxChars`, preferring to end on a whole sentence.
 * Falls back to a word boundary with an ellipsis only when the first
 * sentence alone is longer than the limit.
 */
function truncateAtSentence(value, maxChars) {
  const text = normalizeWhitespace(value)
  if (text.length <= maxChars) return text

  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*(\s|$)/g) || []
  let out = ''
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > maxChars) break
    out += sentence
  }
  if (out.trim().length >= Math.min(80, maxChars / 2)) return out.trim()

  const slice = text.slice(0, maxChars + 1)
  const lastSpace = slice.lastIndexOf(' ')
  return `${(lastSpace > 0 ? slice.slice(0, lastSpace) : slice.slice(0, maxChars)).replace(/[,;:\s]+$/, '')}…`
}

function countWords(text) {
  return normalizeWhitespace(text).split(' ').filter(Boolean).length
}

const { wordsPerMinute } = require('../../lib/blogVocab.json')

/** Words → a "X min read" estimate (at least 1); same rule as readingMinutes in lib/blogModel.ts. */
function readingMinutes(words) {
  return Math.max(1, Math.round(words / wordsPerMinute))
}

module.exports = { decodeHtmlEntities, normalizeWhitespace, looseKey, truncateAtSentence, countWords, readingMinutes }
