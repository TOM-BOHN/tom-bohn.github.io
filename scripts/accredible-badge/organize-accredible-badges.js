'use strict'

/**
 * Accredible step 3: add the credentials in `data/badges/accredible/cached.json`
 * to their existing groups in `data/learning/learning.json` (CATEGORY_RULES
 * names the group), skipping images a group already shows.
 *
 * Usage: node scripts/accredible-badge/organize-accredible-badges.js
 */

const { badgeFiles, readRequired, categorize, groupBy, readLearning, writeLearning } = require('../_shared/badges')

const files = badgeFiles('accredible')
const WALLET_URL = 'https://www.credential.net/profile/thomasbohn/wallet'
const UNMATCHED = 'other'

/** First match wins; the category is the learning.json group id. */
const CATEGORY_RULES = [
  {
    category: 'cimp',
    name: ['cimp', 'certified information management professional', 'certified data steward'],
    issuer: ['elearningcurve', 'arma', 'cimp'],
  },
  { category: 'tableau', name: ['tableau'], issuer: ['tableau'] },
  { category: 'salesforce-core', name: ['salesforce'], issuer: ['salesforce'] },
  { category: 'professional-agile', name: ['safe', 'scrum'], issuer: ['scaled agile', 'scrum'] },
  { category: 'data-governance', name: ['data governance'], issuer: ['edm', 'alation'] },
]

function main() {
  console.log('Organizing Accredible credentials...\n')
  const { credentials } = readRequired(files.cached, 'Cached data', 'Please run process-accredible-badges.js first.')
  console.log(`Found ${credentials.length} credentials in cached data`)
  const learning = readLearning()

  const categorized = groupBy(credentials, (cred) => categorize(cred, CATEGORY_RULES, UNMATCHED))
  console.log('\nCategorized credentials:')
  Object.entries(categorized).forEach(([category, creds]) => console.log(`  ${category}: ${creds.length} credentials`))

  for (const [category, creds] of Object.entries(categorized)) {
    if (category === UNMATCHED) {
      console.log(`\n⚠ ${creds.length} credentials could not be categorized. Review manually.`)
      continue
    }
    const group = learning.accomplished.find((g) => g.id === category)
    if (!group) {
      console.log(`\n⚠ Group '${category}' not found. Skipping ${creds.length} credentials.`)
      continue
    }

    console.log(`\nUpdating ${group.title} group...`)
    const existing = new Set(group.badgeImages.map((b) => b.src))
    const newBadges = creds
      .map((cred) => ({ src: cred.imageUrl, alt: cred.cleanName || cred.name, url: cred.url || WALLET_URL }))
      .filter((b) => !existing.has(b.src))
    group.badgeImages.push(...newBadges)
    console.log(newBadges.length > 0 ? `  ✓ Added ${newBadges.length} new credentials` : '  No new credentials to add (all already exist)')
  }

  writeLearning(learning)
  console.log('\n✓ Updated learning.json with Accredible credential data')
}

main()
