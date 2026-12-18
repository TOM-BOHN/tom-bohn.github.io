/**
 * Unit tests for lib/photoAccessoryModel.ts (one accessory per face slot).
 * Run: `npm test`.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  ACCESSORY_IDS,
  ACCESSORY_PLACEMENT,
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
    assert.deepEqual(toggleAccessory(['glasses', 'beard'], 'monocle'), ['beard', 'monocle'])
    assert.deepEqual(toggleAccessory(['beard', 'goggles'], 'mustache'), ['mustache', 'goggles'])
  })

  it('parses saved and linked lists: known ids, one per slot, picker order', () => {
    assert.deepEqual(parseAccessories('monocle,beard'), ['beard', 'monocle'])
    assert.deepEqual(parseAccessories('glasses,goggles'), ['glasses'])
    assert.deepEqual(parseAccessories('cape, mustache'), ['mustache'])
    assert.deepEqual(parseAccessories('cape'), [])
    assert.deepEqual(parseAccessories(null), [])
  })

  it('serializes to null when nothing is worn', () => {
    assert.equal(serializeAccessories([]), null)
    assert.equal(serializeAccessories(['monocle', 'beard']), 'beard,monocle')
  })

  it('places every accessory', () => {
    for (const id of ACCESSORY_IDS) assert.ok(ACCESSORY_PLACEMENT[id], id)
  })
})
