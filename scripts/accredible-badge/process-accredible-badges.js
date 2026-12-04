'use strict'

/**
 * Accredible step 2 (`npm run badges:accredible`): read the credentials
 * extracted in the browser (`browser-extract-accredible.js`), download their
 * images to `public/badges/accredible/`, and write
 * `data/badges/accredible/cached.json`. A credential whose image can't be
 * downloaded keeps its remote URL.
 */

const fs = require('fs')
const { fromRoot, writeJson } = require('../_shared/fs-json')
const { sanitizeFilename } = require('../_shared/download-image')
const { badgeFiles, readRequired, groupBy, saveBadgeImage } = require('../_shared/badges')

const files = badgeFiles('accredible')
const badgesDir = fromRoot('public', 'badges', 'accredible')
const WALLET_URL = 'https://www.credential.net/profile/thomasbohn/wallet'

async function processCredential(cred) {
  const filename = `${sanitizeFilename(cred.name, { separator: '-', maxLength: 50 })}-${cred.id}.png`
  const localPath = `/badges/accredible/${filename}`
  let imageUrl = cred.imageUrl || localPath
  // A leading slash means the image is already in public/.
  if (cred.imageUrl && !cred.imageUrl.startsWith('/')) {
    console.log(`  Attempting to download: ${cred.imageUrl}`)
    if (await saveBadgeImage(cred.imageUrl, `${badgesDir}/${filename}`, localPath)) imageUrl = localPath
    else console.log(`  Using external URL: ${cred.imageUrl}`)
  }

  return {
    id: cred.id,
    name: cred.name,
    cleanName: cred.name.trim(),
    issuer: cred.issuer || '',
    imageUrl,
    imageAlt: cred.imageAlt || cred.name,
    description: cred.description || '',
    url: cred.url || WALLET_URL,
    verifyUrl: cred.verifyUrl || null,
    issueDate: cred.issueDate || '',
  }
}

async function main() {
  console.log('Processing Accredible credential data...\n')
  fs.mkdirSync(badgesDir, { recursive: true })
  const raw = readRequired(files.raw, 'Raw data', 'Please run the browser extraction script first.')
  const { credentials } = raw
  console.log(`Found ${credentials.length} credentials in raw data`)

  const processed = []
  for (const [i, cred] of credentials.entries()) {
    console.log(`\nProcessing credential ${i + 1}/${credentials.length}: ${cred.name}`)
    processed.push(await processCredential(cred))
  }

  writeJson(files.cached, {
    profileUrl: raw.profileUrl,
    extractedAt: raw.extractedAt,
    processedAt: new Date().toISOString(),
    credentials: processed,
  })
  console.log(`\n✓ Processed ${processed.length} credentials`)
  console.log(`✓ Cached data written to ${files.cached}`)

  console.log('\nSummary:')
  console.log(`  Total credentials: ${processed.length}`)
  const byIssuer = Object.entries(groupBy(processed.filter((c) => c.issuer), (c) => c.issuer))
  if (byIssuer.length > 0) {
    console.log(`  Unique issuers: ${byIssuer.length}`)
    byIssuer.forEach(([issuer, creds]) => console.log(`    - ${issuer}: ${creds.length}`))
  }
}

main().catch((error) => {
  console.error('Error processing credentials:', error)
  process.exit(1)
})
