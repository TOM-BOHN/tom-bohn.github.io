import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { PULL_MAX, PULL_THRESHOLD, isStandaloneApp, pullArmed, pullDistance, pullProgress } from '../pullToRefresh'

describe('pull to refresh', () => {
  it('lags the finger, ignores upward moves and stops at the max', () => {
    assert.equal(pullDistance(-40), 0)
    assert.equal(pullDistance(40), 20)
    assert.equal(pullDistance(10_000), PULL_MAX)
  })

  it('reloads only after a real pull', () => {
    assert.equal(pullArmed(pullDistance(PULL_THRESHOLD)), false)
    assert.equal(pullArmed(pullDistance(PULL_THRESHOLD * 2)), true)
    assert.ok(PULL_MAX > PULL_THRESHOLD)
  })

  it('reports progress from 0 to 1', () => {
    assert.equal(pullProgress(0), 0)
    assert.equal(pullProgress(PULL_THRESHOLD / 2), 0.5)
    assert.equal(pullProgress(PULL_MAX), 1)
  })

  it('is off outside a browser', () => {
    assert.equal(isStandaloneApp(), false)
  })
})
