import assert from 'node:assert/strict'
import { test } from 'node:test'
import starfield from '@/data/starfield.json'
import { makeSky, starLight, starLook, starsShown } from '@/lib/starSky'
import { DEFAULT_STARS, MAX_STARS } from '@/lib/starfieldModel'

const sky = makeSky()

test('the sky is the same on every visit, and keeps the arrangement the seed was picked for', () => {
  assert.deepEqual(makeSky(), sky)
  const [first, , , fourth] = sky
  // The first and fourth stars of the original generated sky.
  assert.deepEqual([first.x, first.y, first.radius].map((n) => Number(n.toFixed(4))), [0.4831, 0.6361, 1])
  assert.deepEqual([fourth.x, fourth.y, fourth.radius].map((n) => Number(n.toFixed(4))), [0.9557, 0.5539, 2])
})

test('there are enough stars for the widest screen at the highest Star count', () => {
  assert.equal(starsShown(4000, MAX_STARS), sky.length)
})

test('each screen width shows its own number of stars, scaled by Star count', () => {
  for (const { maxWidth = 5000, stars } of starfield.viewports) {
    assert.equal(starsShown(maxWidth, DEFAULT_STARS), stars)
    assert.equal(starsShown(maxWidth, { ...DEFAULT_STARS, count: 0.5 }), stars / 2)
  }
  assert.equal(starsShown(640, DEFAULT_STARS), 110)
})

test('at the defaults a star has its own tone and size, and no glow', () => {
  for (const star of sky) {
    const { core, glow, ...color } = starLook(star, DEFAULT_STARS)
    assert.deepEqual(color, star.tone)
    assert.deepEqual(core, { radius: star.radius, alpha: star.alpha })
    assert.equal(glow, null)
  }
})

test('the sliders make stars bigger, brighter, glowing and vivid', () => {
  for (const star of sky) {
    const look = starLook(star, MAX_STARS)
    assert.equal(look.core.radius, star.radius * 4)
    assert.ok(look.core.alpha > star.alpha && look.core.alpha <= 1)
    assert.equal(look.glow?.radius, star.radius * 4 + 4)
    assert.deepEqual([look.h, look.s, look.l], [star.tone.h + star.hue, 100, 65])
  }
})

test('a star swells and fades once per two cycles, faster with Twinkle speed, and never goes out', () => {
  const star = { ...sky[0], cycle: 5, offset: 0 }
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`)
  near(starLight(star, DEFAULT_STARS, 0), 0.18)
  near(starLight(star, DEFAULT_STARS, 5), 0.9)
  near(starLight(star, DEFAULT_STARS, 10), 0.18)
  near(starLight(star, { ...DEFAULT_STARS, speed: 2 }, 2.5), 0.9)
})

test('reduced motion holds every star halfway', () => {
  for (const star of sky.slice(0, 20)) assert.equal(starLight(star, DEFAULT_STARS, null), starLight(sky[0], DEFAULT_STARS, null))
})
