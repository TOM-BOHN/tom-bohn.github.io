/**
 * Format a content date (usually `YYYY-MM-DD` from frontmatter or JSON) for
 * display.
 *
 * `new Date('2026-02-28')` is parsed as midnight UTC, so formatting it in a
 * US time zone shows the previous day. Formatting in UTC keeps the calendar
 * date exactly as written, whatever time zone the build or browser is in.
 */
export function formatContentDate(
  value: string,
  style: 'long' | 'short' = 'long'
): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: style,
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/** "Oct 2023" from `YYYY-MM` or `YYYY-MM-DD` (UTC, like formatContentDate). */
export function formatContentMonth(value?: string): string | undefined {
  if (!value) return undefined
  const normalized = /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value
  const parsed = new Date(normalized)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' })
}

/**
 * "Oct 2023 – Present", "Aug 2026 – Nov 2026", or undefined when there's no start.
 * A span from January to December (`2024-01` to `2025-12`) reads as whole years:
 * "2024 – 2025", or "2024" within one year.
 */
export function formatPeriod(start?: string, end?: string): string | undefined {
  if (!start) return undefined
  if (end && /^\d{4}-01$/.test(start) && /^\d{4}-12$/.test(end)) {
    const [from, to] = [start.slice(0, 4), end.slice(0, 4)]
    return from === to ? from : `${from} – ${to}`
  }
  if (end && formatContentMonth(end) === formatContentMonth(start)) return formatContentMonth(start)
  return `${formatContentMonth(start)} – ${end ? formatContentMonth(end) : 'Present'}`
}
