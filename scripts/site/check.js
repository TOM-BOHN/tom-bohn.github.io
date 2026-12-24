#!/usr/bin/env node
'use strict'

/**
 * Opens the built site in a browser and fails on what the other checks can't
 * see (CI runs it on every PR; run `npm run build` first):
 *
 *   Pages   each page type, in every theme, at desktop and phone widths: script
 *           errors, serious accessibility problems (axe), sideways scrolling.
 *   Flows   the theme menu, a Disco party, the Xanga sidebar, the project filter, and a
 *           V2ME edit kept after a reload.
 *   Weight  each page's HTML, JS and CSS (gzipped) against budget.json.
 *
 *   npm run site:check
 *   npm run site:check -- --only /about/       one page; no flows, every weight
 *   npm run site:check -- --update-budget      accept today's weights, plus headroom
 *
 * Only the export itself is loaded: outside services are blocked.
 */

const fs = require('fs')
const path = require('path')
const { flag, option } = require('../_shared/cli')
const flows = require('./lib/flows')
const { OUT, PAGES, START_TIMEOUT, allViews, inspectView, openPage, runInBrowser, visit } = require('./lib/views')
const { kb, pageWeight } = require('./lib/weight')

const BUDGET_FILE = path.join(__dirname, 'budget.json')
/** Room above today's weight before a page fails, so small changes don't. */
const HEADROOM = 1.05
const BLOCKING = ['serious', 'critical']

const only = option('--only', null)
const scriptErrors = (errors) => errors.map((message) => `script error: ${message}`)

/** The problems on one page, in one theme, at one width. */
async function checkView(browser, origin, view) {
  try {
    const { errors, started, sideways, violations } = await inspectView(browser, origin, view)
    return [
      ...scriptErrors(errors),
      ...(started ? [] : [`no working page title after ${START_TIMEOUT / 1000}s: the page may have crashed`]),
      ...(sideways > 0 ? [`scrolls sideways by ${sideways}px`] : []),
      ...violations
        .filter((v) => BLOCKING.includes(v.impact))
        .map((v) => `${v.id} (${v.impact}): ${v.targets.slice(0, 3).join(' | ')}`),
    ]
  } catch (error) {
    return [`could not check: ${error.message.split('\n')[0]}`]
  }
}

async function runFlow(browser, origin, flow) {
  const { page, errors, close } = await openPage(browser, origin, { theme: 'dark' })
  try {
    await flow(page, (url) => visit(page, origin + url))
    return scriptErrors(errors)
  } catch (error) {
    return [error.message.split('\n')[0], ...scriptErrors(errors)]
  } finally {
    await close()
  }
}

/** Every page's weight against its budget. `--update-budget` writes the budget instead. */
function checkWeights() {
  const weights = Object.fromEntries(PAGES.map((url) => [url, pageWeight(OUT, url)]))
  if (flag('--update-budget')) {
    const budget = Object.fromEntries(
      Object.entries(weights).map(([url, weight]) => [
        url,
        Object.fromEntries(Object.entries(weight).map(([kind, bytes]) => [kind, Math.ceil((bytes * HEADROOM) / 1024)])),
      ]),
    )
    fs.writeFileSync(BUDGET_FILE, `${JSON.stringify(budget, null, 2)}\n`)
  }
  const budget = JSON.parse(fs.readFileSync(BUDGET_FILE, 'utf8'))
  return PAGES.map((url) => ({
    name: `weight ${url}`,
    note: Object.entries(weights[url]).map(([kind, bytes]) => `${kind} ${kb(bytes)}`).join(', '),
    problems: Object.entries(weights[url]).flatMap(([kind, bytes]) => {
      const limit = budget[url]?.[kind]
      if (limit === undefined) return [`no ${kind} budget: run with --update-budget`]
      return bytes > limit * 1024 ? [`${kind} is ${kb(bytes)}, over its ${limit} KB budget`] : []
    }),
  }))
}

async function main() {
  const started = Date.now()
  const jobs = allViews(only ? [only] : PAGES).map((view) => ({
    name: `${view.url} ${view.theme} ${view.viewport.width}px`,
    run: (browser, origin) => checkView(browser, origin, view),
  }))
  if (!only) {
    for (const [name, flow] of Object.entries(flows)) jobs.push({ name: `flow: ${name}`, run: (browser, origin) => runFlow(browser, origin, flow) })
  }
  const problems = await runInBrowser(jobs.map((job) => job.run))
  const results = [...checkWeights(), ...jobs.map((job, i) => ({ name: job.name, problems: problems[i] }))]

  for (const { name, note } of results) if (note) console.log(`${name}: ${note}`)
  const failed = results.filter((result) => result.problems.length)
  for (const { name, problems } of failed) for (const problem of problems) console.error(`✖ ${name}: ${problem}`)
  const seconds = Math.round((Date.now() - started) / 1000)
  console.log(`\n${jobs.length} page views and flows, ${PAGES.length} page weights: ${failed.length} failed (${seconds}s).`)
  process.exitCode = failed.length ? 1 : 0
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
