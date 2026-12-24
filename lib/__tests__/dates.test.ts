/** Content dates show the day as written, in any time zone. */
import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { addDaysIso, formatContentDate, formatContentMonth, formatDateRange, formatPeriod, formatTimestamp } from '../dates'

const zone = process.env.TZ
afterEach(() => {
  if (zone === undefined) delete process.env.TZ
  else process.env.TZ = zone
})

describe('content dates', () => {
  it('keep the calendar day west and east of UTC', () => {
    for (const tz of ['America/Los_Angeles', 'UTC', 'Pacific/Auckland']) {
      process.env.TZ = tz
      assert.equal(formatContentDate('2026-03-01'), 'March 1, 2026', tz)
      assert.equal(formatContentDate('2026-03-01', 'short'), 'Mar 1, 2026', tz)
      assert.equal(formatContentMonth('2026-03'), 'Mar 2026', tz)
      assert.equal(formatDateRange('2026-03-01', '2026-03-02'), 'Mar 1 – 2, 2026', tz)
    }
  })

  it('show text that is not a date as written', () => {
    assert.equal(formatContentDate('soon'), 'soon')
    assert.equal(formatContentMonth('soon'), 'soon')
    assert.equal(formatContentMonth(), undefined)
    assert.equal(formatDateRange('soon', 'later'), 'soon – later')
  })
})

it('formatPeriod reads months, years and open ends', () => {
  const cases: [string | undefined, string | undefined, string | undefined][] = [
    [undefined, '2026-01', undefined],
    ['2023-10', undefined, 'Oct 2023 – Present'],
    ['2026-08', '2026-11', 'Aug 2026 – Nov 2026'],
    ['2026-08', '2026-08', 'Aug 2026'],
    ['2024', undefined, '2024 – Present'],
    ['2024', '2024', '2024'],
    ['2024-01', '2025-12', '2024 – 2025'],
  ]
  for (const [start, end, expected] of cases) assert.equal(formatPeriod(start, end), expected)
})

it('formatDateRange shortens what the two dates share', () => {
  assert.equal(formatDateRange('2026-12-02'), 'Dec 2, 2026')
  assert.equal(formatDateRange('2026-12-02', '2026-12-02'), 'Dec 2, 2026')
  assert.equal(formatDateRange('2026-08-03', '2026-10-08'), 'Aug 3 – Oct 8, 2026')
  assert.equal(formatDateRange('2026-12-30', '2027-01-02'), 'Dec 30, 2026 – Jan 2, 2027')
})

it('addDaysIso crosses months, leap days and clock changes', () => {
  assert.equal(addDaysIso('2028-02-28', 1), '2028-02-29')
  assert.equal(addDaysIso('2026-12-31', 1), '2027-01-01')
  assert.equal(addDaysIso('2026-03-08', 1), '2026-03-09')
  assert.equal(addDaysIso('2026-03-01', -1), '2026-02-28')
})

it('formatTimestamp uses the visitor’s time zone', () => {
  process.env.TZ = 'America/Chicago'
  assert.equal(formatTimestamp('2026-12-05T02:00:00Z'), 'Dec 4, 2026')
  assert.equal(formatTimestamp('not a date'), undefined)
  assert.equal(formatTimestamp(), undefined)
})
