'use strict'

/** The baseline snapshot of a git ref, kept in the git-ignored .cache/<sha>/. */

const path = require('path')
const { git } = require('../../_shared/sh')
const { exportFor } = require('../../_shared/static-export')
const { readSnapshot, takeSnapshot } = require('./snapshot')

const CACHE_DIR = path.join(__dirname, '../.cache')
const DEFAULT_REF = 'origin/sandbox'

/**
 * The baseline of `ref` (default origin/sandbox): from the cache, or built in
 * a temporary worktree and snapshotted now. `force`: retake the snapshot;
 * `rebuild`: rebuild the export too; `keep`: keep the worktree.
 */
async function ensureBaseline({ ref = DEFAULT_REF, force, rebuild, keep } = {}) {
  const sha = git('rev-parse', '--verify', `${ref}^{commit}`).trim()
  const dir = path.join(CACHE_DIR, sha)
  const cached = !force && !rebuild && readSnapshot(dir)
  console.log(`Baseline: ${ref} (${sha.slice(0, 7)})${cached ? ', cached' : ''}`)
  if (cached) return { sha, dir, snapshot: cached }
  const out = exportFor(sha, { dest: path.join(dir, 'export'), rebuild, keep })
  const snapshot = await takeSnapshot(out, dir, { ref, sha })
  return { sha, dir, snapshot }
}

module.exports = { CACHE_DIR, ensureBaseline }
