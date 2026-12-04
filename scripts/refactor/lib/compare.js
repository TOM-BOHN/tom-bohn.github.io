'use strict'

/** Compare two snapshots (lib/snapshot.js): markup diffs and pixel change per route, width and theme. */

const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const { VIEWPORTS } = require('../../_shared/capture')
const { changedShare } = require('../../_shared/pixel-diff')
const { THEMES, routeKey } = require('./snapshot')

/** Lines of unified diff shown per changed file. */
const DIFF_LINES = 24

/** A short unified diff of two text files (git's diff, no repository needed); '' when equal. */
function textDiff(a, b) {
  try {
    execFileSync('git', ['diff', '--no-index', '--no-color', '--unified=1', a, b], { encoding: 'utf8' })
    return ''
  } catch (error) {
    if (error.status !== 1) throw error
    const lines = error.stdout.split('\n').filter((l) => !/^(diff |index |--- |\+\+\+ )/.test(l))
    const more = lines.length > DIFF_LINES ? [`… ${lines.length - DIFF_LINES} more diff lines`] : []
    return [...lines.slice(0, DIFF_LINES), ...more].join('\n').trim()
  }
}

/** Markup files of a snapshot: one per route plus the feed and stylesheets. */
const markupFiles = (dir) => fs.readdirSync(path.join(dir, 'markup')).sort()

/**
 * Differences between snapshot folders `before` and `after`. A shot counts as
 * changed when more than `tolerance` of its pixels changed.
 * Returns { added, removed, markup: [{ file, diff }], pixels: [{ route, shares }] }
 * where shares[`${theme}-${width}`] is the changed share (only routes with a change).
 */
async function compareSnapshots(before, after, { tolerance }) {
  const routesBefore = new Set(before.snapshot.routes)
  const routesAfter = new Set(after.snapshot.routes)
  const added = [...routesAfter].filter((r) => !routesBefore.has(r))
  const removed = [...routesBefore].filter((r) => !routesAfter.has(r))

  const markup = []
  const filesAfter = new Set(markupFiles(after.dir))
  for (const file of markupFiles(before.dir)) {
    if (!filesAfter.has(file)) continue
    const diff = textDiff(path.join(before.dir, 'markup', file), path.join(after.dir, 'markup', file))
    if (diff) markup.push({ file, diff })
  }

  const pixels = []
  for (const route of [...routesAfter].filter((r) => routesBefore.has(r))) {
    const shares = {}
    for (const theme of THEMES)
      for (const { width } of VIEWPORTS) {
        const file = (dir) => path.join(dir, 'shots', routeKey(route), `${theme}-${width}.png`)
        shares[`${theme}-${width}`] = await changedShare(file(before.dir), file(after.dir))
      }
    if (Object.values(shares).some((s) => s > tolerance)) pixels.push({ route, shares })
  }
  return { added, removed, markup, pixels }
}

module.exports = { compareSnapshots }
