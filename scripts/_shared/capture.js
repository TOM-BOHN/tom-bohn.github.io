'use strict'

/**
 * Screenshots of a static export with Playwright and the installed Chrome,
 * used by `releases:shots` and `refactor:baseline` / `refactor:check`.
 *
 * Each shot is { path, theme, storage? } (theme: dark | light | xanga, saved
 * in localStorage as the site does; storage: other saved settings to start
 * from, e.g. maxed star settings for Disco mode). Captures block every request that isn't to
 * the local server (fonts, embeds, live widgets), turn animations off, hide
 * the role typewriter, seed Math.random (random picks, like the Xanga song,
 * repeat) and wait for every image, so only real design and content changes
 * register.
 */

const fs = require('fs')
const { serve } = require('./static-server')

/** Desktop and phone widths. */
const VIEWPORTS = [
  { id: 'desktop', width: 1280, height: 800 },
  { id: 'mobile', width: 390, height: 844 },
]
/** Capture at most this much of each page, from the top. */
const MAX_HEIGHT = 2400
/** Longest wait for a page's images to load (ms). */
const IMAGE_TIMEOUT = 5000
/** Most screenshots taken of one page while waiting for two identical ones. */
const MAX_ATTEMPTS = 4
/** Pages captured at once per browser context. */
const CONCURRENCY = 4

/** What floats over a page's content: the "look applied" banner, the DJ stand and Back to top. Scene captures hide it. */
const FLOATING_CHROME = '[data-url-state-banner], .dj-stand, [data-back-to-top]'

const FREEZE_CSS = `
  *, *::before, *::after {
    animation-duration: 0s !important; animation-delay: 0s !important;
    transition: none !important; caret-color: transparent !important;
  }
  .typewriter-cursor { visibility: hidden !important; }
`

/** Launch the installed Chrome; without one (cloud machines), Playwright's Chromium or `CHROMIUM_PATH`. */
async function launchBrowser() {
  const { chromium } = require('playwright-core')
  try {
    return await chromium.launch({ channel: 'chrome' })
  } catch {
    return chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  }
}

/** Runs in the page before its scripts: Math.random from a fixed seed (mulberry32). */
function seedRandom() {
  let seed = 0x2f6e2b1
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Runs in the page: load lazy images now and wait (up to `ms`) until every image is decoded or failed. */
function loadImages(ms) {
  const images = [...document.images]
  for (const img of images) Object.assign(img, { loading: 'eager', decoding: 'sync' })
  const decoded = images.map((img) => img.decode().catch(() => {}))
  return Promise.race([Promise.all(decoded), new Promise((done) => setTimeout(done, ms))])
}

async function captureOne(page, origin, shot, viewport, file) {
  await page.goto(origin + shot.path, { waitUntil: 'load' })
  await page
    .waitForFunction((t) => document.documentElement.getAttribute('data-theme') === t, shot.theme, { timeout: 4000 })
    .catch(() => {})
  await page.addStyleTag({ content: FREEZE_CSS })
  await page.evaluate(loadImages, IMAGE_TIMEOUT)
  await page.waitForTimeout(600)
  const height = Math.min(MAX_HEIGHT, await page.evaluate(() => document.documentElement.scrollHeight))
  const clip = { x: 0, y: 0, width: viewport.width, height: Math.max(height, viewport.height) }
  // Chrome may first paint scaled images with its fast filter: keep shooting
  // until two shots in a row match (or MAX_ATTEMPTS), and keep the last.
  let previous = null
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const png = await page.screenshot({ fullPage: true, clip })
    if (previous?.equals(png)) break
    previous = png
  }
  fs.writeFileSync(file, previous)
}

/** Only the local export loads: no fonts, embeds, analytics or live widgets. */
const onlyLocal = (target, origin) =>
  target.route('**/*', (route) => (route.request().url().startsWith(origin) ? route.continue() : route.abort()))

/**
 * Serve `root` and capture every shot at every viewport into
 * `fileFor(shot, viewport)`. `onShot` is called after each one (progress).
 */
async function captureShots(browser, root, shots, { fileFor, onShot = () => {} }) {
  const server = await serve(root)
  const origin = `http://127.0.0.1:${server.address().port}`
  try {
    for (const viewport of VIEWPORTS) {
      // One browser context per theme + saved-settings combination.
      const setupOf = (shot) => JSON.stringify({ theme: shot.theme, storage: shot.storage || {} })
      for (const setup of [...new Set(shots.map(setupOf))]) {
        const { theme, storage } = JSON.parse(setup)
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
          reducedMotion: 'reduce',
          colorScheme: theme === 'light' ? 'light' : 'dark',
        })
        // The theme is a saved choice in localStorage across the whole history.
        await context.addInitScript(
          ({ t, saved }) => {
            try {
              localStorage.setItem('theme', t)
              for (const [key, value] of Object.entries(saved)) localStorage.setItem(key, value)
            } catch {}
          },
          { t: theme, saved: storage },
        )
        await context.addInitScript(seedRandom)
        await onlyLocal(context, origin)
        const queue = shots.filter((s) => setupOf(s) === setup)
        const worker = async () => {
          const page = await context.newPage()
          for (let shot = queue.shift(); shot; shot = queue.shift()) {
            await captureOne(page, origin, shot, viewport, fileFor(shot, viewport))
            onShot(shot, viewport)
          }
        }
        await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker))
        await context.close()
      }
    }
  } finally {
    server.close()
  }
}

module.exports = { VIEWPORTS, FREEZE_CSS, FLOATING_CHROME, launchBrowser, seedRandom, loadImages, onlyLocal, captureShots }
