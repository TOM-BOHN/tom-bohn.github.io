'use strict'

/**
 * PRs → bursts (by quiet gaps) → initiatives (by session, branch stem,
 * Dependabot, or same area merged close together), with each initiative's
 * stats for scoring.
 */

const { CONFIG } = require('./config')
const { HOUR, DAY, ms } = require('./time')
const { VISITOR_AREAS, humanize, cleanTitle } = require('./classify')

function splitBursts(prs) {
  const bursts = []
  let current = []
  for (const pr of prs) {
    const prev = current[current.length - 1]
    if (prev && ms(pr.mergedAt) - ms(prev.mergedAt) > CONFIG.QUIET_GAP_DAYS * DAY) {
      bursts.push(current)
      current = []
    }
    current.push(pr)
  }
  if (current.length) bursts.push(current)
  return bursts
}

/** Union-find over PR numbers. */
function makeDSU(items) {
  const parent = new Map(items.map((x) => [x, x]))
  const find = (x) => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x)))
  const union = (a, b) => parent.set(find(a), find(b))
  return { find, union }
}

const GENERIC_STEMS = new Set(['sandbox', 'main', 'dependabot'])
const stemKey = (stem) => stem.split('-').slice(0, 2).join('-')

/** `forced`: initiatives listed with `prs:` in releases.yml, which always group as listed. */
function clusterInitiatives(burst, forced) {
  const dsu = makeDSU(burst.map((p) => p.number))
  const byNumber = new Map(burst.map((p) => [p.number, p]))
  const forcedOf = new Map()
  for (const f of forced) for (const n of f.prs) if (byNumber.has(n)) forcedOf.set(n, f.id)

  const joinBy = (keyFn) => {
    const first = new Map()
    for (const pr of burst) {
      if (forcedOf.has(pr.number)) continue
      const key = keyFn(pr)
      if (!key) continue
      if (first.has(key)) dsu.union(pr.number, first.get(key))
      else first.set(key, pr.number)
    }
  }
  for (const f of forced) {
    const inBurst = f.prs.filter((n) => byNumber.has(n))
    for (const n of inBurst.slice(1)) dsu.union(n, inBurst[0])
  }
  joinBy((pr) => (pr.kind === 'upkeep' && pr.branch.match(/^(dependabot|deps)\/|alert-autofix/) ? 'upkeep' : null))
  joinBy((pr) => (pr.session ? `session:${pr.session}` : null))
  joinBy((pr) => (GENERIC_STEMS.has(pr.stem) || pr.kind === 'upkeep' ? null : `stem:${stemKey(pr.stem)}`))
  // Adjacent single PRs with the same main area, merged close together, that
  // no stronger signal has already grouped.
  const groupSize = (n) => burst.filter((p) => dsu.find(p.number) === dsu.find(n)).length
  for (let i = 1; i < burst.length; i++) {
    const a = burst[i - 1]
    const b = burst[i]
    if (forcedOf.has(a.number) || forcedOf.has(b.number)) continue
    if (a.kind === 'upkeep' || b.kind === 'upkeep') continue
    if (a.primaryArea !== b.primaryArea) continue
    if (ms(b.mergedAt) - ms(a.mergedAt) > CONFIG.AREA_JOIN_HOURS * HOUR) continue
    if (groupSize(a.number) > 1 || groupSize(b.number) > 1) continue
    dsu.union(b.number, a.number)
  }

  const groups = new Map()
  for (const pr of burst) {
    const root = dsu.find(pr.number)
    if (!groups.has(root)) groups.set(root, [])
    groups.get(root).push(pr)
  }
  return [...groups.values()].map((prs) => {
    const forcedId = forcedOf.get(prs[0].number)
    return makeInitiative(prs, forced.find((f) => f.id === forcedId))
  })
}

function makeInitiative(prs, forced) {
  prs.sort((a, b) => ms(a.mergedAt) - ms(b.mergedAt))
  const areas = new Set()
  const kindWeight = {}
  const areaChurn = {}
  let churn = 0
  let files = 0
  let routes = 0
  let content = 0
  let components = 0
  for (const pr of prs) {
    pr.areas.forEach((a) => areas.add(a))
    kindWeight[pr.kind] = (kindWeight[pr.kind] || 0) + pr.churn + 1
    for (const [a, c] of Object.entries(pr.areaChurn)) areaChurn[a] = (areaChurn[a] || 0) + c
    churn += pr.churn
    files += pr.fileCount
    routes += pr.addedRoutes
    content += pr.addedContent
    components += pr.addedComponents
  }
  const kind = Object.entries(kindWeight).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0]
  const visitorChurn = Object.entries(areaChurn)
    .filter(([a]) => VISITOR_AREAS.has(a))
    .reduce((s, [, c]) => s + c, 0)
  const visitorShare = churn > 0
    ? visitorChurn / churn
    : prs.some((p) => p.areas.some((a) => VISITOR_AREAS.has(a))) ? 0.5 : 0
  const primaryArea = Object.entries(areaChurn).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] || 'design'

  // Title: forced > shared stem (multi-PR) > the biggest PR's title.
  let title = forced?.title
  const stems = new Set(prs.map((p) => stemKey(p.stem)))
  if (!title && kind === 'upkeep' && prs.every((p) => p.kind === 'upkeep')) title = 'Dependency & security upkeep'
  if (!title && prs.length > 1 && stems.size === 1 && !GENERIC_STEMS.has(prs[0].stem)) title = humanize(stemKey(prs[0].stem))
  if (!title) title = cleanTitle([...prs].sort((a, b) => b.churn - a.churn || a.number - b.number)[0].title)

  const first = prs[0]
  const id = forced?.id || (GENERIC_STEMS.has(first.stem) ? `pr-${first.number}` : `${stemKey(first.stem)}-${first.number}`)
  return {
    id,
    title,
    forcedTier: forced?.tier,
    kind,
    primaryArea,
    areas: [...areas].sort(),
    prs,
    stats: {
      churn,
      files,
      prs: prs.length,
      spanDays: (ms(prs[prs.length - 1].mergedAt) - ms(first.mergedAt)) / DAY,
      areas: areas.size,
      routes,
      content,
      components,
      visitorShare,
    },
    from: first.mergedAt,
    to: prs[prs.length - 1].mergedAt,
  }
}

module.exports = { splitBursts, clusterInitiatives }
