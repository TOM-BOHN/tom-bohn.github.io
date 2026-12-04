#!/usr/bin/env node
'use strict'

/**
 * Snapshot a git ref as the baseline for `npm run refactor:check`: build it in
 * a temporary worktree, then store the normalized markup of every route and
 * screenshots of every route (1280 and 390 wide; dark, light and Xanga) in
 * the git-ignored scripts/refactor/.cache/<sha>/. See README.md.
 *
 * Usage:
 *   npm run refactor:baseline                    # origin/sandbox (git fetch first)
 *   npm run refactor:baseline -- --ref HEAD~1    # any commit-ish
 *   npm run refactor:baseline -- --force         # retake the snapshot (cached export)
 *   npm run refactor:baseline -- --rebuild       # rebuild the export too
 *   npm run refactor:baseline -- --keep          # keep the temporary worktree
 */

const { flag, option } = require('../_shared/cli')
const { ensureBaseline } = require('./lib/baseline')

ensureBaseline({ ref: option('--ref'), force: flag('--force'), rebuild: flag('--rebuild'), keep: flag('--keep') })
  .then(({ dir, snapshot }) => console.log(`${snapshot.routes.length} routes in ${dir}`))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
