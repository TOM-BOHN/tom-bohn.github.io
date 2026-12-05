'use strict'

/** Helpers for the capture scripts that write archives (project sources, DS repos, project assets). */

const crypto = require('crypto')
const path = require('path')
const { sh } = require('./sh')
const { fromRoot } = require('./fs-json')

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex')

/** Today's date, YYYY-MM-DD (UTC): the capture date recorded in archives. */
const today = () => new Date().toISOString().slice(0, 10)

/** The main checkout, so captures made from a git worktree land in one place. */
function mainCheckoutRoot() {
  try {
    const common = sh('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], fromRoot()).trim()
    if (path.basename(common) === '.git') return path.dirname(common)
  } catch {}
  return fromRoot()
}

module.exports = { sha256, today, mainCheckoutRoot }
