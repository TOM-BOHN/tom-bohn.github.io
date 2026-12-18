/** "1 page", "3 pages": a count with its noun, plural unless the count is 1. */
export function plural(count: number, word: string, pluralWord = `${word}s`): string {
  return `${count} ${count === 1 ? word : pluralWord}`
}

const MARKUP_ESCAPES: Record<string, string> = { '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }

/** Escape text for HTML or XML, in element text or a quoted attribute. */
export const escapeMarkup = (value: string) => value.replace(/[<>&'"]/g, (char) => MARKUP_ESCAPES[char])

/** Screen-reader hint for links that open a new tab (rendered by `NewTabHint` and in generated HTML). */
export const NEW_TAB_LABEL = ' (opens in a new tab)'

const SCRIPT_ESCAPES: Readonly<Record<string, string>> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
}

/** JSON safe to put inside an inline <script>: nothing in it can close the tag or break the line. */
export const scriptJson = (value: unknown) => JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (char) => SCRIPT_ESCAPES[char])
