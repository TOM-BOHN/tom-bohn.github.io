#!/usr/bin/env node
/**
 * Do the outside links and publisher figures the site uses still work?
 *
 *   npm run links:check                       # exit 1 if any is broken
 *   npm run links:check -- --only salesforce  # addresses containing this text
 *   npm run links:check -- --retry-after 600  # seconds before the second try
 *   npm run links:check -- --report out.md    # write broken and due links there, exit 0
 *
 * A link is broken only when it fails twice. Some sites refuse scripts; a
 * person opens those and records it with `npm run links:confirm`, and the
 * ones not opened in the last 90 days are "due". The link-review skill walks
 * through both. .github/workflows/link-check.yml runs this weekly and keeps
 * one tracking issue.
 */
const fs = require('fs')
const { setTimeout: sleep } = require('timers/promises')
const { option } = require('../_shared/cli')
const { collectLinks } = require('./collect')
const { isConfirmed, readConfirmed } = require('./confirmed')
const { askAll } = require('./request')
const { reportFor } = require('./report')

async function main() {
  const only = option('--only', '')
  const links = collectLinks().filter(({ url }) => url.includes(only))
  console.log(`Checking ${links.length} addresses…`)
  const first = await askAll(links)

  const failed = first.filter(({ state }) => state === 'broken')
  const wait = Number(option('--retry-after', 5))
  if (failed.length) {
    console.log(`${failed.length} failed; trying again in ${wait}s`)
    await sleep(wait * 1000)
  }
  const second = await askAll(failed)
  const broken = second.filter(({ state }) => state === 'broken')
  const unsure = [...first, ...second].filter(({ state }) => state === 'unsure')

  const confirmed = readConfirmed()
  const due = unsure.filter(({ url }) => !isConfirmed(url, confirmed))

  for (const { reason, url } of due) console.log(`? ${reason}  ${url}`)
  for (const { reason, url, files } of broken) console.log(`✗ ${reason}  ${url}  (${files.join(', ')})`)
  console.log(`\n${links.length - broken.length - unsure.length} work, ${broken.length} broken, ${unsure.length - due.length} confirmed by hand, ${due.length} due to be opened by hand.`)

  const report = option('--report')
  if (report && broken.length + due.length) fs.writeFileSync(report, reportFor(broken, due, process.env.RUN_URL))
  if (!report && broken.length) process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
