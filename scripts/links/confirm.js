#!/usr/bin/env node
/**
 * Record links a person opened and found working, so the weekly check stops
 * asking about them for 90 days. Only for links someone really opened.
 *
 *   npm run links:confirm -- medium.com https://www.npmjs.com/
 *
 * Each argument is an address, or text that every address it means contains.
 */
const { argv } = require('../_shared/cli')
const { today } = require('../_shared/archive')
const { collectLinks } = require('./collect')
const { CONFIRMED_DAYS, confirm, readConfirmed, writeConfirmed } = require('./confirmed')

const urls = collectLinks().map(({ url }) => url)
const unknown = argv.filter((text) => !urls.some((url) => url.includes(text)))
if (!argv.length || unknown.length) {
  console.error(unknown.length ? `Not in the site's content: ${unknown.join(', ')}` : 'Name the links you opened: npm run links:confirm -- <address or text>…')
  process.exit(1)
}

writeConfirmed(confirm(readConfirmed(), urls, argv, today()))
for (const url of urls.filter((url) => argv.some((text) => url.includes(text)))) console.log(`✓ ${url}`)
console.log(`\nConfirmed for ${CONFIRMED_DAYS} days. Commit scripts/links/confirmed.json.`)
