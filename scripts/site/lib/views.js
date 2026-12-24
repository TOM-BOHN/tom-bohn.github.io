'use strict'

/** Opening the built site in a browser and measuring its pages, for `site:check` (CI) and `site:audit`. */

const fs = require('fs')
const path = require('path')
const { FREEZE_CSS, launchBrowser, loadImages, onlyLocal } = require('../../_shared/capture')
const { serve } = require('../../_shared/static-server')

const OUT = path.resolve(__dirname, '../../../out')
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
/** WCAG 2.2's smallest target (px); links inside text are exempt. */
const MIN_TARGET = 24

/** A page that loads only the export; `errors` collects its script errors. */
async function openPage(browser, origin, { theme, viewport = VIEWPORTS[0], reducedMotion = 'reduce' }) {
  const context = await browser.newContext({ viewport, reducedMotion })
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

/** Open `url` and wait until it responds; false when it never does. */
async function visit(page, url) {
  await page.goto(url, { waitUntil: 'load' })
  return page.waitForFunction(hasStarted, null, { timeout: START_TIMEOUT }).then(() => true, () => false)
}

/** Every page × theme × width, as { url, theme, viewport }. */
const allViews = (pages = PAGES) =>
  pages.flatMap((url) =>
    (SCENE_THEME[url] ? [SCENE_THEME[url]] : THEMES).flatMap((theme) => VIEWPORTS.map((viewport) => ({ url, theme, viewport }))),
  )

/** Runs in the page: its size, sideways scroll and controls smaller than `min` px. */
function measure(min) {
  const root = document.documentElement
  const small = [...document.querySelectorAll('a, button, input, select, [role="button"]')].filter((el) => {
    const { width, height } = el.getBoundingClientRect()
    return getComputedStyle(el).display !== 'inline' && width > 2 && height > 2 && (width < min || height < min)
  })
  return { elements: document.querySelectorAll('*').length, sideways: root.scrollWidth - root.clientWidth, smallTargets: small.length }
}

/**
 * Everything measured about one view: `errors` (script errors), `started`, axe
 * `violations` ({ id, impact, targets }) and what `measure` returns. `screenshot`:
 * a file to save the first screen to.
 */
async function inspectView(browser, origin, { url, theme, viewport }, { screenshot } = {}) {
  const { page, errors, close } = await openPage(browser, origin, { theme, viewport })
  try {
    const started = await visit(page, origin + url)
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme, { timeout: 5000 })
    // Half-faded text would fail the contrast check at random, so nothing moves.
    await page.addStyleTag({ content: FREEZE_CSS })
    await page.waitForTimeout(300)
    if (screenshot) {
      await page.evaluate(loadImages, 5000)
      await page.screenshot({ path: screenshot })
    }
    const measured = await page.evaluate(measure, MIN_TARGET)
    await page.evaluate(AXE)
    const violations = await page.evaluate(async () => {
      const { violations } = await window.axe.run(document, { resultTypes: ['violations'] })
      return violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map((node) => node.target.join(' ')) }))
    })
    return { errors, started, violations, ...measured }
  } finally {
    await close()
  }
}

/** Serve out/, open a browser, and run `jobs` ((browser, origin) => result) a few at a time; results in order. */
async function runInBrowser(jobs) {
  if (!fs.existsSync(path.join(OUT, 'index.html'))) throw new Error('No static export in out/: run `npm run build` first.')
  const server = await serve(OUT)
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await launchBrowser()
  const results = []
  let next = 0
  const worker = async () => {
    while (next < jobs.length) {
      const index = next++
      results[index] = await jobs[index](browser, origin)
    }
  }
  try {
    await Promise.all(Array.from({ length: WORKERS }, worker))
  } finally {
    await browser.close()
    server.close()
  }
  return results
}

module.exports = { OUT, PAGES, THEMES, START_TIMEOUT, allViews, inspectView, openPage, runInBrowser, visit }
