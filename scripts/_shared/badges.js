'use strict'

/**
 * Shared steps of the badge pipelines (`credly-badge/`, `accredible-badge/`,
 * `trailhead-badge/`): where each provider's files live, reading a stage's
 * required input, sorting badges into categories with a rule table, image
 * downloads, and the read/update/write of `data/learning/learning.json`.
 *
 * The browser-extract scripts don't use this: they're pasted into a
 * DevTools console, so each one stays self-contained.
 */

const fs = require('fs')
const { fromRoot, readJson } = require('./fs-json')
const { downloadImage } = require('./download-image')

const LEARNING_FILE = fromRoot('data', 'learning', 'learning.json')

/** A provider's data files under `data/badges/<provider>/`. */
function badgeFiles(provider) {
  const dir = fromRoot('data', 'badges', provider)
  return {
    dir,
    raw: `${dir}/raw.json`,
    cached: `${dir}/cached.json`,
    organized: `${dir}/organized.json`,
  }
}

/** Read a stage's JSON input, or exit with a hint naming the step that writes it. */
function readRequired(filePath, label, hint) {
  if (!fs.existsSync(filePath)) {
    console.error(`Error: ${label} file not found at ${filePath}`)
    console.error(hint)
    process.exit(1)
  }
  return readJson(filePath)
}

/** True when `value` (a URL or bare host) is `host` or one of its subdomains. */
function isHost(value, host) {
  if (!value) return false
  for (const candidate of [value, `https://${value}`]) {
    try {
      const hostname = new URL(candidate).hostname.toLowerCase()
      return hostname === host || hostname.endsWith(`.${host}`)
    } catch {
      // not a URL; try the next form
    }
  }
  return false
}

/**
 * The category of the first rule that matches, else `fallback`. A rule
 * matches when the lowercased name contains one of `name`, the issuer
 * contains one of `issuer`, or the issuer's host is one of `issuerHost`
 * (a host check, not a substring, so `scrum.org.example` doesn't count).
 * @param {{ name: string, issuer?: string }} badge
 * @param {{ category: string, name?: string[], issuer?: string[], issuerHost?: string[] }[]} rules
 */
function categorize(badge, rules, fallback) {
  const name = badge.name.toLowerCase()
  const issuer = (badge.issuer || '').toLowerCase()
  const rule = rules.find(
    (r) =>
      (r.name || []).some((s) => name.includes(s)) ||
      (r.issuer || []).some((s) => issuer.includes(s)) ||
      (r.issuerHost || []).some((h) => isHost(issuer, h))
  )
  return rule ? rule.category : fallback
}

/** Group items into `{ [key]: item[] }`, keys in first-seen order. */
function groupBy(items, keyOf) {
  const groups = {}
  for (const item of items) {
    const key = keyOf(item)
    ;(groups[key] ||= []).push(item)
  }
  return groups
}

/** Download one badge image, logging the result; true when it was saved. */
async function saveBadgeImage(url, filePath, label) {
  try {
    await downloadImage(url, filePath)
    console.log(`  ✓ Downloaded: ${label}`)
    return true
  } catch (error) {
    console.log(`  ✗ Failed to download image: ${error.message}`)
    return false
  }
}

function readLearning() {
  return readRequired(LEARNING_FILE, 'Learning data', 'Expected data/learning/learning.json in the repo.')
}

/**
 * Pretty JSON without a trailing newline: the format learning.json and
 * organized.json have always been stored in, so a rerun doesn't touch
 * every file's last line.
 */
function writeUnterminatedJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
}

const writeLearning = (learning) => writeUnterminatedJson(LEARNING_FILE, learning)

/** Replace the `accomplished` group with `group.id`, or append it. */
function upsertGroup(learning, group) {
  const i = learning.accomplished.findIndex((g) => g.id === group.id)
  if (i >= 0) learning.accomplished[i] = group
  else learning.accomplished.push(group)
}

/** Set the value of a group's metadata row by label (the last one, if repeated), or append the row. */
function upsertMetadata(group, label, value) {
  group.metadata ||= []
  const row = group.metadata.findLast((m) => m.label === label)
  if (row) row.value = value
  else group.metadata.push({ label, value })
}

module.exports = {
  LEARNING_FILE,
  badgeFiles,
  readRequired,
  isHost,
  categorize,
  groupBy,
  saveBadgeImage,
  readLearning,
  writeLearning,
  writeUnterminatedJson,
  upsertGroup,
  upsertMetadata,
}
