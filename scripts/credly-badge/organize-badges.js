'use strict'

/**
 * Credly step 3: dedupe `data/badges/credly/cached.json`, sort the badges
 * into categories, rebuild the Credly-backed groups in
 * `data/learning/learning.json` (GROUPS), and save the categories to
 * `organized.json`.
 *
 * Usage: node scripts/credly-badge/organize-badges.js
 */

const { badgeFiles, readRequired, categorize, groupBy, readLearning, writeLearning, writeUnterminatedJson, upsertGroup } = require('../_shared/badges')

const files = badgeFiles('credly')
const PROFILE_URL = 'https://www.credly.com/users/thomasbohn'
const EDM_COUNCIL = 'Enterprise Data Management Council (EDMCouncil)'

/**
 * Credly's extracted names end with the issuer ("Tableau AuthorTableau").
 * First pass: these patterns (as written) map to a normalized issuer.
 */
const ISSUER_SUFFIXES = [
  { pattern: /Tableau$/, issuer: 'Tableau' },
  { pattern: /Scaled Agile, Inc\.$/, issuer: 'Scaled Agile, Inc.' },
  { pattern: /SAFe by Scaled Agile, Inc\.$/, issuer: 'Scaled Agile, Inc.' },
  { pattern: /EDM Association$/, issuer: EDM_COUNCIL },
  { pattern: /Enterprise Data Management Council|EDMCouncil/i, issuer: EDM_COUNCIL },
  { pattern: /Alation University$/, issuer: 'Alation University' },
  { pattern: /Scrum\.org$/, issuer: 'Scrum.org' },
]

/** Second pass: issuer names at the end of the name in any case, after some name text. */
const ISSUER_NAMES = ['Alation University', 'Scrum.org', 'Tableau', 'Scaled Agile', 'EDM Association']

const CATEGORY_RULES = [
  { category: 'tableau', name: ['tableau'], issuer: ['tableau'] },
  { category: 'salesforce', name: ['salesforce'], issuer: ['salesforce'] },
  { category: 'cimp', name: ['cimp', 'information management'], issuer: ['arma'] },
  { category: 'safe', name: ['safe'], issuer: ['scaled agile'] },
  { category: 'scrum', name: ['scrum'], issuerHost: ['scrum.org'] },
  {
    category: 'data-governance',
    name: ['dcam', 'okg', 'open knowledge graph'],
    issuer: ['edm association', 'edmcouncil', 'enterprise data management council'],
  },
  { category: 'alation', name: ['alation'], issuer: ['alation'] },
]

/** The learning.json groups this script owns, in the order new ones are appended. */
const GROUPS = [
  {
    id: 'tableau',
    categories: ['tableau'],
    title: 'Tableau Certifications',
    description: 'Comprehensive Tableau certifications covering data visualization, analytics, administration, and platform expertise',
    learnMoreUrl: 'https://www.tableau.com/learn/certification',
  },
  {
    id: 'data-governance',
    categories: ['data-governance', 'alation'],
    title: 'Data Governance & Management',
    description: 'Certifications in data governance, knowledge graphs, and data management frameworks from Enterprise Data Management Council (EDMCouncil) and Alation',
    learnMoreUrl: 'https://edmcouncil.org/',
  },
  {
    id: 'safe',
    categories: ['safe'],
    title: 'SAFe (Scaled Agile Framework)',
    description: 'Scaled Agile Framework certifications for enterprise agility',
    learnMoreUrl: 'https://scaledagile.com/',
  },
  {
    id: 'scrum',
    categories: ['scrum'],
    title: 'Professional Scrum Certifications',
    description: 'Professional Scrum Master and Product Owner certifications from Scrum.org',
    learnMoreUrl: 'https://www.scrum.org/',
  },
]

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Split the issuer off the end of a Credly badge name. */
function parseBadgeName(badge) {
  const name = badge.name || ''
  let issuer = ''
  let cleanName = name

  const suffix = ISSUER_SUFFIXES.find(({ pattern }) => pattern.test(name))
  if (suffix) {
    issuer = suffix.issuer
    cleanName = name.replace(suffix.pattern, '').trim()
  } else {
    for (const issuerName of ISSUER_NAMES) {
      const index = name.toLowerCase().lastIndexOf(issuerName.toLowerCase())
      if (new RegExp(escapeRegExp(issuerName) + '$', 'i').test(name) && index > 0) {
        cleanName = name.substring(0, index).trim()
        issuer = issuerName
        break
      }
    }
  }

  // Fall back to the issuer field, which may hold the same concatenation.
  if (!issuer && badge.issuer) {
    issuer = ISSUER_SUFFIXES.find(({ pattern }) => pattern.test(badge.issuer))?.issuer || badge.issuer
  }

  if (/EDM Association|EDMCouncil|Enterprise Data Management/.test(issuer)) issuer = EDM_COUNCIL

  return { cleanName, issuer }
}

/** The date from strings like "Issued Jan 26, 2023" (preferred), "Expired …" or "Expires …". */
function parseIssueDate(dateString) {
  if (!dateString) return null
  for (const word of ['Issued', 'Expired', 'Expires']) {
    const match = dateString.match(new RegExp(`${word}\\s+(\\w+\\s+\\d+,\\s+\\d+)`, 'i'))
    if (match) return match[1]
  }
  return dateString
}

/** One badge per clean name, preferring one that has an issue date. */
function dedupe(badges) {
  const unique = new Map()
  for (const badge of badges) {
    const key = parseBadgeName(badge).cleanName.toLowerCase()
    const existing = unique.get(key)
    if (!existing || (badge.issueDate && !existing.issueDate)) unique.set(key, badge)
  }
  return [...unique.values()]
}

/** Credly serves larger art for the same image at /size/340x340. */
const toBadgeImage = (badge) => ({
  src: badge.imageUrl.replace('/size/128x128', '/size/340x340'),
  alt: badge.cleanName,
  url: badge.credlyUrl,
})

function main() {
  const badges = readRequired(files.cached, 'Cached data', 'Run npm run badges:credly first.')
  const deduplicated = dedupe(badges)
  console.log(`Deduplicated: ${badges.length} → ${deduplicated.length} badges\n`)

  const byCategory = groupBy(
    deduplicated.map((badge) => {
      const { cleanName, issuer } = parseBadgeName(badge)
      const category = categorize(badge, CATEGORY_RULES, 'other')
      return { ...badge, cleanName, issuer: issuer || badge.issuer, issueDate: parseIssueDate(badge.issueDate), category }
    }),
    (badge) => badge.category
  )

  console.log('Badges by Category:')
  Object.keys(byCategory)
    .sort()
    .forEach((cat) => console.log(`  ${cat}: ${byCategory[cat].length}`))

  const learning = readLearning()
  // Drop repeated group ids, keeping the first.
  const seenIds = new Set()
  learning.accomplished = learning.accomplished.filter((g) => !seenIds.has(g.id) && seenIds.add(g.id))

  for (const { categories, ...group } of GROUPS) {
    const badgeImages = categories.flatMap((c) => byCategory[c] || []).map(toBadgeImage)
    if (badgeImages.length === 0) continue
    const { id, title, description, learnMoreUrl } = group
    upsertGroup(learning, {
      id,
      title,
      description,
      badgeImages,
      learnMoreUrl,
      viewCertsUrl: PROFILE_URL,
      metadata: [{ label: 'Certifications', value: `${badgeImages.length}` }],
    })
  }

  writeLearning(learning)
  console.log('\n✓ Updated learning.json with organized badge groups')
  console.log(`\nTotal certification groups: ${learning.accomplished.length}`)

  writeUnterminatedJson(files.organized, byCategory)
  console.log(`✓ Saved organized badges to ${files.organized}`)
}

main()
