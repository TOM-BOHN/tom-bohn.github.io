'use strict'

/** Run a command and return its stdout (stderr is kept for the error). Git runs in the repository root. */

const { execFileSync } = require('child_process')
const { fromRoot } = require('./fs-json')

const sh = (cmd, args, cwd) =>
  execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', PUPPETEER_SKIP_DOWNLOAD: '1' },
    maxBuffer: 64 * 1024 * 1024,
  })

const git = (...args) => sh('git', args, fromRoot())

module.exports = { sh, git }
