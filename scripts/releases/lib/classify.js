'use strict'

/** Files → areas, branches and titles → kinds, and the per-PR stats scoring reads. */

const { VOCAB } = require('../shared')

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
for (const [area] of AREA_RULES) {
  if (!(area in VOCAB.areaLabel)) throw new Error(`AREA_RULES: "${area}" is not an area in lib/releaseVocab.json`)
}

/** Areas a visitor sees (the rest is pipeline, dependencies and docs). */
const VISITOR_AREAS = new Set(VOCAB.visitorAreas)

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

/** PRs without a title in their merge message: the cached GitHub title, else the branch name. */
function fillTitles(prs, titles) {
  for (const pr of prs) {
    if (!pr.title) pr.title = titles[pr.number] || humanize(branchStem(pr.branch).stem)
  }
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

module.exports = { VISITOR_AREAS, humanize, cleanTitle, fillTitles, classifyPR }
