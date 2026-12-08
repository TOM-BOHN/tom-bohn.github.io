/**
 * Unit tests for lib/bannerDismiss.ts (10s budget, pause/resume).
 * Run: `npm run test:url-state`
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createBannerDismissTimer } from '../bannerDismiss'
import { shareMessages } from '../shareMessages'

describe('shareMessages.dismissMs', () => {
  it('is 10 seconds and editable in config', () => {
    assert.equal(shareMessages.dismissMs, 10000)
  })
})

describe('createBannerDismissTimer', () => {
  it('fires after dismissMs when not paused', () => {
    let now = 0
    const calls: number[] = []
    let handle = 0
    const timers = new Map<number, { fn: () => void; at: number }>()

    const timer = createBannerDismissTimer({
      dismissMs: shareMessages.dismissMs,
      onDismiss: () => calls.push(now),
      now: () => now,
      setTimer: (fn, ms) => {
        handle += 1
        timers.set(handle, { fn, at: now + ms })
        return handle
      },
      clearTimer: (id) => {
        timers.delete(id)
      },
    })

    timer.start()
    assert.equal(timers.size, 1)

    now = 10000
    for (const entry of [...timers.values()]) {
      if (entry.at <= now) {
        timers.clear()
        entry.fn()
      }
    }
    assert.deepEqual(calls, [10000])
  })

  it('pauses on hold and resumes with the remaining time', () => {
    let now = 0
    let dismissed = false
    let handle = 0
    const timers = new Map<number, { fn: () => void; at: number }>()

    const timer = createBannerDismissTimer({
      dismissMs: 10000,
      onDismiss: () => {
        dismissed = true
      },
      now: () => now,
      setTimer: (fn, ms) => {
        handle += 1
        timers.set(handle, { fn, at: now + ms })
        return handle
      },
      clearTimer: (id) => {
        timers.delete(id)
      },
    })

    timer.start()
    now = 4000
    timer.pause()
    assert.equal(timer.isPaused(), true)
    assert.equal(timer.getRemaining(), 6000)
    assert.equal(timers.size, 0)

    now = 50000
    assert.equal(dismissed, false)

    timer.resume()
    assert.equal(timer.isPaused(), false)
    assert.equal(timers.size, 1)
    const scheduled = [...timers.values()][0]
    assert.equal(scheduled.at, now + 6000)

    now = scheduled.at
    scheduled.fn()
    timers.clear()
    assert.equal(dismissed, true)
  })

  it('does not auto-dismiss when dismissMs is 0 (manual only)', () => {
    let dismissed = false
    const timer = createBannerDismissTimer({
      dismissMs: 0,
      onDismiss: () => {
        dismissed = true
      },
      setTimer: () => {
        throw new Error('should not schedule')
      },
      clearTimer: () => {},
    })
    timer.start()
    assert.equal(dismissed, false)
    assert.equal(timer.getRemaining(), 0)
  })
})
