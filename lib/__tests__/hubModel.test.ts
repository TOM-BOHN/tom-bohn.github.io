import assert from 'node:assert/strict'
import { it } from 'node:test'
import { countCertifications, goalsByYear, type LearningGoal } from '../hubModel'

const goal = (completed: boolean, targetDate?: string): LearningGoal => ({ id: 'g', title: 'G', completed, targetDate })
const badge = { src: '/a.png', alt: 'A' }

it('counts badges and programs', () => {
  const accomplished = [{ id: 'a', title: 'A', badgeImages: [badge, badge] }, { id: 'b', title: 'B', badgeImages: [] }]
  assert.deepEqual(countCertifications(accomplished), { badgeCount: 2, programCount: 2 })
})

it('groups goals by target year, newest first and undated last', () => {
  const years = goalsByYear([goal(false), goal(true, '2026-Q1'), goal(false, '2027-Q3'), goal(false, '2026'), goal(true, '2027')])
  assert.deepEqual(
    years.map(({ year, title, goals, doneCount }) => [year, title, goals.length, doneCount]),
    [['2027', '2027 goals', 2, 1], ['2026', '2026 goals', 2, 1], [undefined, 'Undated goals', 1, 0]],
  )
  assert.deepEqual(goalsByYear([]), [])
})
