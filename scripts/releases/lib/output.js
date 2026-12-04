'use strict'

/** data/releases.json's shape, the printed summary table, id-change warnings and note stubs. */

const fs = require('fs')
const path = require('path')
const { VOCAB, repoUrl } = require('../shared')
const { isoDate } = require('./time')
const { cleanTitle } = require('./classify')
const { lastSha } = require('./segment')
const { growthAt, activity } = require('./activity')
const { noteFile } = require('./overrides')

function eraFor(release, eras) {
  const day = isoDate(release.from)
  const era = eras.find((e) => day >= e.from && day <= (e.to || '9999-12-31'))
  return era ? era.id : null
}

/** The JSON the site reads (types: lib/releaseModel.ts), releases newest first. */
function toReleasesData(prs, releases, eras) {
  const repo = repoUrl()
  return {
    generatedAt: prs[prs.length - 1].mergedAt,
    totals: {
      prs: prs.length,
      releases: releases.length,
      firstMerge: isoDate(prs[0].mergedAt),
      lastMerge: isoDate(prs[prs.length - 1].mergedAt),
    },
    activity: activity(prs),
    eras,
    releases: [...releases].reverse().map((r) => ({
      id: r.id,
      title: r.title,
      ...(r.summary ? { summary: r.summary } : {}),
      era: eraFor(r, eras),
      from: isoDate(r.from),
      to: isoDate(r.to),
      tier: r.tier,
      investment: r.investment,
      impact: r.impact,
      commit: lastSha(r),
      ...(r.visual ? { visual: { change: r.visual.change, pages: r.visual.pages.map(({ path: page, label, change }) => ({ page, label, change })) } } : {}),
      ...(r.screenshots?.length ? { screenshots: r.screenshots } : {}),
      growth: growthAt(lastSha(r)),
      initiatives: r.initiatives.map((i) => ({
        id: i.id,
        title: i.title,
        tier: i.tier,
        kind: i.kind,
        areas: i.areas,
        investment: i.investment,
        impact: i.impact,
        prs: i.prs.map((p) => ({
          number: p.number,
          title: cleanTitle(p.title),
          mergedAt: p.mergedAt,
          url: `${repo}/pull/${p.number}`,
        })),
      })),
    })),
  }
}

/** Ids should be stable: warn when a release's first PR now maps to a different id. */
function warnIdChanges(releases, previous) {
  if (!previous) return
  const oldIdByPR = new Map(previous.releases.map((r) => [r.initiatives[0]?.prs[0]?.number, r.id]))
  for (const r of releases) {
    const old = oldIdByPR.get(r.prs[0].number)
    if (old && old !== r.id) console.warn(`! release id changed: ${old} → ${r.id} (rename content/releases/${old}.md if it exists)`)
  }
}

function printSummary(releases) {
  const pad = (s, n) => String(s).padEnd(n)
  console.log(`\n${pad('Release', 11)}${pad('Dates', 25)}${pad('PRs', 5)}${pad('Tier', 16)}${pad('Inv', 6)}${pad('Imp', 6)}Title`)
  for (const r of releases) {
    const dates = `${isoDate(r.from)} → ${isoDate(r.to)}`
    const tier = VOCAB.tierLabel[r.tier] + (r.tier !== r.suggestedTier ? '*' : '')
    console.log(`${pad(r.id, 11)}${pad(dates, 25)}${pad(r.prs.length, 5)}${pad(tier, 16)}${pad(r.investment.toFixed(2), 6)}${pad(r.impact.toFixed(2), 6)}${r.title}`)
    for (const i of r.initiatives) {
      const t = VOCAB.tierLabel[i.tier] + (i.forcedTier && i.forcedTier !== i.suggestedTier ? '*' : '')
      console.log(`  · ${pad(t, 16)}${pad(i.kind, 9)}${pad(i.investment.toFixed(2), 6)}${pad(i.impact.toFixed(2), 6)}${i.title}  [${i.prs.map((p) => '#' + p.number).join(' ')}]`)
    }
  }
  console.log('\n* = tier set in content/releases/releases.yml')
}

/** Stub a note for each headline (Milestone / Major) release that lacks one. */
function stubNotes(releases) {
  const missing = releases.filter((r) => VOCAB.headlineTiers.includes(r.tier) && !fs.existsSync(noteFile(r.id)))
  for (const r of missing) {
    fs.mkdirSync(path.dirname(noteFile(r.id)), { recursive: true })
    fs.writeFileSync(noteFile(r.id), `---\ntitle: ${JSON.stringify(r.title)}\n---\n`)
    console.log(`  stubbed content/releases/${r.id}.md: add a 1–3 sentence summary`)
  }
}

module.exports = { toReleasesData, warnIdChanges, printSummary, stubNotes }
