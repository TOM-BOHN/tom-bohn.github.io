#!/usr/bin/env node
'use strict'

/**
 * Measure a face for the bio-picture dress-up (step 1 of
 * .cursor/skills/photo-face-fit/SKILL.md): crop the photo the way the photo
 * card shows it (object-cover at the card's size), draw a % grid over it and
 * mark the landmarks saved in data/face.json, so you can read new ones off
 * the grid or check the saved ones still sit on the eyes, lips and jaw.
 * The shirt outline (`shirt` in the same file) is drawn too, both templates:
 * the open V in orange, the closed neckline in green (lib/shirtModel.ts).
 *
 *   npm run photo:grid                      # the current photo + saved landmarks
 *   npm run photo:grid -- --photo new.jpg   # a new photo (landmarks shown for comparison)
 *   npm run photo:grid -- --out grid.png --zoom 3
 *
 * Writes scripts/photo/.cache/face-grid.png by default (git-ignored).
 */

const fs = require('fs')
const path = require('path')
const sharp = require('sharp')
const { option } = require('../_shared/cli')
const { readJson } = require('../_shared/fs-json')
// The site's own outline code (run through tsx: see package.json).
const { shirtBodyPath, shirtGeom } = require('../../lib/shirtModel.ts')

const ROOT = path.resolve(__dirname, '../..')
const face = readJson(path.join(ROOT, 'data/face.json'))

const photo = option('--photo', path.join(ROOT, 'public', face.photo))
const out = option('--out', path.join(__dirname, '.cache/face-grid.png'))
const zoom = Number(option('--zoom', '2'))
const W = face.card.width * zoom
const H = face.card.height * zoom

/** Every landmark as [name, {x, y}] (a lone `y` is a line across, drawn at the eyes' middle). */
function points(landmarks) {
  const list = []
  for (const [name, value] of Object.entries(landmarks)) {
    if ('x' in value || 'y' in value) list.push([name, { x: value.x ?? 50, y: value.y }])
    else for (const [side, p] of Object.entries(value)) list.push([`${name}.${side}`, p])
  }
  return list
}

function overlay() {
  const lines = []
  for (let p = 0; p <= 100; p += 5) {
    const major = p % 10 === 0
    const stroke = major ? 'rgba(255,0,0,0.75)' : 'rgba(255,120,120,0.45)'
    const x = (p / 100) * W
    const y = (p / 100) * H
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${stroke}" stroke-width="1"/>`)
    lines.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${stroke}" stroke-width="1"/>`)
    if (major) {
      lines.push(`<text x="${x + 2}" y="12" font-size="11" fill="red" font-family="sans-serif">${p}</text>`)
      lines.push(`<text x="2" y="${y - 2}" font-size="11" fill="red" font-family="sans-serif">${p}</text>`)
    }
  }
  // Both shirt templates, in % units stretched over the card.
  const shirt = [
    ['v', '#ff9f1c'],
    ['closed', '#39ff14'],
  ].map(
    ([neckline, color]) =>
      `<path d="${shirtBodyPath(shirtGeom(neckline))}" fill="none" stroke="${color}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`,
  )
  lines.push(`<svg width="${W}" height="${H}" viewBox="0 0 100 100" preserveAspectRatio="none">${shirt.join('')}</svg>`)
  for (const [name, p] of points(face.landmarks)) {
    const x = (p.x / 100) * W
    const y = (p.y / 100) * H
    lines.push(`<circle cx="${x}" cy="${y}" r="4" fill="#00e5ff" stroke="#003" stroke-width="1"/>`)
    lines.push(`<text x="${x + 6}" y="${y + 4}" font-size="10" fill="#00e5ff" stroke="#003" stroke-width="0.4" font-family="sans-serif">${name}</text>`)
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${lines.join('')}</svg>`)
}

async function main() {
  fs.mkdirSync(path.dirname(out), { recursive: true })
  await sharp(photo)
    .resize({ width: W, height: H, fit: 'cover', position: 'centre' })
    .composite([{ input: overlay() }])
    .png()
    .toFile(out)
  console.log(`Wrote ${path.relative(process.cwd(), out)} (${W}×${H}: the ${face.card.width}×${face.card.height} card at ${zoom}×).`)
  console.log('Read landmarks and the shirt outline as % of the card (x across, y down) and save them in data/face.json.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
