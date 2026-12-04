#!/usr/bin/env node
'use strict'

/**
 * Build data/releases.json: the site's merged PRs grouped into initiatives and
 * releases, scored for investment and visitor impact, with hand-written
 * overrides from content/releases/releases.yml applied on top.
 *
 * Spec: docs/specs/release-notes-timeline.md · Steps: scripts/releases/lib/
 *
 * Usage:
 *   npm run releases                 # write data/releases.json + note stubs
 *   npm run releases -- --dry-run    # print the summary, write nothing
 *   npm run releases -- --refresh    # re-fetch PR titles from GitHub
 *   npm run releases -- --ref main   # read history from another ref
 *
 * Everything comes from git (merge commits on the first-parent line of
 * origin/sandbox). `gh` is used only to fill PR titles missing from merge
 * commit messages; titles are cached in scripts/releases/.cache/ and the
 * script falls back to the branch name when gh is unavailable.
 *
 * Deliberately absent: commit authorship. Nothing here reads or records who
 * (or what) wrote a change.
 */

const path = require('path')
const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')
const { flag, option } = require('../_shared/cli')
const { RELEASES_FILE, VISUAL_FILE } = require('./shared')
const { readMergedPRs, readFiles, prTitles } = require('./lib/git')
const { fillTitles, classifyPR } = require('./lib/classify')
const { splitBursts, clusterInitiatives } = require('./lib/cluster')
const { splitByScope, releaseOf, foldReleases, assignIds } = require('./lib/segment')
const { scoreInitiatives, applyVisual, scoreReleases } = require('./lib/score')
const {
  loadOverrides,
  joinForcedBursts,
  applyInitiativeOverrides,
  forcedCuts,
  applyReleaseMerges,
  applyReleaseOverrides,
} = require('./lib/overrides')
const { toReleasesData, warnIdChanges, printSummary, stubNotes } = require('./lib/output')

const DRY_RUN = flag('--dry-run')
const REFRESH = flag('--refresh')
const REF = option('--ref', 'origin/sandbox')

function main() {
  const overrides = loadOverrides()
  const prs = readMergedPRs(REF)
  if (!prs.length) throw new Error(`No merged PRs found on ${REF}`)
  fillTitles(prs, prTitles(prs, { refresh: REFRESH, save: !DRY_RUN }))
  for (const pr of prs) {
    pr.files = readFiles(pr)
    classifyPR(pr)
  }

  // Pass 1: intensity (bursts). Pass 2: scope (initiatives within a burst).
  const bursts = joinForcedBursts(splitBursts(prs), overrides)
  const burstInits = bursts.map((b) => clusterInitiatives(b, overrides.forcedInitiatives))
  const allInits = burstInits.flat()
  applyInitiativeOverrides(allInits, overrides)
  scoreInitiatives(allInits)

  const cuts = forcedCuts(overrides)
  let releases = burstInits.flatMap((inits) => splitByScope(inits, cuts).map(releaseOf))
  releases = foldReleases(releases)
  releases = applyReleaseMerges(releases, overrides)
  applyVisual(releases, readJson(VISUAL_FILE, null))
  scoreReleases(releases)
  assignIds(releases)
  applyReleaseOverrides(releases, overrides)

  warnIdChanges(releases, readJson(RELEASES_FILE, null))
  const output = toReleasesData(prs, releases, overrides.eras)
  printSummary(releases)

  if (DRY_RUN) {
    console.log('\n(dry run: nothing written)')
    return
  }
  writeJson(RELEASES_FILE, output)
  console.log(`\nWrote ${path.relative(fromRoot(), RELEASES_FILE)}`)
  stubNotes(releases)
}

main()
