/**
 * Unit tests for lib/photoAccessoryModel.ts (one beard and one eyewear).
 * Run: `npm test`.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  ACCESSORY_IDS,
  ACCESSORY_PLACEMENT,
  ACCESSORY_SLOTS,
  accessoriesIn,
  parseAccessories,
  serializeAccessories,
  toggleAccessory,
} from '../photoAccessoryModel'

describe('photo accessories', () => {
  it('puts one on and takes it off', () => {
    assert.deepEqual(toggleAccessory([], 'glasses'), ['glasses'])
    assert.deepEqual(toggleAccessory(['glasses'], 'glasses'), [])
  })

  it('swaps within a slot and keeps the other slot', () => {
    assert.deepEqual(toggleAccessory(['glasses', 'santa-beard'], 'monocle'), ['santa-beard', 'monocle'])
    assert.deepEqual(toggleAccessory(['santa-beard', 'goggles'], 'viking'), ['viking', 'goggles'])
    assert.deepEqual(toggleAccessory(['goatee', 'star-shades'], 'glasses'), ['goatee', 'glasses'])
  })

  it('parses saved and linked lists: known ids, one per slot, picker order', () => {
    assert.deepEqual(parseAccessories('monocle,santa-beard'), ['santa-beard', 'monocle'])
    assert.deepEqual(parseAccessories('glasses,goggles'), ['glasses'])
    assert.deepEqual(parseAccessories('cape, mustache'), ['mustache'])
    assert.deepEqual(parseAccessories('cape'), [])
    assert.deepEqual(parseAccessories(null), [])
  })

  it('serializes to null when nothing is worn', () => {
    assert.equal(serializeAccessories([]), null)
    assert.equal(serializeAccessories(['monocle', 'santa-beard']), 'santa-beard,monocle')
  })

  it('keeps the rows the same length (nine beards, nine eyewear and extras)', () => {
    const lengths = ACCESSORY_SLOTS.map((slot) => accessoriesIn(slot.id).length)
    assert.deepEqual(lengths, [9, 9])
  })

  it('swaps between the new beards and keeps the disguise', () => {
    assert.deepEqual(toggleAccessory(['wizard', 'disguise'], 'pirate'), ['pirate', 'disguise'])
  })

  it('places every accessory', () => {
    for (const id of ACCESSORY_IDS) assert.ok(ACCESSORY_PLACEMENT[id], id)
  })
})
