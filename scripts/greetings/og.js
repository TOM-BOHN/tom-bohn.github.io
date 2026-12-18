#!/usr/bin/env node
'use strict'

/**
 * The holiday card's link preview (public/images/greetings/og.png, 1200 × 630):
 * the opened card at /greetings/ in the static export, with the DJ stand
 * hidden so the greeting shows. Rerun after changing the card's words
 * (data/greetings.json) or look. Needs `npm run build` first (out/).
 *
 * Usage: npm run greetings:og
 */

const path = require('path')
const { fromRoot } = require('../_shared/fs-json')
const { serve } = require('../_shared/static-server')
const { FLOATING_CHROME, FREEZE_CSS, launchBrowser, loadImages, onlyLocal, seedRandom } = require('../_shared/capture')

const OUT = fromRoot('public/images/greetings/og.png')
const SIZE = { width: 1200, height: 630 }
/** GREETING_PATH and GREETING_OPENED_KEY in lib/greetingModel.ts, and the card heading's id in GreetingCard.tsx. */
const PAGE = '/greetings/'
const OPENED_KEY = 'greeting-opened'
const HEADING = '#greeting-heading'
/** The floating chrome, the footer, and what the page marks `data-og-hide`: whatever would crowd the card in the preview. */
const HIDE = `${FLOATING_CHROME}, .site-footer { display: none !important; } [data-og-hide] { visibility: hidden; }`

async function main() {
  const server = await serve(fromRoot('out'))
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await launchBrowser()
  try {
    const page = await browser.newPage({ viewport: SIZE })
    await onlyLocal(page, origin)
    await page.addInitScript(seedRandom)
    // Arrive with the card already opened, as after a reload.
    await page.addInitScript((key) => sessionStorage.setItem(key, '1'), OPENED_KEY)
    await page.goto(`${origin}${PAGE}`, { waitUntil: 'load' })
    await page.waitForSelector(HEADING)
    await page.addStyleTag({ content: FREEZE_CSS + HIDE })
    await page.evaluate(loadImages, 5000)
    await page.waitForTimeout(1500)
    await page.locator(HEADING).evaluate((el) => el.closest('article').scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(300)
    await page.screenshot({ path: OUT })
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`)
  } finally {
    await browser.close()
    server.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
