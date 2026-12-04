#!/usr/bin/env node
'use strict'

/**
 * Build data/releases.json: the site's merged PRs grouped into initiatives and
 * releases, scored for investment and visitor impact, with hand-written
 * overrides from content/releases/releases.yml applied on top.
 *
 * Spec: docs/specs/release-notes-timeline.md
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

const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const matter = require('gray-matter')
const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')

// ---------------------------------------------------------------------------
// Tunables (see spec §3 and §4)
// ---------------------------------------------------------------------------

const CONFIG = {
  /** Start a new burst when nothing merged for this long. */
  QUIET_GAP_DAYS: 5,
  /** Split a release when it holds more PRs than this… */
  MAX_PRS_PER_RELEASE: 15,
  /** …or more non-upkeep initiatives than this. */
  MAX_INITIATIVES_PER_RELEASE: 6,
  /** Fold a release of ≤ this many low-tier PRs into a close neighbor. */
  TINY_RELEASE_PRS: 2,
  FOLD_WINDOW_DAYS: 14,
  /** Area-overlap clustering: neighbors this close with the same main area join. */
  AREA_JOIN_HOURS: 12,
  INVESTMENT_WEIGHTS: { churn: 0.4, files: 0.2, prs: 0.2, span: 0.1, areas: 0.1 },
  IMPACT_WEIGHTS: { route: 0.35, content: 0.2, visitor: 0.2, visual: 0.25 },
  /** Average share of pixels changed (pages × widths) that counts as a full visual signal. */
  VISUAL_FULL_CHANGE: 0.35,
}

const REPO_URL = 'https://github.com/TOM-BOHN/tom-bohn.github.io'
const OUT_FILE = fromRoot('data/releases.json')
const OVERRIDES_FILE = fromRoot('content/releases/releases.yml')
const NOTES_DIR = fromRoot('content/releases')
const CACHE_FILE = path.join(__dirname, '.cache/pr-titles.json')
const VISUAL_FILE = fromRoot('content/releases/visual.json')

const TIER_ORDER = ['upkeep', 'polish', 'improvement', 'major', 'milestone']
const TIER_LABEL = {
  milestone: 'Milestone',
  major: 'Major feature',
  improvement: 'Improvement',
  polish: 'Polish & fixes',
  upkeep: 'Upkeep',
}

const VISITOR_AREAS = new Set(['projects', 'blog', 'xanga', 'hub', 'v2me', 'home', 'design'])

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const argv = process.argv.slice(2)
const flag = (name) => argv.includes(name)
const option = (name, fallback) => {
  const i = argv.indexOf(name)
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback
}
const DRY_RUN = flag('--dry-run')
const REFRESH = flag('--refresh')
const REF = option('--ref', 'origin/sandbox')

// ---------------------------------------------------------------------------
// Git helpers
// ---------------------------------------------------------------------------

function git(...args) {
  return execFileSync('git', args, { cwd: fromRoot(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
}

const HOUR = 3600 * 1000
const DAY = 24 * HOUR
const ms = (iso) => new Date(iso).getTime()
/** Calendar date as the merge was recorded (commit-local time zone), not UTC. */
const isoDate = (iso) => String(iso).slice(0, 10)

// ---------------------------------------------------------------------------
// 1. Read merged PRs
// ---------------------------------------------------------------------------

const SEP = '\x1f'
const REC = '\x1e'

function readMergedPRs() {
  const raw = git('log', REF, '--merges', '--first-parent', '--reverse', `--format=%H${SEP}%cI${SEP}%s${SEP}%b${REC}`)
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

/** Fill titles missing from merge messages via gh, cached across runs. */
function fillTitles(prs) {
  const cache = REFRESH ? {} : readJson(CACHE_FILE, {})
  const missing = prs.filter((pr) => !pr.title && !cache[pr.number])
  if (missing.length) {
    try {
      const out = execFileSync(
        'gh',
        ['pr', 'list', '--state', 'merged', '--limit', '1000', '--json', 'number,title'],
        { cwd: fromRoot(), encoding: 'utf8' },
      )
      for (const { number, title } of JSON.parse(out)) cache[number] = title
      if (!DRY_RUN) writeJson(CACHE_FILE, cache)
    } catch {
      console.warn('! gh unavailable: PRs without a title in the merge message use their branch name')
    }
  }
  for (const pr of prs) {
    if (!pr.title) pr.title = cache[pr.number] || humanize(branchStem(pr.branch).stem)
  }
}

// ---------------------------------------------------------------------------
// 2. Classify files → areas, PRs → kinds
// ---------------------------------------------------------------------------

/** First match wins. Order matters: specific paths before broad ones. */
const AREA_RULES = [
  ['deps', /^package-lock\.json$|^package\.json$/],
  ['pipeline', /^\.github\/|^scripts\/_shared\/|^next\.config\.js$|^eslint\.config|^tsconfig|^postcss\.config|^\.nvmrc$|^CNAME$|^\.gitignore$|^scripts\/releases\//],
  ['docs', /^[^/]+\.md$|^\.cursor\/|^\.claude\/|^docs\/|^content\/releases\/|\/README\.md$/],
  ['projects', /^content\/projects\/|^components\/projects\/|^app\/projects\/|^data\/projects\.json$|^data\/featured-repos\.json$|^public\/images\/projects\/|^scripts\/projects\/|^lib\/projects?/],
  ['blog', /^content\/blog\/|^components\/blog\/|^app\/blog\/|^app\/feed\.xml|^scripts\/blog\/|^data\/medium-homepage\.json$|^public\/images\/blog\/|^lib\/(blog|medium)/],
  ['xanga', /^components\/xanga\/|^data\/music\.json$|Xanga/],
  ['hub', /^app\/(hub|certifications|links)\/|^components\/(hub|links)\/|^data\/(hub|learning|badges)\/|^data\/links\.json$|^public\/(badges|education)\/|^scripts\/[a-z]+-badge\/|^lib\/(hub|learning|links)/],
  ['v2me', /^app\/v2me\/|^components\/v2me\/|^lib\/v2me|^data\/v2me\.json$/],
  ['home', /^app\/page\.tsx$|^app\/(about|contact)\/|^components\/(home|about|contact)\//],
  ['design', /.*/],
]

/** Files that say little about effort: generated, synced or binary. */
const CHURN_EXCLUDE = /^package-lock\.json$|^data\/releases\.json$|^data\/medium-homepage\.json$|^public\/images\/|^public\/badges\/|^content\/blog\/|\.(png|jpe?g|webp|gif|svg|ico|pdf)$/

function areaOf(file) {
  for (const [area, re] of AREA_RULES) if (re.test(file)) return area
  return 'design'
}

function branchStem(branch) {
  if (/^dependabot\//.test(branch)) return { prefix: 'dependabot', stem: 'dependabot', session: null }
  const slash = branch.lastIndexOf('/')
  const prefix = slash >= 0 ? branch.slice(0, slash) : ''
  let stem = slash >= 0 ? branch.slice(slash + 1) : branch
  let session = null
  const m = /-([0-9a-f]{4,6})$/.exec(stem)
  // Session hashes are hex; all-digit tails are years or numbers, not sessions.
  if (m && stem.length > m[0].length && !/^\d+$/.test(m[1])) {
    session = m[1]
    stem = stem.slice(0, -m[0].length)
  }
  return { prefix, stem, session }
}

function humanize(stem) {
  const s = stem.replace(/[-_]+/g, ' ').trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Conventional-commit prefixes and noise stripped from PR titles for display. */
function cleanTitle(title) {
  return title
    .replace(/^(feat|fix|content|docs|chore|refactor|style)(\([^)]*\))?!?:\s*/i, '')
    .replace(/\s*\(Fixes #\d+\)\s*$/i, '')
    .replace(/^./, (c) => c.toUpperCase())
}

const BRANCH_KIND = { feat: 'feature', fix: 'fix', content: 'content', docs: 'docs', deps: 'upkeep' }

function classifyPR(pr) {
  const { prefix, stem, session } = branchStem(pr.branch)
  pr.stem = stem
  pr.session = session
  pr.areaChurn = {}
  pr.churn = 0
  pr.fileCount = 0
  pr.addedRoutes = 0
  pr.addedContent = 0
  pr.addedComponents = 0
  for (const f of pr.files) {
    const area = areaOf(f.path)
    const included = !CHURN_EXCLUDE.test(f.path)
    const churn = included ? f.additions + f.deletions : 0
    pr.areaChurn[area] = (pr.areaChurn[area] || 0) + churn
    if (included) {
      pr.churn += churn
      pr.fileCount += 1
    }
    if (f.added && /^app\/(.+\/)?page\.tsx$/.test(f.path)) pr.addedRoutes += 1
    if (f.added && /^components\/.+\.tsx$/.test(f.path) && VISITOR_AREAS.has(areaOf(f.path))) pr.addedComponents += 1
    if (f.added && /^content\/(projects|blog)\/[^/]+\.md$/.test(f.path) && !/README\.md$/.test(f.path)) pr.addedContent += 1
  }
  pr.areas = Object.keys(pr.areaChurn).sort()
  const ranked = Object.entries(pr.areaChurn).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  pr.primaryArea = ranked.length ? ranked[0][0] : 'design'

  // Dependabot, CodeQL autofixes and the deploy skill's release-notes refresh PRs.
  const isUpkeepBranch = prefix === 'dependabot' || /^alert-autofix/.test(stem) || /release-notes-refresh/.test(pr.branch)
  const titleKind = /^(chore|fix)\(deps(-dev)?\)/i.test(pr.title)
    ? 'upkeep'
    : (/^(feat|fix|content|docs)\b/i.exec(pr.title) || [])[1]
  const keyword = /^(revert|fix)\b/i.test(pr.title) || /^(revert|fix)-/.test(stem)
    ? 'fix'
    : /\b(migrat|upgrade)/i.test(pr.title + ' ' + stem) ? 'upkeep' : null
  const onlyAreas = (set) => pr.areas.length > 0 && pr.areas.every((a) => set.includes(a))
  pr.kind = isUpkeepBranch
    ? 'upkeep'
    : BRANCH_KIND[prefix.split('/').pop()] ||
      BRANCH_KIND[(titleKind || '').toLowerCase()] ||
      (titleKind === 'upkeep' ? 'upkeep' : null) ||
      keyword ||
      (onlyAreas(['deps', 'pipeline']) ? 'upkeep' : null) ||
      (onlyAreas(['docs']) ? 'docs' : null) ||
      (pr.primaryArea === 'design' ? 'design' : 'feature')
}

// ---------------------------------------------------------------------------
// 3. Bursts, initiatives, releases
// ---------------------------------------------------------------------------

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
  // Forced groups from releases.yml.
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

// ---------------------------------------------------------------------------
// 4. Scoring
// ---------------------------------------------------------------------------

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
 * Visitor impact, 0–1. The visual-diff signal arrives in phase 4; until then
 * the score is rescaled over the signals that exist, so thresholds hold.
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
  return round(score / available)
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

const round = (x) => Math.round(x * 1000) / 1000
const maxTier = (tiers) => tiers.reduce((best, t) => (TIER_ORDER.indexOf(t) > TIER_ORDER.indexOf(best) ? t : best), 'upkeep')

function scoreInitiatives(initiatives) {
  const raws = initiatives.map((i) => rawInvestment(i.stats))
  const max = Math.max(...raws, 1e-9)
  initiatives.forEach((i, idx) => {
    i.investment = round(raws[idx] / max)
    i.impact = impact(i.stats)
    i.suggestedTier = suggestTier(i)
    i.tier = i.forcedTier || i.suggestedTier
  })
}

// ---------------------------------------------------------------------------
// 5. Releases: split oversized bursts by scope, fold upkeep and tiny ones
// ---------------------------------------------------------------------------

const prCount = (inits) => inits.reduce((n, i) => n + i.prs.length, 0)
const nonUpkeep = (inits) => inits.filter((i) => i.tier !== 'upkeep').length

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

/**
 * Fold measured visual change (from `npm run releases:shots`) into each
 * release's initiatives: a release's change is compared with the release
 * before it, and every initiative that touches visitor-facing code gets it as
 * the impact's visual signal. Tiers are re-suggested; segmentation stays as is.
 */
function applyVisual(releases) {
  const visual = readJson(VISUAL_FILE, null)
  if (!visual) return
  const thumbs = new Set(visual.thumbnails || [])
  releases.forEach((r, idx) => {
    const sha = r.prs[r.prs.length - 1].sha
    const prev = idx > 0 ? releases[idx - 1].prs[releases[idx - 1].prs.length - 1].sha : null
    const diff = visual.diffs?.[sha]
    // The first release: every captured page is new; no score to fold in.
    if (!prev && diff && diff.before === null) {
      r.screenshots = (diff.shots || [])
        .filter((shot) => shot.show)
        .map((shot) => ({
          page: shot.path,
          label: shot.label,
          kind: shot.kind,
          change: 1,
          new: true,
          before: null,
          after: `/images/releases/${sha.slice(0, 7)}/${shot.id}.webp`,
        }))
      return
    }
    if (!prev || !diff || diff.before !== prev) return
    const pages = (visual.pages || []).map((p) => {
      const widths = Object.values(diff.pages[p.path] || {})
      return { ...p, change: widths.length ? round(widths.reduce((a, b) => a + b, 0) / widths.length) : 0 }
    })
    const change = round(pages.reduce((sum, p) => sum + p.change, 0) / Math.max(pages.length, 1))
    const score = Math.min(1, change / CONFIG.VISUAL_FULL_CHANGE)
    r.visual = { change, pages }
    // Shots the capture marked to show (new page types, or 5%+ change), new first, then biggest change.
    const shown = (diff.shots || []).filter((shot) => shot.show && thumbs.has(sha.slice(0, 7)))
    if (shown.length) {
      r.screenshots = shown
        .sort((a, b) => Number(!!b.new) - Number(!!a.new) || b.change - a.change)
        .map((shot) => ({
          page: shot.path,
          label: shot.label,
          kind: shot.kind,
          change: shot.change,
          ...(shot.new ? { new: true } : {}),
          before: shot.new ? null : `/images/releases/${prev.slice(0, 7)}/${shot.id}.webp`,
          after: `/images/releases/${sha.slice(0, 7)}/${shot.id}.webp`,
        }))
    }
    for (const i of r.initiatives) {
      if (i.prs.every((p) => p.kind === 'upkeep')) continue
      i.impact = impact(i.stats, score)
      i.suggestedTier = suggestTier(i)
      i.tier = i.forcedTier || i.suggestedTier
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
    r.investment = round(raws[idx] / max)
    // Upkeep doesn't change what visitors see, even when it touches their code.
    r.impact = Math.max(0, ...r.initiatives.filter((i) => i.tier !== 'upkeep').map((i) => i.impact))
    r.suggestedTier = maxTier(r.initiatives.map((i) => i.tier))
  })
}

// ---------------------------------------------------------------------------
// 6. Ids, overrides, eras, growth, activity
// ---------------------------------------------------------------------------

function assignIds(releases) {
  const perMonth = {}
  for (const r of releases) {
    const month = isoDate(r.from).slice(0, 7)
    const n = perMonth[month] || 0
    perMonth[month] = n + 1
    r.id = `${month}-${String.fromCharCode(97 + n)}`
  }
}

/** YAML parses bare dates as UTC-midnight Date objects; keep them as YYYY-MM-DD. */
const ymd = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? '' : String(v))

function loadOverrides() {
  if (!fs.existsSync(OVERRIDES_FILE)) return { eras: [], initiatives: [], releases: [] }
  const data = matter.engines.yaml.parse(fs.readFileSync(OVERRIDES_FILE, 'utf8')) || {}
  return {
    eras: (data.eras || []).map((e) => ({ id: e.id, title: e.title, from: ymd(e.from), to: ymd(e.to) })),
    initiatives: data.initiatives || [],
    releases: data.releases || [],
  }
}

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

function readNote(id) {
  const file = path.join(NOTES_DIR, `${id}.md`)
  if (!fs.existsSync(file)) return null
  const { data, content } = matter(fs.readFileSync(file, 'utf8'))
  return { title: data.title, summary: content.trim() || undefined }
}

function eraFor(release, eras) {
  const day = isoDate(release.from)
  const era = eras.find((e) => day >= e.from && day <= (e.to || '9999-12-31'))
  return era ? era.id : null
}

function growthAt(sha) {
  const files = git('ls-tree', '-r', '--name-only', sha).split('\n')
  return {
    routes: files.filter((f) => /^app\/(.+\/)?page\.tsx$/.test(f)).length,
    projects: files.filter((f) => /^content\/projects\/[^/]+\.md$/.test(f) && !/README\.md$/.test(f)).length,
    posts: files.filter((f) => /^content\/blog\/[^/]+\.md$/.test(f) && !/README\.md$/.test(f)).length,
    badges: files.filter((f) => /^public\/badges\/.+\.(png|jpe?g|webp|svg)$/.test(f)).length,
  }
}

/** Monday of the ISO week, as YYYY-MM-DD. */
function weekOf(iso) {
  const d = new Date(isoDate(iso) + 'T00:00:00Z')
  const dow = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - dow)
  return d.toISOString().slice(0, 10)
}

function activity(prs) {
  const counts = new Map()
  const start = new Date(weekOf(prs[0].mergedAt) + 'T00:00:00Z')
  const end = new Date(weekOf(prs[prs.length - 1].mergedAt) + 'T00:00:00Z')
  for (let d = start; d <= end; d = new Date(d.getTime() + 7 * DAY)) counts.set(d.toISOString().slice(0, 10), 0)
  for (const pr of prs) counts.set(weekOf(pr.mergedAt), counts.get(weekOf(pr.mergedAt)) + 1)
  return [...counts].map(([week, n]) => ({ week, prs: n }))
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const overrides = loadOverrides()
  const prs = readMergedPRs()
  if (!prs.length) throw new Error(`No merged PRs found on ${REF}`)
  fillTitles(prs)
  for (const pr of prs) {
    pr.files = readFiles(pr)
    classifyPR(pr)
  }

  // Pass 1: intensity. Forced initiatives that span a gap pull bursts together.
  let bursts = splitBursts(prs)
  for (const f of overrides.initiatives) {
    if (!Array.isArray(f.prs)) continue
    const hit = bursts.filter((b) => b.some((p) => f.prs.includes(p.number)))
    if (hit.length > 1) {
      const merged = hit.flat().sort((a, b) => ms(a.mergedAt) - ms(b.mergedAt))
      const at = bursts.indexOf(hit[0])
      bursts = bursts.filter((b) => !hit.includes(b))
      bursts.splice(at, 0, merged)
    }
  }

  // Pass 2: scope.
  const forcedInits = overrides.initiatives.filter((f) => Array.isArray(f.prs))
  const burstInits = bursts.map((b) => clusterInitiatives(b, forcedInits))
  const allInits = burstInits.flat()
  for (const o of overrides.initiatives) {
    if (Array.isArray(o.prs)) continue
    const it = allInits.find((i) => i.id === o.id || (o.pr != null && i.prs.some((p) => p.number === o.pr)))
    if (!it) {
      console.warn(`! releases.yml: no initiative matches ${JSON.stringify(o)}`)
      continue
    }
    if (o.title) it.title = o.title
    if (o.tier) it.forcedTier = o.tier
  }
  scoreInitiatives(allInits)

  const forcedCuts = new Set(overrides.releases.filter((o) => o.split_before_pr).map((o) => o.split_before_pr))
  let releases = burstInits.flatMap((inits) => splitByScope(inits, forcedCuts).map(releaseOf))
  releases = foldReleases(releases)
  releases = applyReleaseMerges(releases, overrides)
  applyVisual(releases)
  scoreReleases(releases)
  assignIds(releases)

  // Release overrides (title / tier / summary), then hand-written notes.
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
      const lead = [...r.initiatives].sort(
        (a, b) => TIER_ORDER.indexOf(b.tier) - TIER_ORDER.indexOf(a.tier) || b.investment - a.investment,
      )
      r.title = r.tier === 'upkeep' ? 'Upkeep' : lead.slice(0, 2).map((i) => i.title).join(' · ')
    }
  }

  // Stable ids: warn when a release's first PR now maps to a different id.
  const previous = readJson(OUT_FILE, null)
  if (previous) {
    const oldIdByPR = new Map(previous.releases.map((r) => [r.initiatives[0]?.prs[0]?.number, r.id]))
    for (const r of releases) {
      const old = oldIdByPR.get(r.prs[0].number)
      if (old && old !== r.id) console.warn(`! release id changed: ${old} → ${r.id} (rename content/releases/${old}.md if it exists)`)
    }
  }

  const output = {
    generatedAt: prs[prs.length - 1].mergedAt,
    totals: {
      prs: prs.length,
      releases: releases.length,
      firstMerge: isoDate(prs[0].mergedAt),
      lastMerge: isoDate(prs[prs.length - 1].mergedAt),
    },
    activity: activity(prs),
    eras: overrides.eras,
    releases: [...releases].reverse().map((r) => ({
      id: r.id,
      title: r.title,
      ...(r.summary ? { summary: r.summary } : {}),
      era: eraFor(r, overrides.eras),
      from: isoDate(r.from),
      to: isoDate(r.to),
      tier: r.tier,
      investment: r.investment,
      impact: r.impact,
      commit: r.prs[r.prs.length - 1].sha,
      ...(r.visual ? { visual: { change: r.visual.change, pages: r.visual.pages.map(({ path: page, label, change }) => ({ page, label, change })) } } : {}),
      ...(r.screenshots?.length ? { screenshots: r.screenshots } : {}),
      growth: growthAt(r.prs[r.prs.length - 1].sha),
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
          url: `${REPO_URL}/pull/${p.number}`,
        })),
      })),
    })),
  }

  printSummary(releases)

  if (DRY_RUN) {
    console.log('\n(dry run: nothing written)')
    return
  }
  writeJson(OUT_FILE, output)
  console.log(`\nWrote ${path.relative(fromRoot(), OUT_FILE)}`)

  // Stub a note for each Milestone / Major release that lacks one.
  const missing = releases.filter((r) => ['milestone', 'major'].includes(r.tier) && !fs.existsSync(path.join(NOTES_DIR, `${r.id}.md`)))
  for (const r of missing) {
    fs.mkdirSync(NOTES_DIR, { recursive: true })
    fs.writeFileSync(path.join(NOTES_DIR, `${r.id}.md`), `---\ntitle: ${JSON.stringify(r.title)}\n---\n`)
    console.log(`  stubbed content/releases/${r.id}.md: add a 1–3 sentence summary`)
  }
}

function printSummary(releases) {
  const pad = (s, n) => String(s).padEnd(n)
  console.log(`\n${pad('Release', 11)}${pad('Dates', 25)}${pad('PRs', 5)}${pad('Tier', 16)}${pad('Inv', 6)}${pad('Imp', 6)}Title`)
  for (const r of releases) {
    const dates = `${isoDate(r.from)} → ${isoDate(r.to)}`
    const tier = TIER_LABEL[r.tier] + (r.tier !== r.suggestedTier ? '*' : '')
    console.log(`${pad(r.id, 11)}${pad(dates, 25)}${pad(r.prs.length, 5)}${pad(tier, 16)}${pad(r.investment.toFixed(2), 6)}${pad(r.impact.toFixed(2), 6)}${r.title}`)
    for (const i of r.initiatives) {
      const t = TIER_LABEL[i.tier] + (i.forcedTier && i.forcedTier !== i.suggestedTier ? '*' : '')
      console.log(`  · ${pad(t, 16)}${pad(i.kind, 9)}${pad(i.investment.toFixed(2), 6)}${pad(i.impact.toFixed(2), 6)}${i.title}  [${i.prs.map((p) => '#' + p.number).join(' ')}]`)
    }
  }
  console.log('\n* = tier set in content/releases/releases.yml')
}

main()
