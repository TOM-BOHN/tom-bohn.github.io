'use strict'

/**
 * Git and GitHub reads: merged PRs on a ref, each merge's files, and PR titles
 * missing from merge messages. Authorship is never read.
 */

const path = require('path')
const { execFileSync } = require('child_process')
const { fromRoot, readJson, writeJson } = require('../../_shared/fs-json')

const TITLE_CACHE = path.join(__dirname, '../.cache/pr-titles.json')

function git(...args) {
  return execFileSync('git', args, { cwd: fromRoot(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
}

// Field and record separators no commit message contains.
const SEP = '\x1f'
const REC = '\x1e'

/** PR merges on the first-parent line of `ref`, oldest first. */
function readMergedPRs(ref) {
  const raw = git('log', ref, '--merges', '--first-parent', '--reverse', `--format=%H${SEP}%cI${SEP}%s${SEP}%b${REC}`)
  const prs = []
  for (const record of raw.split(REC)) {
    const [sha, mergedAt, subject, body] = record.trim().split(SEP)
    if (!sha) continue
    const m = /^Merge pull request #(\d+) from [^/]+\/(.+)$/.exec(subject || '')
    if (!m) continue // "Merge branch 'sandbox' into …" and similar are not PRs
    prs.push({
      number: Number(m[1]),
      sha,
      mergedAt,
      branch: m[2].trim(),
      title: (body || '').trim().split('\n')[0].trim(),
    })
  }
  return prs
}

/** The files a merge changed, with line counts and whether each is new. */
function readFiles(pr) {
  const numstat = git('diff', '--numstat', '--no-renames', `${pr.sha}^1`, pr.sha)
  const status = git('diff', '--name-status', '--no-renames', `${pr.sha}^1`, pr.sha)
  const added = new Set()
  for (const line of status.split('\n')) {
    const [s, file] = line.split('\t')
    if (s === 'A' && file) added.add(file)
  }
  const files = []
  for (const line of numstat.split('\n')) {
    if (!line.trim()) continue
    const [a, d, file] = line.split('\t')
    files.push({
      path: file,
      additions: a === '-' ? 0 : Number(a),
      deletions: d === '-' ? 0 : Number(d),
      added: added.has(file),
    })
  }
  return files
}

/**
 * PR titles by number, cached across runs. `gh` is called only when a PR has
 * no title in its merge message and none cached; `save: false` leaves the
 * cache file alone.
 */
function prTitles(prs, { refresh, save }) {
  const cache = refresh ? {} : readJson(TITLE_CACHE, {})
  const missing = prs.filter((pr) => !pr.title && !cache[pr.number])
  if (missing.length) {
    try {
      const out = execFileSync(
        'gh',
        ['pr', 'list', '--state', 'merged', '--limit', '1000', '--json', 'number,title'],
        { cwd: fromRoot(), encoding: 'utf8' },
      )
      for (const { number, title } of JSON.parse(out)) cache[number] = title
      if (save) writeJson(TITLE_CACHE, cache)
    } catch {
      console.warn('! gh unavailable: PRs without a title in the merge message use their branch name')
    }
  }
  return cache
}

module.exports = { git, readMergedPRs, readFiles, prTitles }
