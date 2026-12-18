/**
 * Unit tests for the bio-picture dress-up: accessories (one per row), quick
 * outfits, and fitting the drawings to a face. Run: `npm test`.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { FACE_FIT, PHOTO_FACE, REFERENCE_FACE, faceFit, fitPoint, type FaceLandmarks } from '../faceModel'
import { QUICK_OUTFITS, isWearing } from '../outfitModel'
import { neckFront, shirtGeom, shoulderY } from '../shirtModel'
import {
  ACCESSORY_SLOTS,
  FACE_ART_PLACEMENT,
  accessoriesIn,
  normalizeAccessories,
  parseAccessories,
  serializeAccessories,
  toggleAccessory,
  wornFaceArt,
  shirtOf,
  wornShirt,
} from '../photoAccessoryModel'
import { WINTER_HATS } from '../winterHatModel'

describe('photo accessories', () => {
  it('puts one on and takes it off', () => {
    assert.deepEqual(toggleAccessory([], 'glasses'), ['glasses'])
    assert.deepEqual(toggleAccessory(['glasses'], 'glasses'), [])
  })

  it('swaps within a row and keeps the other rows', () => {
    assert.deepEqual(toggleAccessory(['glasses', 'santa-beard'], 'monocle'), ['santa-beard', 'monocle'])
    assert.deepEqual(toggleAccessory(['santa-beard', 'goggles', 'elf-tunic'], 'viking'), ['viking', 'goggles', 'elf-tunic'])
    assert.deepEqual(toggleAccessory(['elf-tunic'], 'santa-suit'), ['santa-suit'])
  })

  it('parses saved and linked lists: known ids, one per row, picker order', () => {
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

  it('keeps every row the same length: eleven hats, eyewear, beards and shirts', () => {
    assert.equal(WINTER_HATS.length, 11)
    for (const slot of ACCESSORY_SLOTS) assert.equal(accessoriesIn(slot.id).length, 11, slot.id)
  })

  it('gives every shirt a drawing of its own', () => {
    const styles = accessoriesIn('shirt').map((a) => shirtOf(a.id))
    assert.ok(styles.every(Boolean))
    assert.equal(new Set(styles).size, styles.length)
  })

  it('lists the rows top to bottom as on the face', () => {
    assert.deepEqual(ACCESSORY_SLOTS.map((slot) => slot.id), ['eyewear', 'beard', 'shirt'])
  })

  it('layers beards under eyewear, whatever order they were picked in', () => {
    assert.deepEqual(wornFaceArt(['monocle', 'pirate']), ['pirate', 'monocle'])
  })

  it('separates shirts from face drawings', () => {
    assert.equal(wornShirt(['viking', 'winter-sweater']), 'winter')
    assert.equal(wornShirt(['viking']), null)
    assert.deepEqual(wornFaceArt(['viking', 'goggles', 'winter-sweater']), ['viking', 'goggles'])
  })

  it('places every face drawing, the hats’ face parts included', () => {
    const faceIds = [
      ...ACCESSORY_SLOTS.flatMap((slot) => accessoriesIn(slot.id)).flatMap((a) => wornFaceArt([a.id])),
      ...WINTER_HATS.flatMap((hat) => ('face' in hat ? [hat.face] : [])),
    ]
    for (const id of faceIds) assert.ok(FACE_ART_PLACEMENT[id], id)
  })
})

describe('quick outfits', () => {
  it('each sets a hat and at most one per row', () => {
    for (const outfit of QUICK_OUTFITS) {
      assert.deepEqual(normalizeAccessories(outfit.accessories).length, outfit.accessories.length, outfit.id)
    }
  })

  it('dresses every outfit but None in a hat and a shirt', () => {
    for (const outfit of QUICK_OUTFITS.filter((o) => o.id !== 'none')) {
      assert.notEqual(outfit.hat, 'none', outfit.id)
      assert.ok(wornShirt(outfit.accessories), outfit.id)
    }
  })

  it('draws each tile from a part the outfit wears', () => {
    assert.equal(new Set(QUICK_OUTFITS.map((o) => o.id)).size, QUICK_OUTFITS.length)
    for (const outfit of QUICK_OUTFITS) {
      const shown = outfit.icon === 'hat' ? outfit.hat !== 'none' || outfit.id === 'none' : (outfit.accessories as readonly string[]).includes(outfit.icon)
      assert.ok(shown, outfit.id)
    }
  })

  it('shows pressed only for the exact look', () => {
    const santa = QUICK_OUTFITS.find((o) => o.id === 'santa')!
    assert.ok(isWearing(santa, 'santa', normalizeAccessories(santa.accessories)))
    assert.ok(!isWearing(santa, 'elf', normalizeAccessories(santa.accessories)))
    assert.ok(!isWearing(santa, 'santa', ['santa-beard']))
  })
})

describe('face fit', () => {
  it('is the identity while the photo is the reference face', () => {
    assert.deepEqual(fitPoint({ x: 40, y: 60 }, faceFit(REFERENCE_FACE, REFERENCE_FACE)), { x: 40, y: 60 })
    assert.ok(Math.abs(FACE_FIT.sx - 1) < 1e-9 && Math.abs(FACE_FIT.sy - 1) < 1e-9)
  })

  it('moves the eyes and chin onto a new face', () => {
    const move = (p: { x: number; y: number }) => ({ x: p.x * 0.8 + 12, y: p.y * 0.9 + 5 })
    const pairs = (o: { left: { x: number; y: number }; right: { x: number; y: number } }) => ({ left: move(o.left), right: move(o.right) })
    const other: FaceLandmarks = {
      ...REFERENCE_FACE,
      eyes: pairs(REFERENCE_FACE.eyes),
      faceEdge: pairs(REFERENCE_FACE.faceEdge),
      chin: move(REFERENCE_FACE.chin),
    }
    const fit = faceFit(REFERENCE_FACE, other)
    const chin = fitPoint(REFERENCE_FACE.chin, fit)
    assert.ok(Math.abs(chin.y - other.chin.y) < 1e-9)
    assert.ok(Math.abs(fitPoint(REFERENCE_FACE.eyes.left, fit).x - other.eyes.left.x) < 1e-9)
  })
})

describe('shirt templates', () => {
  const chin = PHOTO_FACE.chin

  it('closes the neckline just under the chin', () => {
    const front = neckFront(shirtGeom('closed'))
    assert.ok(front.y > chin.y && front.y < chin.y + 3, `closed neckline at ${front.y}, chin at ${chin.y}`)
  })

  it('opens the V below the chin, between the collar points', () => {
    const g = shirtGeom('v')
    assert.ok(g.apex.y > chin.y)
    assert.ok(g.leftNeck.x < g.vLeft.x && g.vRight.x < g.rightNeck.x)
  })

  it('starts the collar points outside the jaw, above the shoulders', () => {
    const g = shirtGeom('v')
    assert.ok(g.leftNeck.x < PHOTO_FACE.faceEdge.left.x + 5 && g.rightNeck.x > PHOTO_FACE.faceEdge.right.x - 5)
    assert.ok(shoulderY(g, 0) > g.leftNeck.y && shoulderY(g, 100) > g.rightNeck.y)
  })
})
