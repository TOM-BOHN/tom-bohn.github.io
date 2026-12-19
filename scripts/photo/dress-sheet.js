#!/usr/bin/env node
'use strict'

/**
 * Check every bio-picture drawing on the photo (step 3 of
 * .cursor/skills/photo-face-fit/SKILL.md): serve the static export, turn on
 * Winter Disco, pick every stop in the Quick outfits, Hats, Eyewear, Beards
 * and Shirts rows one at a time, and lay the dressed photo cards out in one contact sheet.
 * The tiles are read from the page, so new drawings join the sheet on their
 * own.
 *
 *   npm run build && npm run photo:sheet
 *   npm run photo:sheet -- --width 375      # the phone-size card
 *   npm run photo:sheet -- --only Beards    # one row (or "Quick outfits")
 *   npm run photo:sheet -- --lines          # dashed lines at the eyes, ears, nose bottom and chin
 *
 * Writes scripts/photo/.cache/dress-sheet-<width>.png (git-ignored).
 */

const fs = require('fs')
const path = require('path')
const sharp = require('sharp')
const { flag, option } = require('../_shared/cli')
const { FREEZE_CSS, launchBrowser, onlyLocal } = require('../_shared/capture')
const { serve } = require('../_shared/static-server')
const { fromRoot, readJson } = require('../_shared/fs-json')
// The site's own escaping (run through tsx: see package.json).
const { escapeMarkup } = require('../../lib/format.ts')

const ROOT = path.resolve(__dirname, '../..')
const OUT_DIR = path.join(ROOT, 'out')
const width = Number(option('--width', '1280'))
const only = option('--only', null)
const lines = flag('--lines')
const face = readJson(fromRoot('data/face.json')).landmarks
/** Landmark heights to mark with --lines: [y in % of the card, color]. */
const LANDMARK_LINES = [
  [face.eyes.left.y, '#ff00ff'],
  [face.ears.left.y, '#39ff14'],
  [face.noseBottom.y, '#00e5ff'],
  [face.chin.y, '#ffd23f'],
]
const out = option('--out', path.join(__dirname, `.cache/dress-sheet-${width}.png`))
const COLUMNS = 6

async function main() {
  if (!fs.existsSync(OUT_DIR)) throw new Error('No static export in out/: run `npm run build` first.')
  const server = await serve(OUT_DIR)
  const origin = `http://127.0.0.1:${server.address().port}`
  const b = await launchBrowser()
  const page = await b.newPage({ viewport: { width, height: 2000 }, deviceScaleFactor: 1 })
  await onlyLocal(page, origin)
  // A Share link turns on Winter Disco with nothing worn.
  await page.goto(`${origin}/?t=dark&d=1&s=winter&h=none`)
  await page.addStyleTag({ content: `${FREEZE_CSS} .dj-stand { display: none !important; }` })
  await page.waitForSelector('.photo-dress-stage .photo-frame')

  if (lines) {
    // Dashed landmark lines over the photo, above every drawing.
    await page.evaluate((marks) => {
      const img = document.querySelector('.photo-dress-stage .photo-frame img')
      const layer = document.createElement('div')
      layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:50'
      for (const [y, color] of marks) {
        const line = document.createElement('div')
        line.style.cssText = `position:absolute;left:0;right:0;top:${y}%;border-top:1px dashed ${color}`
        layer.appendChild(line)
      }
      img.parentElement.appendChild(layer)
    }, LANDMARK_LINES)
  }

  const frame = page.locator('.photo-dress-stage .photo-frame')
  // The None quick outfit takes everything off. Below 1024px (the sheet runs without touch) the rows are dials: a click
  // turns the tile into the window, and it's picked once the dial comes to rest.
  const none = page.locator('.photo-picker').first().locator('[role="radio"]').first()
  const settle = width < 1024 ? 700 : 150
  const press = async (tile) => {
    await tile.click()
    await page.waitForTimeout(settle)
  }
  const shots = []
  for (const group of await page.locator('.photo-picker').all()) {
    const row = (await group.locator('.photo-picker-caption').textContent()).trim()
    if (only && row.toLowerCase() !== only.toLowerCase()) continue
    // Every stop but Custom, which puts nothing on.
    for (const tile of await group.locator('[role="radio"]:not([aria-disabled])').all()) {
      const name = (await tile.getAttribute('aria-label')) ?? (await tile.textContent()).trim()
      await press(tile)
      shots.push({ name: `${row}: ${name}`, png: await frame.screenshot() })
      await press(none)
    }
  }
  await b.close()
  server.close()

  const meta = await sharp(shots[0].png).metadata()
  const label = 22
  const cell = { w: meta.width, h: meta.height + label }
  const rows = Math.ceil(shots.length / COLUMNS)
  const composites = shots.flatMap((shot, i) => {
    const left = (i % COLUMNS) * cell.w
    const top = Math.floor(i / COLUMNS) * cell.h
    const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${cell.w}" height="${label}"><text x="6" y="16" font-size="13" fill="#fff" font-family="sans-serif">${escapeMarkup(shot.name)}</text></svg>`
    return [
      { input: Buffer.from(text), left, top },
      { input: shot.png, left, top: top + label },
    ]
  })
  fs.mkdirSync(path.dirname(out), { recursive: true })
  await sharp({ create: { width: cell.w * COLUMNS, height: cell.h * rows, channels: 3, background: '#111' } })
    .composite(composites)
    .png()
    .toFile(out)
  console.log(`Wrote ${path.relative(process.cwd(), out)}: ${shots.length} drawings at ${width}px.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
