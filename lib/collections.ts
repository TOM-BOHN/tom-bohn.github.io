/**
 * Groups items by a key, keeping the order in which each key first appears
 * and the items' order within a group (so sorted input gives sorted groups).
 * Client-safe.
 */
export function groupBy<T>(items: readonly T[], keyOf: (item: T) => string): { key: string; items: T[] }[] {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const key = keyOf(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return [...groups].map(([key, grouped]) => ({ key, items: grouped }))
}

/** Sort comparator: newest first by a sortable string key (ISO dates, `YYYY-MM`). Client-safe. */
export const newestFirst =
  <T>(keyOf: (item: T) => string) =>
  (a: T, b: T): number =>
    keyOf(a) < keyOf(b) ? 1 : -1

/** How many items carry each keyword (an item's repeats count once). Client-safe. */
export function countKeywords<T>(items: readonly T[], keywordsOf: (item: T) => readonly string[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of items) for (const keyword of new Set(keywordsOf(item))) counts.set(keyword, (counts.get(keyword) || 0) + 1)
  return counts
}
