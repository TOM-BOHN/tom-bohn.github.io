/** "1 page", "3 pages": a count with its noun, plural unless the count is 1. */
export function plural(count: number, word: string, pluralWord = `${word}s`): string {
  return `${count} ${count === 1 ? word : pluralWord}`
}
