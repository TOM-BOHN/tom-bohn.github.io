#!/usr/bin/env node
'use strict'

/**
 * Opens the built site in a browser and fails on what the other checks can't
 * see (CI runs it on every PR; run `npm run build` first):
 *
 *   Pages   each page type, in every theme, at desktop and phone widths: script
 *           errors, serious accessibility problems (axe), sideways scrolling.
 *   Flows   the theme menu, the project filter, and a V2ME edit kept after a reload.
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
const { FREEZE_CSS, launchBrowser, onlyLocal } = require('../_shared/capture')
const { serve } = require('../_shared/static-server')
const { pageWeight } = require('./lib/weight')
const flows = require('./lib/flows')

const OUT = path.resolve(__dirname, '../../out')
const BUDGET_FILE = path.join(__dirname, 'budget.json')
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

/** One page of each type. */
const PAGES = [
  '/', '/about/', '/blog/', '/blog/the-enabling-team-framework/', '/certifications/', '/contact/', '/greetings/', '/hub/',
  '/links/', '/projects/', '/projects/salesforce-health-insights/', '/releases/', '/v2me/', '/404.html',
]
const THEMES = ['dark', 'light', 'xanga']
/** Pages that always show their own scene (PAGE_SCENES in lib/sceneModel.ts), whatever theme is saved. */
const SCENE_THEME = { '/greetings/': 'dark' }
const VIEWPORTS = [{ width: 1280, height: 800 }, { width: 375, height: 740 }]
const WORKERS = 6
/** Longest wait for a page to start (ms): slow machines need far more than fast ones. */
const START_TIMEOUT = 15000
/** Room above today's weight before a page fails, so small changes don't. */
const HEADROOM = 1.05
const BLOCKING = ['serious', 'critical']

const only = option('--only', null)
const pages = only ? [only] : PAGES
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`

/** A page that loads only the export; `errors` collects its script errors. */
async function openPage(browser, origin, { theme, viewport = VIEWPORTS[0] }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  // Only when nothing is saved yet, so a flow can change the theme and reload.
  await context.addInitScript((t) => {
    // Not in embeds: a blocked one has no storage to read.
    if (window === window.top && !localStorage.getItem('theme')) localStorage.setItem('theme', t)
  }, theme)
  await onlyLocal(context, origin)
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  // A crash an error screen caught only shows as its tagged log line (ErrorRecovery, StarfieldErrorBoundary).
  page.on('console', (message) => {
    if (/^\[[\w-]+-error\]/.test(message.text())) errors.push(message.text().split('\n')[0].slice(0, 200))
  })
  return { page, errors, close: () => context.close() }
}

/** Runs in the page: its title is there and React has taken it over (the holiday card draws its title only then). */
function hasStarted() {
  const title = document.querySelector('main h1')
  return Boolean(title) && Object.keys(title).some((key) => key.startsWith('__react'))
}

/** The problems on one page, in one theme, at one width. */
async function checkView(browser, origin, { url, theme, viewport }) {
  const { page, errors, close } = await openPage(browser, origin, { theme, viewport })
  try {
    await page.goto(origin + url, { waitUntil: 'load' })
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme, { timeout: 5000 })
    const started = await page.waitForFunction(hasStarted, null, { timeout: START_TIMEOUT }).then(() => true, () => false)
    // Half-faded text would fail the contrast check at random, so nothing moves.
    await page.addStyleTag({ content: FREEZE_CSS })
    await page.waitForTimeout(300)
    const problems = started ? [] : [`no working page title after ${START_TIMEOUT / 1000}s: the page may have crashed`]
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (extra > 0) problems.push(`scrolls sideways by ${extra}px`)
    await page.evaluate(AXE)
    const violations = await page.evaluate(async (impacts) => {
      const { violations } = await window.axe.run(document, { resultTypes: ['violations'] })
      return violations
        .filter((v) => impacts.includes(v.impact))
        .map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)
    }, BLOCKING)
    return [...errors.map((message) => `script error: ${message}`), ...problems, ...violations]
  } catch (error) {
    return [...errors.map((message) => `script error: ${message}`), `could not check: ${error.message.split('\n')[0]}`]
  } finally {
    await close()
  }
}

async function runFlow(browser, origin, flow) {
  const { page, errors, close } = await openPage(browser, origin, { theme: 'dark' })
  try {
    await flow(page, async (url) => {
      await page.goto(origin + url)
      await page.waitForFunction(hasStarted, null, { timeout: START_TIMEOUT })
    })
    return errors.map((message) => `script error: ${message}`)
  } catch (error) {
    return [error.message.split('\n')[0], ...errors.map((message) => `script error: ${message}`)]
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
  if (!fs.existsSync(path.join(OUT, 'index.html'))) throw new Error('No static export in out/: run `npm run build` first.')
  const started = Date.now()
  const results = checkWeights()
  const server = await serve(OUT)
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await launchBrowser()
  const jobs = pages.flatMap((url) =>
    (SCENE_THEME[url] ? [SCENE_THEME[url]] : THEMES).flatMap((theme) =>
      VIEWPORTS.map((viewport) => ({
        name: `${url} ${theme} ${viewport.width}px`,
        run: () => checkView(browser, origin, { url, theme, viewport }),
      })),
    ),
  )
  if (!only) for (const [name, flow] of Object.entries(flows)) jobs.push({ name: `flow: ${name}`, run: () => runFlow(browser, origin, flow) })
  const checked = jobs.length
  try {
    const worker = async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) results.push({ name: job.name, problems: await job.run() })
    }
    await Promise.all(Array.from({ length: WORKERS }, worker))
  } finally {
    await browser.close()
    server.close()
  }

  for (const { name, note } of results) if (note) console.log(`${name}: ${note}`)
  const failed = results.filter((result) => result.problems.length)
  for (const { name, problems } of failed) for (const problem of problems) console.error(`✖ ${name}: ${problem}`)
  const seconds = Math.round((Date.now() - started) / 1000)
  console.log(`\n${checked} page views and flows, ${PAGES.length} page weights: ${failed.length} failed (${seconds}s).`)
  process.exitCode = failed.length ? 1 : 0
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
