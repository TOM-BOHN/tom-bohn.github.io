'use strict'

/**
 * Hand-written corrections from content/releases/releases.yml (forced
 * initiatives, splits, merges, titles, tiers) and per-release notes in
 * content/releases/<id>.md.
 */

const fs = require('fs')
const path = require('path')
const matter = require('gray-matter')
const { fromRoot } = require('../../_shared/fs-json')
const { readOverrides } = require('../shared')
const { ms } = require('./time')
const { releaseOf } = require('./segment')
const { tierRank } = require('./score')

const NOTES_DIR = fromRoot('content/releases')
const noteFile = (id) => path.join(NOTES_DIR, `${id}.md`)

/** YAML parses bare dates as UTC-midnight Date objects; keep them as YYYY-MM-DD. */
const ymd = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? '' : String(v))

function loadOverrides() {
  const data = readOverrides()
  const initiatives = data.initiatives || []
  return {
    eras: (data.eras || []).map((e) => ({ id: e.id, title: e.title, from: ymd(e.from), to: ymd(e.to) })),
    initiatives,
    /** Initiatives listed with `prs:`: grouped as listed, whatever the clustering says. */
    forcedInitiatives: initiatives.filter((f) => Array.isArray(f.prs)),
    releases: data.releases || [],
  }
}

/** A forced initiative that spans a quiet gap pulls its bursts into one. */
function joinForcedBursts(bursts, overrides) {
  for (const f of overrides.forcedInitiatives) {
    const hit = bursts.filter((b) => b.some((p) => f.prs.includes(p.number)))
    if (hit.length > 1) {
      const merged = hit.flat().sort((a, b) => ms(a.mergedAt) - ms(b.mergedAt))
      const at = bursts.indexOf(hit[0])
      bursts = bursts.filter((b) => !hit.includes(b))
      bursts.splice(at, 0, merged)
    }
  }
  return bursts
}

/** Title and tier overrides for initiatives matched by `id:` or `pr:`. */
function applyInitiativeOverrides(initiatives, overrides) {
  for (const o of overrides.initiatives) {
    if (Array.isArray(o.prs)) continue
    const it = initiatives.find((i) => i.id === o.id || (o.pr != null && i.prs.some((p) => p.number === o.pr)))
    if (!it) {
      console.warn(`! releases.yml: no initiative matches ${JSON.stringify(o)}`)
      continue
    }
    if (o.title) it.title = o.title
    if (o.tier) it.forcedTier = o.tier
  }
}

/** PR numbers a release override starts a new release at. */
const forcedCuts = (overrides) =>
  new Set(overrides.releases.filter((o) => o.split_before_pr).map((o) => o.split_before_pr))

/** A release override matches by `pr:` (any PR in the release) or by `id:`. */
function findRelease(releases, o) {
  if (o.pr != null) return releases.find((r) => r.prs.some((p) => p.number === o.pr))
  return releases.find((r) => r.id === o.id)
}

function applyReleaseMerges(releases, overrides) {
  for (const o of overrides.releases) {
    if (!Array.isArray(o.merge_prs)) continue
    // Merge every release from the one holding the first listed PR through
    // the one holding the last, including any in between.
    const idx = o.merge_prs
      .map((n) => releases.findIndex((r) => r.prs.some((p) => p.number === n)))
      .filter((i) => i >= 0)
    if (!idx.length) continue
    const targets = releases.slice(Math.min(...idx), Math.max(...idx) + 1)
    if (targets.length < 2) continue
    const merged = releaseOf(targets.flatMap((r) => r.initiatives))
    const first = releases.indexOf(targets[0])
    releases = releases.filter((r) => !targets.includes(r))
    releases.splice(first, 0, merged)
  }
  return releases.sort((a, b) => ms(a.from) - ms(b.from))
}

/** Tier, title and summary: the suggestion, then releases.yml, then the release's note. */
function applyReleaseOverrides(releases, overrides) {
  for (const r of releases) r.tier = r.suggestedTier
  for (const o of overrides.releases) {
    if (!o.title && !o.tier && !o.summary) continue
    const pr = o.pr ?? o.split_before_pr ?? (Array.isArray(o.merge_prs) ? o.merge_prs[0] : undefined)
    const r = findRelease(releases, pr != null ? { pr } : o)
    if (!r) {
      console.warn(`! releases.yml: no release matches ${JSON.stringify(o)}`)
      continue
    }
    if (o.title) r.title = o.title
    if (o.tier) r.tier = o.tier
    if (o.summary) r.summary = o.summary
  }
  for (const r of releases) {
    const note = readNote(r.id)
    if (note?.title) r.title = note.title
    if (note?.summary) r.summary = note.summary
    if (!r.title) {
      const lead = [...r.initiatives].sort((a, b) => tierRank(b.tier) - tierRank(a.tier) || b.investment - a.investment)
      r.title = r.tier === 'upkeep' ? 'Upkeep' : lead.slice(0, 2).map((i) => i.title).join(' · ')
    }
  }
}

function readNote(id) {
  const file = noteFile(id)
  if (!fs.existsSync(file)) return null
  const { data, content } = matter(fs.readFileSync(file, 'utf8'))
  return { title: data.title, summary: content.trim() || undefined }
}

module.exports = {
  noteFile,
  loadOverrides,
  joinForcedBursts,
  applyInitiativeOverrides,
  forcedCuts,
  applyReleaseMerges,
  applyReleaseOverrides,
}
