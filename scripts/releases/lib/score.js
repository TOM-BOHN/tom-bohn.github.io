'use strict'

/**
 * Investment (effort) and visitor impact scores, the tiers they suggest, and
 * the measured visual change from `npm run releases:shots` folded in.
 */

const { CONFIG } = require('./config')
const { DAY, ms } = require('./time')
const { VOCAB, round3, mean } = require('../shared')
const { lastSha } = require('./segment')

function rawInvestment(s) {
  const w = CONFIG.INVESTMENT_WEIGHTS
  return (
    Math.log10(1 + s.churn) * w.churn +
    Math.log10(1 + s.files) * w.files +
    Math.log2(1 + s.prs) * w.prs +
    (Math.min(s.spanDays, 14) / 14) * w.span +
    (Math.min(s.areas, 5) / 5) * w.areas
  )
}

/**
 * Visitor impact, 0–1. Without a visual-diff signal the score is rescaled
 * over the signals that exist, so thresholds hold.
 */
function impact(s, visual = null) {
  const w = CONFIG.IMPACT_WEIGHTS
  if (s.visitorShare === 0 && s.routes === 0 && s.content === 0) return 0
  // A new page earns the full "new surface" weight; new UI components half.
  const surface = s.routes > 0 ? 1 : s.components > 0 ? 0.5 : 0
  let score = surface * w.route + (Math.min(s.content, 3) / 3) * w.content + s.visitorShare * w.visitor
  let available = w.route + w.content + w.visitor
  if (visual != null) {
    score += visual * w.visual
    available += w.visual
  }
  return round3(score / available)
}

function suggestTier({ impact: imp, investment: inv, stats, prs }) {
  // Dependency bumps and security patches are upkeep even when they touch
  // visitor-facing code.
  if (imp === 0 || prs.every((p) => p.kind === 'upkeep')) return 'upkeep'
  if ((imp >= 0.7 && inv >= 0.6) || stats.routes >= 2) return 'milestone'
  if (imp >= 0.5 || stats.routes >= 1) return 'major'
  if (imp >= 0.2) return 'improvement'
  return 'polish'
}

const tierRank = (tier) => VOCAB.tierOrder.indexOf(tier)
const maxTier = (tiers) => tiers.reduce((best, t) => (tierRank(t) > tierRank(best) ? t : best), 'upkeep')

/** An initiative's impact and tier (a tier forced in releases.yml wins). */
function rate(initiative, visual = null) {
  initiative.impact = impact(initiative.stats, visual)
  initiative.suggestedTier = suggestTier(initiative)
  initiative.tier = initiative.forcedTier || initiative.suggestedTier
}

function scoreInitiatives(initiatives) {
  const raws = initiatives.map((i) => rawInvestment(i.stats))
  const max = Math.max(...raws, 1e-9)
  initiatives.forEach((i, idx) => {
    i.investment = round3(raws[idx] / max)
    rate(i)
  })
}

const thumbUrl = (sha, shotId) => `/images/releases/${sha.slice(0, 7)}/${shotId}.webp`

/** A captured shot as a release card shows it (before is null for a new page). */
const toScreenshot = (shot, sha, prevSha) => ({
  page: shot.path,
  label: shot.label,
  kind: shot.kind,
  change: shot.change,
  ...(shot.new ? { new: true } : {}),
  before: shot.new ? null : thumbUrl(prevSha, shot.id),
  after: thumbUrl(sha, shot.id),
})

/**
 * Fold measured visual change (content/releases/visual.json) into each
 * release's initiatives: a release's change is compared with the release
 * before it, and every initiative that touches visitor-facing code gets it as
 * the impact's visual signal. Tiers are re-suggested; segmentation stays as is.
 */
function applyVisual(releases, visual) {
  if (!visual) return
  const thumbs = new Set(visual.thumbnails || [])
  releases.forEach((r, idx) => {
    const sha = lastSha(r)
    const prev = idx > 0 ? lastSha(releases[idx - 1]) : null
    const diff = visual.diffs?.[sha]
    // The first release: every captured page is new; no score to fold in.
    if (!prev && diff && diff.before === null) {
      r.screenshots = (diff.shots || [])
        .filter((shot) => shot.show)
        .map((shot) => toScreenshot({ ...shot, change: 1, new: true }, sha, null))
      return
    }
    if (!prev || !diff || diff.before !== prev) return
    const pages = (visual.pages || []).map((p) => {
      const widths = Object.values(diff.pages[p.path] || {})
      return { ...p, change: round3(mean(widths)) }
    })
    const change = round3(mean(pages.map((p) => p.change)))
    const score = Math.min(1, change / CONFIG.VISUAL_FULL_CHANGE)
    r.visual = { change, pages }
    // Shots the capture marked to show (new page types, or 5%+ change), new first, then biggest change.
    const shown = (diff.shots || []).filter((shot) => shot.show && thumbs.has(sha.slice(0, 7)))
    if (shown.length) {
      r.screenshots = shown
        .sort((a, b) => Number(!!b.new) - Number(!!a.new) || b.change - a.change)
        .map((shot) => toScreenshot(shot, sha, prev))
    }
    for (const i of r.initiatives) {
      if (i.prs.every((p) => p.kind === 'upkeep')) continue
      rate(i, score)
    }
  })
}

function scoreReleases(releases) {
  const raws = releases.map((r) => {
    const s = {
      churn: r.initiatives.reduce((n, i) => n + i.stats.churn, 0),
      files: r.initiatives.reduce((n, i) => n + i.stats.files, 0),
      prs: r.prs.length,
      spanDays: (ms(r.to) - ms(r.from)) / DAY,
      areas: new Set(r.initiatives.flatMap((i) => i.areas)).size,
    }
    return rawInvestment(s)
  })
  const max = Math.max(...raws, 1e-9)
  releases.forEach((r, idx) => {
    r.investment = round3(raws[idx] / max)
    // Upkeep doesn't change what visitors see, even when it touches their code.
    r.impact = Math.max(0, ...r.initiatives.filter((i) => i.tier !== 'upkeep').map((i) => i.impact))
    r.suggestedTier = maxTier(r.initiatives.map((i) => i.tier))
  })
}

module.exports = { tierRank, scoreInitiatives, applyVisual, scoreReleases }
