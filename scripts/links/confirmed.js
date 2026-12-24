'use strict'

/**
 * Links a person has opened, for sites that refuse scripts: address → date,
 * in confirmed.json. A confirmation counts for CONFIRMED_DAYS, then the link
 * is due again. Written by `npm run links:confirm`.
 */

const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')

const FILE = fromRoot('scripts/links/confirmed.json')
const CONFIRMED_DAYS = 90
const DAY_MS = 24 * 60 * 60 * 1000

const readConfirmed = () => readJson(FILE, {})
const writeConfirmed = (confirmed) => writeJson(FILE, confirmed)

/** Was `url` opened by a person in the last CONFIRMED_DAYS? */
const isConfirmed = (url, confirmed, now = Date.now()) =>
  Boolean(confirmed[url]) && now - Date.parse(confirmed[url]) <= CONFIRMED_DAYS * DAY_MS

/**
 * `confirmed` with every one of `urls` that contains one of `texts` dated
 * `date`, and addresses the site no longer uses dropped.
 */
function confirm(confirmed, urls, texts, date) {
  const matches = (url) => texts.some((text) => url.includes(text))
  return Object.fromEntries(
    urls
      .map((url) => [url, matches(url) ? date : confirmed[url]])
      .filter(([, when]) => when)
      .sort(([a], [b]) => a.localeCompare(b)),
  )
}

module.exports = { CONFIRMED_DAYS, confirm, isConfirmed, readConfirmed, writeConfirmed }
