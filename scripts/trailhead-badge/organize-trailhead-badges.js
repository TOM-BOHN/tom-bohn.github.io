'use strict'

/**
 * Trailhead step 3: write the metadata in `data/badges/trailhead/cached.json`
 * (rank, certification count, Agentblazer years) as label/value rows on the
 * `salesforce-core` group in `data/learning/learning.json`.
 *
 * Usage: node scripts/trailhead-badge/organize-trailhead-badges.js
 */

const { badgeFiles, readRequired, readLearning, writeLearning, upsertMetadata } = require('../_shared/badges')

const files = badgeFiles('trailhead')
const GROUP_ID = 'salesforce-core'

/** The metadata rows to set, from the cached metadata; empty values are skipped. */
function metadataRows({ trailheadRank, certificationCount, agentblazerStatuses }) {
  return [
    trailheadRank && ['Trailhead Ranger', trailheadRank],
    certificationCount && ['Certifications', certificationCount.toString()],
    ...(agentblazerStatuses || []).map((year) => [`Agentblazer ${year}`, 'Active']),
  ].filter(Boolean)
}

function main() {
  console.log('Organizing Trailhead metadata...\n')
  const { metadata } = readRequired(files.cached, 'Cached data', 'Please run process-trailhead-badges.js first.')
  console.log('Cached metadata:', metadata)

  const learning = readLearning()
  const group = learning.accomplished.find((g) => g.id === GROUP_ID)
  if (!group) {
    console.error(`Error: group '${GROUP_ID}' not found in learning.json`)
    process.exit(1)
  }

  for (const [label, value] of metadataRows(metadata)) {
    upsertMetadata(group, label, value)
    console.log(`✓ Updated ${label}: ${value}`)
  }

  writeLearning(learning)
  console.log('\n✓ Updated learning.json with Trailhead metadata')
  console.log(`  Total metadata items: ${(group.metadata || []).length}`)
}

main()
