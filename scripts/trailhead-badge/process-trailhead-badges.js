'use strict'

/**
 * Trailhead step 2 (`npm run badges:trailhead`): read the profile metadata
 * extracted in the browser (`browser-extract-trailhead.js`) and write
 * `data/badges/trailhead/cached.json`. Metadata only: no badge images.
 */

const { writeJson } = require('../_shared/fs-json')
const { badgeFiles, readRequired } = require('../_shared/badges')

const files = badgeFiles('trailhead')

function main() {
  console.log('Processing Trailhead metadata...\n')
  const raw = readRequired(files.raw, 'Raw data', 'Please run the browser extraction script first.')
  console.log('Raw metadata:', raw.metadata)

  const metadata = {
    trailheadRank: raw.metadata.trailheadRank || null,
    certificationCount: raw.metadata.certificationCount || null,
    agentblazerStatuses: raw.metadata.agentblazerStatuses || [],
  }
  writeJson(files.cached, {
    profileUrl: raw.profileUrl,
    extractedAt: raw.extractedAt,
    processedAt: new Date().toISOString(),
    metadata,
  })
  console.log('\n✓ Processed metadata')
  console.log(`✓ Cached data written to ${files.cached}`)

  const statuses = metadata.agentblazerStatuses
  console.log('\nSummary:')
  console.log(`  Trailhead Rank: ${metadata.trailheadRank || 'Not found'}`)
  console.log(`  Certification Count: ${metadata.certificationCount ?? 'Not found'}`)
  console.log(`  Agentblazer Statuses: ${statuses.length > 0 ? statuses.join(', ') : 'Not found'}`)

  // Soft warnings only: counts and years change over time.
  if (metadata.certificationCount == null) console.log('\n⚠ Warning: Certification count not found in extracted metadata')
  if (statuses.length === 0) console.log('\n⚠ Warning: No Agentblazer statuses found in extracted metadata')
  if (!metadata.trailheadRank) console.log('\n⚠ Warning: Trailhead rank not found')
}

main()
