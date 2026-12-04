'use strict'

/**
 * Screenshots of a static export with Playwright and the installed Chrome,
 * used by `releases:shots` and `refactor:baseline` / `refactor:check`.
 *
 * Each shot is { path, theme } (theme: dark | light | xanga, saved in
 * localStorage as the site does). Captures block every request that isn't to
 * the local server (fonts, embeds, live widgets), turn animations off, and
 * hide the role typewriter, so only real design and content changes register.
 */

const { serve } = require('./static-server')

/** Desktop and phone widths. */
const VIEWPORTS = [
  { id: 'desktop', width: 1280, height: 800 },
  { id: 'mobile', width: 390, height: 844 },
]
/** Capture at most this much of each page, from the top. */
const MAX_HEIGHT = 2400
/** Pages captured at once per browser context. */
const CONCURRENCY = 4

const FREEZE_CSS = `
  *, *::before, *::after {
    animation-duration: 0s !important; animation-delay: 0s !important;
    transition: none !important; caret-color: transparent !important;
  }
  .typewriter-cursor { visibility: hidden !important; }
`

/** Launch the installed Chrome (no browser download). */
function launchBrowser() {
  const { chromium } = require('playwright-core')
  return chromium.launch({ channel: 'chrome' })
}

async function captureOne(page, origin, shot, viewport, file) {
  await page.goto(origin + shot.path, { waitUntil: 'load' })
  await page
    .waitForFunction((t) => document.documentElement.getAttribute('data-theme') === t, shot.theme, { timeout: 4000 })
    .catch(() => {})
  await page.addStyleTag({ content: FREEZE_CSS })
  await page.waitForTimeout(600)
  const height = Math.min(MAX_HEIGHT, await page.evaluate(() => document.documentElement.scrollHeight))
  await page.screenshot({
    path: file,
    fullPage: true,
    clip: { x: 0, y: 0, width: viewport.width, height: Math.max(height, viewport.height) },
  })
}

/**
 * Serve `root` and capture every shot at every viewport into
 * `fileFor(shot, viewport)`. `onShot` is called after each one (progress).
 */
async function captureShots(browser, root, shots, { fileFor, onShot = () => {} }) {
  const server = await serve(root)
  const origin = `http://127.0.0.1:${server.address().port}`
  try {
    for (const viewport of VIEWPORTS) {
      for (const theme of [...new Set(shots.map((s) => s.theme))]) {
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
          reducedMotion: 'reduce',
          colorScheme: theme === 'light' ? 'light' : 'dark',
        })
        // The theme is a saved choice in localStorage across the whole history.
        await context.addInitScript((t) => {
          try {
            localStorage.setItem('theme', t)
          } catch {}
        }, theme)
        // Only the local export: no fonts, embeds, analytics or live widgets.
        await context.route('**/*', (route) =>
          route.request().url().startsWith(origin) ? route.continue() : route.abort(),
        )
        const queue = shots.filter((s) => s.theme === theme)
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

module.exports = { VIEWPORTS, launchBrowser, captureShots }
