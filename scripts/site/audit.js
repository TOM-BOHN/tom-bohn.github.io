#!/usr/bin/env node
'use strict'

/**
 * The measured half of a site audit (.cursor/skills/site-audit/SKILL.md): opens
 * the built site as `site:check` does, but reports everything instead of
 * failing on the worst. Run `npm run build` first.
 *
 *   npm run site:audit                       every page type, three themes, two widths
 *   npm run site:audit -- --only /about/     one page
 *
 * Writes scripts/site/.cache/audit/: report.md (accessibility and weight
 * tables), data.json, and the first screen of every view in shots/.
 */

const fs = require('fs')
const path = require('path')
const { option } = require('../_shared/cli')
const { OUT, PAGES, allViews, inspectView, runInBrowser } = require('./lib/views')
const { kb, pageWeight } = require('./lib/weight')

const CACHE = path.join(__dirname, '.cache/audit')
const only = option('--only', null)
const pages = only ? [only] : PAGES
const IMPACTS = ['critical', 'serious', 'moderate', 'minor']

const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n')
const most = (views, key) => Math.max(...views.map((view) => view[key]))

/** axe findings across views: one row per rule and impact, worst first. */
function findings(views) {
  const rules = new Map()
  for (const view of views) {
    for (const { id, impact, targets } of view.violations) {
      const rule = rules.get(id) ?? { id, impact, views: [], example: targets[0] }
      rule.views.push(view.name)
      rules.set(id, rule)
    }
  }
  return [...rules.values()].sort((a, b) => IMPACTS.indexOf(a.impact) - IMPACTS.indexOf(b.impact) || b.views.length - a.views.length)
}

function report(views) {
  const rules = findings(views)
  const byPage = pages.map((url) => {
    const own = views.filter((view) => view.url === url)
    const count = (test) => own.filter(test).length
    return [
      url,
      count((view) => view.violations.length),
      count((view) => view.errors.length || !view.started),
      count((view) => view.sideways > 0),
      most(own, 'smallTargets'),
      most(own, 'elements'),
    ]
  })
  const weights = pages.map((url) => {
    const weight = pageWeight(OUT, url)
    return [url, kb(weight.html), kb(weight.js), kb(weight.css), kb(weight.html + weight.js + weight.css)]
  })
  return [
    '# Site audit: measurements',
    `${views.length} views of ${pages.length} pages, ${new Date().toISOString().slice(0, 10)}. Outside services were blocked, so what they fill in was not checked.`,
    '## Accessibility and layout',
    table(['Page', 'Views with axe findings', 'With script errors', 'Scrolling sideways', 'Small targets (most)', 'Elements (most)'], byPage),
    '### axe findings',
    rules.length
      ? table(['Rule', 'Impact', 'Views', 'Example'], rules.map((r) => [r.id, r.impact, `${r.views.length}: ${r.views.slice(0, 3).join(', ')}`, `\`${r.example}\``]))
      : 'None.',
    '## Page weight (gzipped, first visit, without images and fonts)',
    table(['Page', 'HTML', 'JS', 'CSS', 'Total'], weights),
    '',
  ].join('\n\n')
}

async function main() {
  const shots = path.join(CACHE, 'shots')
  fs.rmSync(CACHE, { recursive: true, force: true })
  fs.mkdirSync(shots, { recursive: true })
  const jobs = allViews(pages).map((view) => {
    const name = `${view.url} ${view.theme} ${view.viewport.width}px`
    const file = `${view.url.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home'}-${view.theme}-${view.viewport.width}.png`
    return async (browser, origin) => ({
      name,
      url: view.url,
      ...(await inspectView(browser, origin, view, { screenshot: path.join(shots, file) })),
    })
  })
  const views = await runInBrowser(jobs)
  fs.writeFileSync(path.join(CACHE, 'data.json'), `${JSON.stringify(views, null, 2)}\n`)
  const text = report(views)
  fs.writeFileSync(path.join(CACHE, 'report.md'), text)
  console.log(text)
  console.log(`Report, data and screenshots: ${path.relative(process.cwd(), CACHE)}/`)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
