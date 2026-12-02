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
