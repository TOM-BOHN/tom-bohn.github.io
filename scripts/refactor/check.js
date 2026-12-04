#!/usr/bin/env node
'use strict'

/**
 * Check that the working tree renders like the baseline: build it, snapshot
 * it (lib/snapshot.js) into the git-ignored .cache/working/, and compare with
 * the baseline of --ref (default origin/sandbox; taken first if missing).
 * Prints each changed route's markup diff and the share of pixels changed per
 * theme and width; exits 1 when anything changed beyond the tolerance.
 * See README.md.
 *
 * Usage:
 *   npm run refactor:check
 *   npm run refactor:check -- --ref HEAD           # baseline of another ref
 *   npm run refactor:check -- --no-build           # reuse the existing out/
 *   npm run refactor:check -- --tolerance 0.005    # pixel share allowed per shot (default 0.001)
 */

const path = require('path')
const { fromRoot } = require('../_shared/fs-json')
const { flag, option } = require('../_shared/cli')
const { nextBuild } = require('../_shared/static-export')
const { CACHE_DIR, ensureBaseline } = require('./lib/baseline')
const { takeSnapshot } = require('./lib/snapshot')
const { compareSnapshots } = require('./lib/compare')

/** Pixel share a shot may change before it counts (absorbs font rasterizing noise). */
const DEFAULT_TOLERANCE = 0.001

const pct = (share) => `${(share * 100).toFixed(2)}%`
const indent = (text, pad) => text.replace(/^/gm, pad)

function report({ added, removed, markup, pixels }, { tolerance, before, after }) {
  for (const route of added) console.log(`+ ${route}  (new route)`)
  for (const route of removed) console.log(`- ${route}  (route removed)`)
  for (const { file, diff } of markup) console.log(`\n~ ${file}  markup changed\n${indent(diff, '    ')}`)
  for (const { route, shares } of pixels) {
    console.log(`\n~ ${route}  pixels changed (over ${pct(tolerance)} marked *)`)
    for (const [shot, share] of Object.entries(shares))
      console.log(`    ${share > tolerance ? '*' : ' '} ${shot.padEnd(11)} ${pct(share)}`)
  }
  if (pixels.length)
    console.log(`\nScreenshots: ${path.join(before, 'shots')} (baseline) vs ${path.join(after, 'shots')}`)
}

async function main() {
  const tolerance = Number(option('--tolerance', DEFAULT_TOLERANCE))
  const baseline = await ensureBaseline({ ref: option('--ref') })
  if (!flag('--no-build')) {
    console.log('Working tree: building…')
    nextBuild(fromRoot())
  }
  const dir = path.join(CACHE_DIR, 'working')
  const snapshot = await takeSnapshot(fromRoot('out'), dir, { ref: 'working tree' })
  const diff = await compareSnapshots(baseline, { dir, snapshot }, { tolerance })
  const changes = diff.added.length + diff.removed.length + diff.markup.length + diff.pixels.length
  report(diff, { tolerance, before: baseline.dir, after: dir })
  console.log(
    changes
      ? `\n${changes} change(s) against ${baseline.sha.slice(0, 7)}.`
      : `\nNo changes against ${baseline.sha.slice(0, 7)}: ${snapshot.routes.length} routes, markup and screenshots match.`,
  )
  process.exit(changes ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(2)
})
