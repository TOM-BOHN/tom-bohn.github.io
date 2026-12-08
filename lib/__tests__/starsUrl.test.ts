/**
 * Unit tests for lib/starsUrl.ts. Run: `npm run test:url-state`
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { MAX_STARS, DEFAULT_STARS, isDisco } from '../starfieldModel'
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

  it('starsShareFields omits default preset and marks disco looks', () => {
    assert.deepEqual(starsShareFields(DEFAULT_STARS), { disco: false })
    assert.equal(isDisco(MAX_STARS), true)
    const maxShare = starsShareFields(MAX_STARS)
    assert.equal(maxShare.disco, true)
    // Max is not a named preset, so Share encodes a raw pack (or a preset if one matches).
    assert.ok(maxShare.stars != null || maxShare.preset != null)
  })
})
