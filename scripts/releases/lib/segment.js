'use strict'

/**
 * Initiatives → releases: split oversized bursts at their biggest quiet gap,
 * fold upkeep and tiny releases into neighbors, and give each an id.
 */

const { CONFIG } = require('./config')
const { DAY, ms, isoDate } = require('./time')

const prCount = (inits) => inits.reduce((n, i) => n + i.prs.length, 0)
const nonUpkeep = (inits) => inits.filter((i) => i.tier !== 'upkeep').length

/** `forcedCuts`: PR numbers releases.yml starts a new release at (`split_before_pr`). */
function splitByScope(inits, forcedCuts) {
  inits.sort((a, b) => ms(a.from) - ms(b.from) || a.prs[0].number - b.prs[0].number)
  const forcedAt = inits.findIndex((it, idx) => idx > 0 && it.prs.some((p) => forcedCuts.has(p.number)))
  const oversized = prCount(inits) > CONFIG.MAX_PRS_PER_RELEASE || nonUpkeep(inits) > CONFIG.MAX_INITIATIVES_PER_RELEASE
  if (forcedAt < 0 && (!oversized || inits.length < 2)) return [inits]

  let cut = forcedAt
  if (cut < 0) {
    // Best cut: the largest quiet gap between everything before and the next
    // initiative; ties go to the most balanced split.
    let best = { gap: -Infinity, balance: Infinity }
    let latestEnd = -Infinity
    for (let i = 1; i < inits.length; i++) {
      latestEnd = Math.max(latestEnd, ms(inits[i - 1].to))
      const gap = ms(inits[i].from) - latestEnd
      const balance = Math.abs(prCount(inits.slice(0, i)) - prCount(inits.slice(i)))
      if (gap > best.gap || (gap === best.gap && balance < best.balance)) best = { gap, balance, i }
    }
    cut = best.i
  }
  return [...splitByScope(inits.slice(0, cut), forcedCuts), ...splitByScope(inits.slice(cut), forcedCuts)]
}

function releaseOf(inits) {
  const prs = inits.flatMap((i) => i.prs).sort((a, b) => ms(a.mergedAt) - ms(b.mergedAt))
  return { initiatives: inits, prs, from: prs[0].mergedAt, to: prs[prs.length - 1].mergedAt }
}

/** A release's last merge commit: what the site looked like when it shipped. */
const lastSha = (release) => release.prs[release.prs.length - 1].sha

function foldReleases(releases) {
  const isUpkeep = (r) => r.initiatives.every((i) => i.tier === 'upkeep')
  const isTiny = (r) =>
    r.prs.length <= CONFIG.TINY_RELEASE_PRS && r.initiatives.every((i) => i.tier === 'upkeep' || i.tier === 'polish')
  // Consecutive upkeep-only releases become one band.
  let out = []
  for (const r of releases) {
    const prev = out[out.length - 1]
    if (prev && isUpkeep(prev) && isUpkeep(r)) out[out.length - 1] = releaseOf([...prev.initiatives, ...r.initiatives])
    else out.push(r)
  }
  // Tiny low-tier releases fold into the closest neighbor within the window.
  let changed = true
  while (changed) {
    changed = false
    for (let i = 0; i < out.length; i++) {
      const r = out[i]
      if (!isTiny(r) || isUpkeep(r)) continue
      const gapPrev = i > 0 ? ms(r.from) - ms(out[i - 1].to) : Infinity
      const gapNext = i < out.length - 1 ? ms(out[i + 1].from) - ms(r.to) : Infinity
      const j = gapPrev <= gapNext ? i - 1 : i + 1
      if (Math.min(gapPrev, gapNext) > CONFIG.FOLD_WINDOW_DAYS * DAY) continue
      const [a, b] = j < i ? [out[j], r] : [r, out[j]]
      out.splice(Math.min(i, j), 2, releaseOf([...a.initiatives, ...b.initiatives]))
      changed = true
      break
    }
  }
  return out
}

/** `YYYY-MM-a`, `YYYY-MM-b`, … in order within each month. */
function assignIds(releases) {
  const perMonth = {}
  for (const r of releases) {
    const month = isoDate(r.from).slice(0, 7)
    const n = perMonth[month] || 0
    perMonth[month] = n + 1
    r.id = `${month}-${String.fromCharCode(97 + n)}`
  }
}

module.exports = { splitByScope, releaseOf, lastSha, foldReleases, assignIds }
