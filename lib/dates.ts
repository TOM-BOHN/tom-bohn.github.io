/** `value` as a US-style date ("Dec 4, 2026" with a short month), or undefined when it doesn't parse. */
function usDate(value: string, options: Intl.DateTimeFormatOptions): string | undefined {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return undefined
  return parsed.toLocaleDateString('en-US', { year: 'numeric', day: 'numeric', ...options })
}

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
  return usDate(value, { month: style, timeZone: 'UTC' }) ?? value
}

/** "Oct 2023" from `YYYY-MM` or `YYYY-MM-DD` (UTC, like formatContentDate). */
export function formatContentMonth(value?: string): string | undefined {
  if (!value) return undefined
  const normalized = /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value
  const parsed = new Date(normalized)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' })
}

const YEAR_ONLY = /^\d{4}$/

/**
 * "Oct 2023 – Present", "Aug 2026 – Nov 2026", or undefined when there's no start.
 * Year-precision dates (`'2024'`) read as years: "2024", "2024 – 2026", or
 * "2026 – Present". So does a span from January to December (`2024-01` to `2025-12`).
 */
export function formatPeriod(start?: string, end?: string): string | undefined {
  if (!start) return undefined
  const yearOnly = YEAR_ONLY.test(start) || (end !== undefined && YEAR_ONLY.test(end))
  if (yearOnly || (end && /^\d{4}-01$/.test(start) && /^\d{4}-12$/.test(end))) {
    const [from, to] = [start.slice(0, 4), end ? end.slice(0, 4) : 'Present']
    return from === to ? from : `${from} – ${to}`
  }
  if (end && formatContentMonth(end) === formatContentMonth(start)) return formatContentMonth(start)
  return `${formatContentMonth(start)} – ${end ? formatContentMonth(end) : 'Present'}`
}

/**
 * A compact day range in UTC, like formatContentDate: "Dec 2, 2026",
 * "Dec 2 – 3, 2026", "Aug 3 – Oct 8, 2026", or "Dec 30, 2026 – Jan 2, 2027".
 */
export function formatDateRange(from: string, to?: string): string {
  const start = new Date(from)
  const end = new Date(to ?? from)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return to ? `${from} – ${to}` : from
  const part = (date: Date, options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString('en-US', { ...options, timeZone: 'UTC' })
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear()
  const sameMonth = sameYear && start.getUTCMonth() === end.getUTCMonth()
  if (sameMonth && start.getUTCDate() === end.getUTCDate()) return formatContentDate(from, 'short')
  if (sameMonth) return `${part(start, { month: 'short', day: 'numeric' })} – ${end.getUTCDate()}, ${end.getUTCFullYear()}`
  if (sameYear) return `${part(start, { month: 'short', day: 'numeric' })} – ${formatContentDate(to as string, 'short')}`
  return `${formatContentDate(from, 'short')} – ${formatContentDate(to as string, 'short')}`
}

/** One day in milliseconds. */
export const DAY_MS = 24 * 3600 * 1000

/** `YYYY-MM-DD` plus `days` (UTC, like formatContentDate). */
export function addDaysIso(date: string, days: number): string {
  return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10)
}

/**
 * A moment (an ISO or RFC 822 timestamp, such as a podcast's pubDate) as a
 * short US date in the visitor's time zone: "Dec 4, 2026". Undefined when
 * there's no value or it doesn't parse.
 */
export function formatTimestamp(value?: string): string | undefined {
  return value ? usDate(value, { month: 'short' }) : undefined
}
