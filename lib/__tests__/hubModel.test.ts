import assert from 'node:assert/strict'
import { it } from 'node:test'
import { summarizeLearning, type LearningGoal } from '../hubModel'

const goal = (completed: boolean, targetDate?: string): LearningGoal => ({ id: 'g', title: 'G', completed, targetDate })
const badge = { src: '/a.png', alt: 'A' }

it('counts badges, programs and goals, and names the one goal year', () => {
  const accomplished = [{ id: 'a', title: 'A', badgeImages: [badge, badge] }, { id: 'b', title: 'B', badgeImages: [] }]
  assert.deepEqual(summarizeLearning({ accomplished, planning: [goal(true, '2027-Q3'), goal(false, '2027'), goal(false)] }), {
    badgeCount: 2, programCount: 2, goalsDone: 1, goalCount: 3, goalYear: '2027', goalPeriod: '2027', goalsTitle: '2027 goals',
  })
})

it('says "this year" when goals span years or carry no date', () => {
  for (const planning of [[], [goal(false)], [goal(true, '2026'), goal(false, '2027')]]) {
    assert.equal(summarizeLearning({ accomplished: [], planning }).goalsTitle, 'This year’s goals')
  }
})
