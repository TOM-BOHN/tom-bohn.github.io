'use strict'

/**
 * The site's static export (out/) for a commit or the working tree. A
 * commit is built once in a temporary git worktree, then cached in a folder
 * the caller names (failures too), so later runs never rebuild. Used by
 * `releases:shots` and `refactor:baseline` / `refactor:check`.
 */

const fs = require('fs')
const os = require('os')
const path = require('path')
const { sh, git } = require('./sh')

function removeWorktree(dir) {
  try {
    git('worktree', 'remove', '--force', dir)
  } catch {
    fs.rmSync(dir, { recursive: true, force: true })
    git('worktree', 'prune')
  }
}

/** `next build` in `dir`; returns its out/ folder. Throws when no export was written. */
function nextBuild(dir) {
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
  return out
}

/** Build `commit` in a new temporary worktree; returns the worktree and its out/ folder. */
function buildAt(commit, { keep }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `export-${commit.slice(0, 7)}-`))
  git('worktree', 'add', '--detach', dir, commit)
  try {
    console.log(`    installing…`)
    sh('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], dir)
    console.log(`    building…`)
    return { dir, out: nextBuild(dir) }
  } catch (error) {
    // Keep the build's own output for the warning, then clean up the worktree.
    const output = `${error.stdout || ''}${error.stderr || ''}`.trim().split('\n').slice(-12).join('\n')
    if (!keep) removeWorktree(dir)
    throw new Error(output ? `${error.message.split('\n')[0]}\n${output}` : error.message)
  }
}

/**
 * `commit`'s export, cached in `dest`: returned from there, or built now and
 * copied there. A commit that failed to build is remembered too
 * (`<dest>.failed`, holding the error), so later runs skip it instead of
 * rebuilding. `rebuild`: ignore the cache (and retry failures). `keep`: keep
 * the worktree.
 */
function exportFor(commit, { dest, rebuild, keep }) {
  const failed = `${dest}.failed`
  if (!rebuild) {
    if (fs.existsSync(path.join(dest, 'index.html'))) return dest
    if (fs.existsSync(failed))
      throw new Error(`build failed on an earlier run (--rebuild to retry):\n${fs.readFileSync(failed, 'utf8').trim()}`)
  }
  let built
  try {
    built = buildAt(commit, { keep })
  } catch (error) {
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(failed, `${String(error.message).trim()}\n`)
    throw error
  }
  fs.rmSync(failed, { force: true })
  try {
    fs.rmSync(dest, { recursive: true, force: true })
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.cpSync(built.out, dest, { recursive: true })
  } finally {
    if (!keep) removeWorktree(built.dir)
  }
  return dest
}

module.exports = { nextBuild, exportFor }
