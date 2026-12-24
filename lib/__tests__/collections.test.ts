import assert from 'node:assert/strict'
import { it } from 'node:test'
import { countKeywords, groupBy, newestFirst } from '../collections'

it('groupBy keeps the order of first appearance and of the items', () => {
  assert.deepEqual(
    groupBy(['b1', 'a1', 'b2'], (item) => item[0]),
    [{ key: 'b', items: ['b1', 'b2'] }, { key: 'a', items: ['a1'] }],
  )
})

it('newestFirst sorts by a date key without changing the input', () => {
  const dates = ['2026-01', '2026-12', '2025-06']
  assert.deepEqual([...dates].sort(newestFirst((date) => date)), ['2026-12', '2026-01', '2025-06'])
  assert.equal(dates[0], '2026-01')
})

it('countKeywords counts an item once however often it repeats a keyword', () => {
  const counts = countKeywords([['SQL', 'SQL'], ['SQL', 'dbt'], []], (item) => item)
  assert.deepEqual([...counts], [['SQL', 2], ['dbt', 1]])
})
