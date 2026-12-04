'use strict'

/**
 * Generates the PNG icons for web and PWA use from public/icons/icon.svg.
 * Run: npm run generate:icons
 */
const fs = require('fs')
const sharp = require('sharp')
const { fromRoot } = require('../_shared/fs-json')

const iconsDir = fromRoot('public', 'icons')
const svgPath = `${iconsDir}/icon.svg`

const SIZES = [
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'android-chrome-192x192.png', size: 192 },
  { name: 'android-chrome-512x512.png', size: 512 },
]

async function main() {
  const svg = fs.readFileSync(svgPath)
  for (const { name, size } of SIZES) {
    const outPath = `${iconsDir}/${name}`
    await sharp(svg).resize(size, size).png().toFile(outPath)
    console.log('Wrote', outPath)
  }
  console.log('Done.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
