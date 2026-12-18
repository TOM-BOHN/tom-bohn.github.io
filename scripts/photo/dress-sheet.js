#!/usr/bin/env node
'use strict'

/**
 * Check every bio-picture drawing on the photo (step 3 of
 * .cursor/skills/photo-face-fit/SKILL.md): serve the static export, turn on
 * Winter Disco, press every tile in the Quick outfits, Hats, Eyewear, Beards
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

const ROOT = path.resolve(__dirname, '../..')
const OUT_DIR = path.join(ROOT, 'out')
const width = Number(option('--width', '1280'))
const only = option('--only', null)
const lines = flag('--lines')
const face = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/face.json'), 'utf8')).landmarks
/** Landmark heights to mark with --lines: [y in % of the card, color]. */
const LANDMARK_LINES = [
  [face.eyes.left.y, '#ff00ff'],
  [face.ears.left.y, '#39ff14'],
  [face.noseBottom.y, '#00e5ff'],
  [face.chin.y, '#ffd23f'],
]
const out = option('--out', path.join(__dirname, `.cache/dress-sheet-${width}.png`))
const COLUMNS = 6

/** The installed Chrome, else Playwright's own Chromium (cloud machines). */
async function browser() {
  try {
    return await launchBrowser()
  } catch {
    const { chromium } = require('playwright-core')
    return chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  }
}

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

async function main() {
  if (!fs.existsSync(OUT_DIR)) throw new Error('No static export in out/: run `npm run build` first.')
  const server = await serve(OUT_DIR)
  const origin = `http://127.0.0.1:${server.address().port}`
  const b = await browser()
  const page = await b.newPage({ viewport: { width, height: 2000 }, deviceScaleFactor: 1 })
  await onlyLocal(page, origin)
  // A Share link turns on Winter Disco with nothing worn.
  await page.goto(`${origin}/?t=dark&d=1&s=winter&h=none`)
  await page.addStyleTag({ content: `${FREEZE_CSS} .dj-stand { display: none !important; }` })
  await page.waitForSelector('.photo-dress-column')

  if (lines) {
    // Dashed landmark lines over the photo, above every drawing.
    await page.evaluate((marks) => {
      const img = document.querySelector('.photo-dress-column > :first-child img')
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

  // Open every folded row.
  const folded = page.locator('.photo-picker [aria-expanded=false]')
  while ((await folded.count()) > 0) await folded.first().click()

  const frame = page.locator('.photo-dress-column > :first-child')
  const shots = []
  for (const group of await page.locator('.photo-picker').all()) {
    const row = (await group.locator('.photo-picker-caption').textContent()).trim()
    if (only && row.toLowerCase() !== only.toLowerCase()) continue
    for (const tile of await group.locator('button[aria-pressed]').all()) {
      const name = await tile.getAttribute('aria-label')
      await tile.click()
      await page.waitForTimeout(150)
      shots.push({ name: `${row}: ${name}`, png: await frame.screenshot() })
      await tile.click()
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
    const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${cell.w}" height="${label}"><text x="6" y="16" font-size="13" fill="#fff" font-family="sans-serif">${escape(shot.name)}</text></svg>`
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
