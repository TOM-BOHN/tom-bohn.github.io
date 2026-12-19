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

/** Closed PRs read per request, and the most pages read (a guard; the repo has far fewer). */
const PER_PAGE = 100
const MAX_PAGES = 50

/**
 * Every merged PR's title, by number, from GitHub's REST API through `gh api`, a page at
 * a time. Not `gh pr list`: it needs GraphQL, which cloud agent sessions refuse, and
 * without titles the release entries fall back to branch names (and their ids change).
 */
function mergedPrTitles() {
  const titles = {}
  for (let page = 1; page <= MAX_PAGES; page++) {
    const query = `repos/{owner}/{repo}/pulls?state=closed&per_page=${PER_PAGE}&page=${page}`
    const out = sh('gh', ['api', query, '--jq', '.[] | [.number, .title, .merged_at != null]'], fromRoot())
    const rows = out.split('\n').filter(Boolean).map((line) => JSON.parse(line))
    for (const [number, title, merged] of rows) if (merged) titles[number] = title
    if (rows.length < PER_PAGE) break
  }
  return titles
}

/**
 * PR titles by number, cached across runs. GitHub is asked only when a PR has
 * no title in its merge message and none cached; `save: false` leaves the
 * cache file alone.
 */
function prTitles(prs, { refresh, save }) {
  const cache = refresh ? {} : readJson(TITLE_CACHE, {})
  const missing = prs.filter((pr) => !pr.title && !cache[pr.number])
  if (missing.length) {
    try {
      Object.assign(cache, mergedPrTitles())
      if (save) writeJson(TITLE_CACHE, cache)
    } catch {
      console.warn('! gh unavailable: PRs without a title in the merge message use their branch name')
    }
  }
  return cache
}

module.exports = { readMergedPRs, readFiles, prTitles }
