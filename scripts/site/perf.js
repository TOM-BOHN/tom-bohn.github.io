#!/usr/bin/env node
'use strict'

/**
 * Did a change make a page faster? Compares the built out/ with the same page
 * at another commit, on a slowed-down phone. One run says little (timings here
 * vary more than 2x), so the two take turns, several times each, and the
 * medians are compared. How to read it: .cursor/skills/perf-review/SKILL.md.
 *
 *   npm run site:perf -- --before origin/sandbox
 *   npm run site:perf -- --before out                      out/ against itself: how noisy is this machine?
 *   npm run site:perf -- --before <folder>                 against a copy of out/, e.g. one with a feature taken out
 *   options: --path /projects/   --theme light   --runs 7
 */

const fs = require('fs')
const path = require('path')
const { option } = require('../_shared/cli')
const { launchBrowser } = require('../_shared/capture')
const { git } = require('../_shared/sh')
const { exportFor } = require('../_shared/static-export')
const { serve } = require('../_shared/static-server')
const { OUT, openPage } = require('./lib/views')

const before = option('--before', null)
const url = option('--path', '/')
const theme = option('--theme', 'dark')
const runs = Number(option('--runs', '5'))
const PHONE = { width: 390, height: 844 }
const CPU_SLOWDOWN = 4
/** How long each run watches the page after it starts loading (ms). */
const WATCH = 3000
/** A task longer than this blocks input; the time above it counts as blocking (ms). */
const LONG_TASK = 50

/** Row label → Chrome's own running total, in seconds. */
const TOTALS = { 'Main thread busy': 'TaskDuration', 'Style recalculation': 'RecalcStyleDuration', Layout: 'LayoutDuration', Script: 'ScriptDuration' }

/** One visit's timings, in ms. */
async function measure(browser, origin) {
  const { page, close } = await openPage(browser, origin, { theme, viewport: PHONE, reducedMotion: 'no-preference' })
  try {
    await page.addInitScript(() => {
      window.__long = []
      new PerformanceObserver((list) => window.__long.push(...list.getEntries().map((e) => e.duration))).observe({ type: 'longtask', buffered: true })
    })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable')
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN })
    await page.goto(origin + url, { waitUntil: 'commit' })
    await page.waitForTimeout(WATCH)
    const totals = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]))
    const long = await page.evaluate(() => window.__long)
    return {
      ...Object.fromEntries(Object.entries(TOTALS).map(([label, name]) => [label, totals[name] * 1000])),
      Blocking: long.reduce((sum, duration) => sum + Math.max(0, duration - LONG_TASK), 0),
    }
  } finally {
    await close()
  }
}

const sorted = (values) => [...values].sort((a, b) => a - b)
const median = (values) => sorted(values)[Math.floor(values.length / 2)]
const range = (values) => `${Math.round(Math.min(...values))}–${Math.round(Math.max(...values))}`

/** Faster or slower only when the two sets of runs don't overlap at all. */
function verdict(a, b) {
  if (Math.max(...b) < Math.min(...a)) return 'faster'
  if (Math.min(...b) > Math.max(...a)) return 'slower'
  return 'no clear difference'
}

async function main() {
  if (!before) throw new Error('Name what to compare with: --before origin/sandbox')
  const folder = fs.existsSync(path.join(before, 'index.html'))
  const sha = folder ? null : git('rev-parse', before).trim()
  const sides = [
    { name: before, root: folder ? path.resolve(before) : exportFor(sha, { dest: path.join(__dirname, '.cache/builds', sha) }), results: [] },
    { name: 'out/', root: OUT, results: [] },
  ]
  for (const side of sides) side.server = await serve(side.root)
  const browser = await launchBrowser()
  try {
    // One at a time, taking turns: a busy moment on the machine hits both sides.
    for (let run = 0; run < runs; run++) {
      for (const side of run % 2 ? [...sides].reverse() : sides) {
        side.results.push(await measure(browser, `http://127.0.0.1:${side.server.address().port}`))
      }
    }
  } finally {
    await browser.close()
    for (const { server } of sides) server.close()
  }

  const [a, b] = sides
  console.log(`${url}, ${theme} theme, phone at ${CPU_SLOWDOWN}x slowdown, first ${WATCH / 1000}s, ${runs} runs each. Median ms (range).\n`)
  console.log(`| | ${a.name} | ${b.name} | Change | |\n|---|---|---|---|---|`)
  for (const label of Object.keys(a.results[0])) {
    const [x, y] = [a, b].map((side) => side.results.map((result) => result[label]))
    const change = median(x) ? `${Math.round((median(y) / median(x) - 1) * 100)}%` : '–'
    console.log(`| ${label} | ${Math.round(median(x))} (${range(x)}) | ${Math.round(median(y))} (${range(y)}) | ${change} | ${verdict(x, y)} |`)
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
