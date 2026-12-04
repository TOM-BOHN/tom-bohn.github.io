'use strict'

/**
 * Credly step 2 (`npm run badges:credly`): read the badges extracted in the
 * browser (`browser-extract-badges.js`), download their images to
 * `public/badges/`, and write `data/badges/credly/cached.json`.
 *
 * Input: `data/badges/credly/raw.json`, or a JSON array passed as the
 * argument: `npm run badges:credly -- '[{"name":"…","imageUrl":"…"}]'`.
 */

const fs = require('fs')
const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')
const { sanitizeFilename } = require('../_shared/download-image')
const { argv } = require('../_shared/cli')
const { badgeFiles, groupBy, saveBadgeImage } = require('../_shared/badges')

const files = badgeFiles('credly')
const badgesDir = fromRoot('public', 'badges')

/** The cached record for one raw badge; raw field names vary with the extraction method. */
async function processBadge(badge, i) {
  const name = badge.name || badge.title || `Badge ${i + 1}`
  const id = badge.id || badge.badgeId || `badge-${i + 1}`
  const imageUrl = badge.imageUrl || badge.image
  const filename = `${sanitizeFilename(name)}.png`

  if (imageUrl) await saveBadgeImage(imageUrl, `${badgesDir}/${filename}`, filename)
  else console.log('  ⚠ No image URL provided')

  return {
    id,
    credlyId: badge.credlyId || badge.id,
    name,
    issuer: badge.issuer || badge.organization || badge.issuedBy || '',
    issueDate: badge.issueDate || badge.issuedOn || badge.date || '',
    expiryDate: badge.expiryDate || badge.expiresOn || null,
    description: badge.description || badge.criteria || '',
    imageUrl: imageUrl || '',
    localImagePath: `/badges/${filename}`,
    tags: badge.tags || badge.skills || [],
    category: badge.category || null,
    bucket: null,
    status: badge.expiryDate && new Date(badge.expiryDate) < new Date() ? 'expired' : 'active',
    credlyUrl: badge.credlyUrl || badge.url || `https://www.credly.com/badges/${id}`,
  }
}

/** Raw badges from the argument, else from raw.json; null when neither parses. */
function readRawBadges() {
  if (argv.length > 0) {
    try {
      const badges = JSON.parse(argv.join(' '))
      console.log(`✓ Parsed ${badges.length} badges from command line`)
      return badges
    } catch (e) {
      console.error('Failed to parse JSON from command line:', e.message)
      return null
    }
  }
  try {
    const badges = readJson(files.raw, null)
    if (Array.isArray(badges) && badges.length > 0) {
      console.log(`✓ Read ${badges.length} badges from ${files.raw}`)
      return badges
    }
    return []
  } catch (e) {
    console.error('Failed to parse JSON from file:', e.message)
    return null
  }
}

function printSummary(processed) {
  const count = (keyOf) => Object.entries(groupBy(processed, keyOf)).map(([k, v]) => [k, v.length])
  console.log('\n' + '='.repeat(50))
  console.log('SUMMARY')
  console.log('='.repeat(50))
  console.log(`Total Badges: ${processed.length}`)
  console.log('\nBy Issuer:')
  count((b) => b.issuer || 'Unknown')
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .forEach(([issuer, n]) => console.log(`  ${issuer}: ${n}`))
  console.log('\nBy Status:')
  count((b) => b.status).forEach(([status, n]) => console.log(`  ${status}: ${n}`))
  console.log('='.repeat(50))
}

async function main() {
  fs.mkdirSync(badgesDir, { recursive: true })
  const badges = readRawBadges()
  if (!badges) return
  if (badges.length === 0) {
    console.log(`
No badge data found. Provide it one of these ways:

1. Save it to ${files.raw}
   Format: [{"name": "...", "imageUrl": "...", ...}, ...]

2. Pass it as the argument:
   npm run badges:credly -- '[{"name":"Badge Name","imageUrl":"https://..."}]'

3. Extract it from Credly in the browser: see scripts/credly-badge/INSTRUCTIONS.md
`)
    return
  }

  console.log(`\nProcessing ${badges.length} badges...\n`)
  const processed = []
  for (const [i, badge] of badges.entries()) {
    console.log(`[${i + 1}/${badges.length}] Processing: ${badge.name || badge.title || `Badge ${i + 1}`}`)
    processed.push(await processBadge(badge, i))
  }

  writeJson(files.cached, processed)
  console.log(`\n✓ Cached ${processed.length} badges to ${files.cached}`)
  printSummary(processed)
}

main().catch(console.error)
