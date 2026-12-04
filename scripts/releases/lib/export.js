'use strict'

/**
 * A commit's static export: built once in a temporary git worktree, then
 * cached in the git-ignored .cache/builds/<commit>/ (failures too), so later
 * screenshot runs never rebuild.
 */

const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFileSync } = require('child_process')
const { fromRoot } = require('../../_shared/fs-json')

const BUILD_CACHE = path.join(__dirname, '../.cache/builds')

const sh = (cmd, args, cwd) =>
  execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', PUPPETEER_SKIP_DOWNLOAD: '1' },
    maxBuffer: 64 * 1024 * 1024,
  })

function removeWorktree(dir) {
  try {
    sh('git', ['worktree', 'remove', '--force', dir], fromRoot())
  } catch {
    fs.rmSync(dir, { recursive: true, force: true })
    sh('git', ['worktree', 'prune'], fromRoot())
  }
}

/** Build `commit` in a new temporary worktree; returns the worktree and its out/ folder. */
function buildAt(commit, { keep }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `release-${commit.slice(0, 7)}-`))
  sh('git', ['worktree', 'add', '--detach', dir, commit], fromRoot())
  try {
    console.log(`    installing…`)
    sh('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], dir)
    console.log(`    building…`)
    const out = path.join(dir, 'out')
    try {
      sh('npx', ['next', 'build'], dir)
    } catch (error) {
      // Older Next.js versions finish the export, then exit 1 because the
      // version has a published security advisory. These builds are only
      // screenshotted locally, never deployed, so a finished export is fine.
      const log = `${error.stdout || ''}${error.stderr || ''}`
      if (!/SecurityFatalError/.test(log) || !fs.existsSync(path.join(out, 'index.html'))) throw error
      console.log('    (old Next.js version flagged by a security advisory; using the finished export)')
    }
    if (!fs.existsSync(path.join(out, 'index.html'))) throw new Error('build produced no out/index.html')
    return { dir, out }
  } catch (error) {
    // Keep the build's own output for the warning, then clean up the worktree.
    const output = `${error.stdout || ''}${error.stderr || ''}`.trim().split('\n').slice(-12).join('\n')
    if (!keep) removeWorktree(dir)
    throw new Error(output ? `${error.message.split('\n')[0]}\n${output}` : error.message)
  }
}

/**
 * The export's folder: from the build cache, or built now and cached. A
 * commit that failed to build is remembered too (`<commit>.failed`, holding
 * the error), so later runs skip it instead of rebuilding.
 * `rebuild`: ignore the cache (and retry failures). `keep`: keep the worktree.
 */
function exportFor(commit, { rebuild, keep }) {
  const cached = path.join(BUILD_CACHE, commit)
  const failed = `${cached}.failed`
  if (!rebuild) {
    if (fs.existsSync(path.join(cached, 'index.html'))) return cached
    if (fs.existsSync(failed))
      throw new Error(`build failed on an earlier run (--rebuild to retry):\n${fs.readFileSync(failed, 'utf8').trim()}`)
  }
  let built
  try {
    built = buildAt(commit, { keep })
  } catch (error) {
    fs.mkdirSync(BUILD_CACHE, { recursive: true })
    fs.writeFileSync(failed, `${String(error.message).trim()}\n`)
    throw error
  }
  fs.rmSync(failed, { force: true })
  try {
    fs.rmSync(cached, { recursive: true, force: true })
    fs.mkdirSync(BUILD_CACHE, { recursive: true })
    fs.cpSync(built.out, cached, { recursive: true })
  } finally {
    if (!keep) removeWorktree(built.dir)
  }
  return cached
}

module.exports = { exportFor }
