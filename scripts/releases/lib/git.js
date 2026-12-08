'use strict'

/**
 * Git and GitHub reads: merged PRs on a ref, each merge's files, and PR titles
 * missing from merge messages. Authorship is never read.
 */

const path = require('path')
const { fromRoot, readJson, writeJson } = require('../../_shared/fs-json')
const { sh, git } = require('../../_shared/sh')

const TITLE_CACHE = path.join(__dirname, '../.cache/pr-titles.json')

// Field and record separators no commit message contains.
const SEP = '\x1f'
const REC = '\x1e'

/** Merge-commit subject: `Merge pull request #N from owner/branch`. */
const MERGE_PR = /^Merge pull request #(\d+) from [^/]+\/(.+)$/
/** Squash-merge subject ending in `(#N)` (GitHub's default squash title). */
const SQUASH_PR = /\(#(\d+)\)\s*$/

/**
 * PR merges on the first-parent line of `ref`, oldest first. Includes both
 * merge commits and squash merges (so a squash like `#283` still lands in
 * the Release Notes).
 */
function readMergedPRs(ref) {
  const raw = git('log', ref, '--first-parent', '--reverse', `--format=%H${SEP}%cI${SEP}%s${SEP}%b${SEP}%P${REC}`)
  const prs = []
  const seen = new Set()
  for (const record of raw.split(REC)) {
    const [sha, mergedAt, subject, body, parents] = record.trim().split(SEP)
    if (!sha) continue
    const parentCount = (parents || '').trim() ? (parents || '').trim().split(/\s+/).length : 0
    const merge = MERGE_PR.exec(subject || '')
    const squash = !merge && parentCount === 1 ? SQUASH_PR.exec(subject || '') : null
    if (!merge && !squash) continue
    // Skip non-PR merges ("Merge branch 'sandbox' into …").
    if (parentCount > 1 && !merge) continue
    const number = Number((merge || squash)[1])
    if (seen.has(number)) continue
    seen.add(number)
    prs.push({
      number,
      sha,
      mergedAt,
      branch: merge ? merge[2].trim() : `squash-${number}`,
      title: merge ? (body || '').trim().split('\n')[0].trim() : (subject || '').replace(SQUASH_PR, '').trim(),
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
      const out = sh('gh', ['pr', 'list', '--state', 'merged', '--limit', '1000', '--json', 'number,title'], fromRoot())
      for (const { number, title } of JSON.parse(out)) cache[number] = title
      if (save) writeJson(TITLE_CACHE, cache)
    } catch {
      console.warn('! gh unavailable: PRs without a title in the merge message use their branch name')
    }
  }
  return cache
}

module.exports = { readMergedPRs, readFiles, prTitles }
