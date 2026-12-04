'use strict'

/** Pixel comparison of two screenshots (PNG files), used by `releases:shots` and `refactor:check`. */

const sharp = require('sharp')

/** A pixel counts as changed when any channel differs by more than this (absorbs antialiasing). */
const CHANNEL_TOLERANCE = 24

/** Share of pixels that differ (0–1); height a page gained or lost counts as changed. */
async function changedShare(fileA, fileB) {
  const [a, b] = await Promise.all(
    [fileA, fileB].map((f) => sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })),
  )
  const width = Math.min(a.info.width, b.info.width)
  const minH = Math.min(a.info.height, b.info.height)
  const maxH = Math.max(a.info.height, b.info.height)
  let changed = (maxH - minH) * width
  for (let y = 0; y < minH; y++) {
    for (let x = 0; x < width; x++) {
      const ia = (y * a.info.width + x) * 4
      const ib = (y * b.info.width + x) * 4
      if (
        Math.abs(a.data[ia] - b.data[ib]) > CHANNEL_TOLERANCE ||
        Math.abs(a.data[ia + 1] - b.data[ib + 1]) > CHANNEL_TOLERANCE ||
        Math.abs(a.data[ia + 2] - b.data[ib + 2]) > CHANNEL_TOLERANCE
      )
        changed++
    }
  }
  return changed / (width * maxH)
}

module.exports = { changedShare }
