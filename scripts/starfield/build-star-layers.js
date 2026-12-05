#!/usr/bin/env node
'use strict'

/**
 * Build app/starfield-layers.css from data/starfield.json: one rule per star
 * (position, size, tone, brightness, rainbow hue and its own twinkle cycle),
 * selected by position: star N is the Nth `<i>` that
 * components/starfield/StarField.tsx renders. Plus the rules that show the
 * right share of them for each screen width and Star count level. Also
 * writes components/starfield/starCount.ts, the number of stars, so StarField
 * renders exactly one <i> per rule.
 *
 * Spec: docs/specs/star-controls.md (section 3a)
 *
 * Usage:
 *   npm run stars              # write app/starfield-layers.css
 *   npm run stars -- --check   # exit 1 if a committed file is out of date
 *
 * The PRNG is seeded, so the output only changes when data/starfield.json
 * does. Per-star values only: colors, the gradient, the twinkle keyframes and
 * the settings variables live in app/starfield.css.
 */

const fs = require('fs')
const path = require('path')
const { fromRoot, readJson } = require('../_shared/fs-json')
const { flag } = require('../_shared/cli')

const CONFIG_FILE = fromRoot('data', 'starfield.json')
const CSS_FILE = fromRoot('app', 'starfield-layers.css')
const COUNT_FILE = fromRoot('components', 'starfield', 'starCount.ts')

/** Tones with a `--star-tone-<id>` color defined in app/starfield.css. */
const TONE_IDS = ['white', 'blue', 'orange']

/** mulberry32: small, fast, seeded PRNG returning floats in [0, 1). */
function seededRandom(seed) {
  let state = seed | 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Pick an item from [{ weight }] in proportion to its weight. */
function weightedPick(items, random) {
  const total = items.reduce((sum, item) => sum + item.weight, 0)
  let roll = random() * total
  for (const item of items) {
    roll -= item.weight
    if (roll < 0) return item
  }
  return items[items.length - 1]
}

const round = (value, places) => Number(value.toFixed(places))
const between = (range, random) => range.min + random() * (range.max - range.min)

/** Every Star count slider level (data/starfield.json `count`), e.g. [0.5, 0.75, …, 2]. */
function countLevels({ min, max, step }) {
  return Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => Number((min + i * step).toFixed(4)))
}

/** Stars to make: the widest screen's count at the slider's max. */
const totalStars = (config) => Math.max(...config.viewports.map((viewport) => viewport.stars)) * config.count.max

/** Every star, in a random order, so any first N of them are an evenly spread random subset. */
function makeStars(config, random) {
  const total = totalStars(config)
  const span = 100 - 2 * config.edgeMarginPct
  return Array.from({ length: total }, () => ({
    x: round(config.edgeMarginPct + random() * span, 2),
    y: round(config.edgeMarginPct + random() * span, 2),
    radius: weightedPick(config.radii, random).px,
    tone: weightedPick(config.tones, random).id,
    alpha: round(between(config.alpha, random), 2),
    hue: Math.round(random() * 360),
    cycle: round(between(config.twinkleS, random), 1),
  }))
}

// White tone and the 1px radius are the defaults in app/starfield.css, so
// their rules leave them out. Each star starts partway through its own cycle
// (negative delay), so the sky is already twinkling on load.
function starRule(star, index, random) {
  const props = [
    `left:${star.x}%`,
    `top:${star.y}%`,
    star.radius !== 1 && `--r:${star.radius}`,
    star.tone !== 'white' && `--t:var(--star-tone-${star.tone})`,
    `--a:${star.alpha}`,
    `--h:${star.hue}deg`,
    `--c:${star.cycle}s`,
    `--p:-${round(random() * star.cycle * 2, 1)}s`,
  ].filter(Boolean)
  return `.stars-bg > i:nth-child(${index + 1}){${props.join(';')}}`
}

function buildCss(config) {
  const unknownTones = config.tones.map((tone) => tone.id).filter((id) => !TONE_IDS.includes(id))
  if (unknownTones.length > 0) {
    throw new Error(`data/starfield.json: no --star-tone-* color for ${unknownTones.join(', ')} (add it to app/starfield.css and TONE_IDS)`)
  }

  const random = seededRandom(config.seed)
  const stars = makeStars(config, random)
  const rules = stars.map((star, index) => starRule(star, index, random))

  // Each screen width shows only the first (its stars × Star count) stars, so
  // density stays even. The level is <html data-star-count="…">, set by
  // StarfieldEffects while the slider is off its default (absent at default).
  const levels = countLevels(config.count)
  const levelRoot = (level) => (level === config.count.default ? 'html:not([data-star-count])' : `html[data-star-count="${level}"]`)
  const limits = [...config.viewports]
    .sort((a, b) => (b.maxWidth ?? Infinity) - (a.maxWidth ?? Infinity))
    .map(({ maxWidth, stars: base }) => {
      const hide = levels.map((level) => `${levelRoot(level)} .stars-bg > i:nth-child(n + ${Math.round(base * level) + 1}) { display: none; }`)
      return maxWidth ? `@media (max-width: ${maxWidth}px) {\n  ${hide.join('\n  ')}\n}` : hide.join('\n')
    })

  return [
    '/* GENERATED by `npm run stars` from data/starfield.json. Do not edit by hand. */',
    `/* ${stars.length} stars, each on its own twinkle cycle; look and settings in app/starfield.css. */`,
    '',
    rules.join('\n'),
    '',
    '/* How many show: per screen width (viewports) and Star count level (count), in data/starfield.json. */',
    limits.join('\n'),
    '',
  ].join('\n')
}

function buildCount(config) {
  return [
    '// GENERATED by `npm run stars` from data/starfield.json. Do not edit by hand.',
    '',
    '/** Stars in app/starfield-layers.css: one <i> each in StarField. */',
    `export const STAR_COUNT = ${totalStars(config)}`,
    '',
  ].join('\n')
}

function main() {
  const config = readJson(CONFIG_FILE)
  const outputs = [
    [CSS_FILE, buildCss(config)],
    [COUNT_FILE, buildCount(config)],
  ]
  if (flag('--check')) {
    const stale = outputs.filter(([file, content]) => !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content)
    for (const [file] of stale) console.error(`${path.relative(fromRoot(), file)} is out of date: run \`npm run stars\`.`)
    if (stale.length > 0) process.exit(1)
    console.log('Star field files are up to date.')
    return
  }
  for (const [file, content] of outputs) {
    fs.writeFileSync(file, content)
    console.log(`Wrote ${file}`)
  }
}

main()
