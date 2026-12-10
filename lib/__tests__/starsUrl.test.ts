/**
 * Unit tests for lib/starsUrl.ts. Run: `npm run test:url-state`
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { DEFAULT_STARS, MAX_STARS } from '../starfieldModel'
import { decodeStars, encodeStars, resolveShareStars, starsShareFields } from '../starsUrl'

describe('starsUrl', () => {
  it('round-trips slider packs', () => {
    const raw = encodeStars(MAX_STARS)
    assert.deepEqual(decodeStars(raw), MAX_STARS)
  })

  it('rejects a pack with the wrong length', () => {
    assert.equal(decodeStars('1,2,3'), null)
  })

  it('resolveShareStars prefers raw pack, then preset, then disco → max', () => {
    assert.deepEqual(resolveShareStars({ disco: true }), MAX_STARS)
    assert.deepEqual(resolveShareStars({ preset: 'medium' })?.brightness, 1.25)
    assert.equal(resolveShareStars({ stars: 'nope' }), null)
  })

  it('starsShareFields names the preset when one matches, Default included', () => {
    assert.deepEqual(starsShareFields(DEFAULT_STARS), { preset: 'default' })
    assert.deepEqual(starsShareFields(MAX_STARS), { stars: encodeStars(MAX_STARS) })
  })
})
