#!/usr/bin/env node
/**
 * Quality gate for project pages (content/projects/*.md). CI runs it on every
 * pull request that touches project pages, their images, or these scripts.
 *
 *   npm run projects:check                # every page
 *   npm run projects:check -- covid-19    # one or more pages
 *
 * Every page: frontmatter shape, theme and status, dates, hero and figure
 * files, alt text, image sizes, links, and on-site `related` links.
 *
 * Data Science pages (theme `data-science`) also get the mechanical half of
 * the write-up rubric in .cursor/skills/ds-project-pages/SKILL.md: title and
 * summary length, a headline number, the four sections, word count, voice,
 * and the standard role. Accuracy and framing still need a read.
 *
 * Errors (✗) fail the run; warnings (!) are printed but pass. On GitHub
 * Actions each one is also emitted as an annotation on the file.
 */
const fs = require('fs')
const path = require('path')
const { fromRoot } = require('../_shared/fs-json')
const { readPages, loadThemes, asDate, period } = require('./_pages')

const ROOT = fromRoot()
const BLOG_DIR = fromRoot('content/blog')
const PUBLIC = fromRoot('public')

const STATUSES = ['active', 'shipped']
/** `YYYY` (year precision, for long-running work), `YYYY-MM`, or `YYYY-MM-DD`. */
const DATE = /^\d{4}(-\d{2}(-\d{2})?)?$/
const MAX_IMAGE_BYTES = 500 * 1024

const DS = {
  theme: 'data-science',
  roles: [
    'Sole author: data preparation, modeling, and write-up',
    'Sole author: analysis and write-up',
    'Sole author: chart design, user testing, and write-up',
  ],
  sections: ['What it is', 'Why it matters', 'How it works', 'Results'],
  maxFigureBytes: 300 * 1024,
}

const words = (text) => String(text || '').split(/\s+/).filter(Boolean).length
const exists = (publicPath) => fs.existsSync(path.join(PUBLIC, decodeURI(publicPath.split(/[?#]/)[0])))
const sizeOf = (publicPath) => fs.statSync(path.join(PUBLIC, decodeURI(publicPath.split(/[?#]/)[0]))).size

/** Period cases with the label lib/dates.ts formatPeriod gives (heroes.js title cards must agree). */
const PERIOD_CASES = [
  [['2023-10'], 'Oct 2023 – Present'],
  [['2026-08', '2026-11'], 'Aug 2026 – Nov 2026'],
  [['2026-08', '2026-08-20'], 'Aug 2026'],
  [['2024'], '2024 – Present'],
  [['2024', '2026'], '2024 – 2026'],
  [['2024-01', '2025-12'], '2024 – 2025'],
  [['2025-01', '2025-12'], '2025'],
]

/** lib/dates.ts formatPeriod, where this Node can load TypeScript (22.18+); null where it can't. */
function tsFormatPeriod() {
  try {
    return require(path.join(ROOT, 'lib', 'dates.ts')).formatPeriod
  } catch {
    return null
  }
}

/**
 * Title cards (heroes.js) label the period with _pages.js `period`, a port of
 * formatPeriod. Errors where the two disagree on the cases above or, where
 * the TypeScript loads, on the checked pages' dates.
 */
function periodParity(pages) {
  const ts = tsFormatPeriod()
  const cases = PERIOD_CASES.map(([args, want]) => ({ args, want }))
  if (ts) for (const { data } of pages) if (data.start) cases.push({ args: [data.start, data.end].filter(Boolean).map(asDate) })
  return cases
    .map(({ args, want = ts(...args) }) => ({ args, want, got: period(...args) }))
    .filter(({ want, got }) => (want ?? '') !== got)
    .map(({ args, want, got }) => `period(${args.join(', ')}): heroes.js "${got}", lib/dates.ts "${want}"`)
}

/** Does an on-site href point at a page this site builds? */
function internalTargetExists(href, slugs) {
  const clean = href.split(/[?#]/)[0]
  if (clean === '/' || clean === '') return true
  const project = clean.match(/^\/projects\/([^/]+)\/?$/)
  if (project) return slugs.has(project[1])
  const post = clean.match(/^\/blog\/([^/]+)\/?$/)
  if (post) return fs.existsSync(path.join(BLOG_DIR, `${post[1]}.md`))
  const route = clean.replace(/^\/|\/$/g, '').split('/')[0]
  return fs.existsSync(path.join(ROOT, 'app', route)) || exists(clean)
}

function checkPage(page, { themes, slugs }) {
  const { data, content } = page
  const problems = []
  const error = (message) => problems.push({ level: 'error', message })
  const warn = (message) => problems.push({ level: 'warning', message })

  // Frontmatter
  if (!data.title) error('title is missing')
  if (!data.summary) error('summary is missing')
  const theme = themes.get(data.theme)
  if (!theme) error(`theme "${data.theme}" is not a theme id in data/projects.json`)
  else if (theme.draft) warn(`theme "${data.theme}" is a draft, so this page is hidden`)
  if (!STATUSES.includes(data.status)) error(`status "${data.status}" is not one of ${STATUSES.join(', ')}`)
  const start = asDate(data.start)
  const end = asDate(data.end)
  if (data.start && !DATE.test(start)) error(`start "${start}" is not YYYY, YYYY-MM or YYYY-MM-DD`)
  if (data.end && !DATE.test(end)) error(`end "${end}" is not YYYY, YYYY-MM or YYYY-MM-DD`)
  // Compare at the coarser precision, so '2025' to '2025' or '2025-03' to '2025' is fine.
  const precision = Math.min(start.length, end.length)
  if (data.start && data.end && end.slice(0, precision) < start.slice(0, precision)) error(`end ${end} is before start ${start}`)
  if (data.featured !== undefined && (typeof data.featured !== 'string' || !data.featured.trim())) error('featured must be one line of text (the result shown on Home)')
  if (data.timeline !== undefined && !['major', 'minor'].includes(data.timeline)) error(`timeline "${data.timeline}" is not major or minor`)
  if (data.end && data.status === 'active') warn('status is active but the page has an end date')

  // Images
  if (data.hero) {
    if (String(data.hero).startsWith('/') && !exists(data.hero)) error(`hero ${data.hero} does not exist in public/`)
    else if (String(data.hero).startsWith('/') && sizeOf(data.hero) > MAX_IMAGE_BYTES) warn(`hero is ${Math.round(sizeOf(data.hero) / 1024)} KB (keep images under 500 KB)`)
    if (!data.heroAlt && !data.heroFigure) error('hero has no heroAlt')
    if (content.includes(`](${data.hero})`)) error('hero is also embedded in the body (the page already shows it at the top)')
  }
  const figures = Array.isArray(data.figures) ? data.figures : []
  const figureIds = new Set(figures.map((figure) => String(figure.id)))
  for (const figure of figures) {
    if (!figure.alt) error(`figure ${figure.id}: alt is missing`)
    if (!figure.credit || !figure.source) error(`figure ${figure.id}: credit and source are required for publisher images`)
  }
  for (const [, id] of content.matchAll(/\{\{figure:([^}]+)\}\}/g)) {
    if (!figureIds.has(id.trim())) error(`{{figure:${id}}} has no matching entry in figures`)
  }
  if (data.heroFigure && !figureIds.has(String(data.heroFigure))) error(`heroFigure ${data.heroFigure} is not in figures`)
  for (const figure of Array.isArray(data.notebookFigures) ? data.notebookFigures : []) {
    if (!figure.alt || words(figure.alt) < 4) error(`notebook figure ${figure.id}: alt text is missing or too short`)
    const published = ['png', 'jpg'].map((ext) => `/images/projects/${page.slug}/${figure.id}.${ext}`).find(exists)
    if (!published) error(`notebook figure ${figure.id} is not published (npm run projects:ds -- --publish)`)
  }
  for (const [match, alt, src] of content.matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g)) {
    if (!alt.trim()) error(`image ${src} has no alt text`)
    if (src.startsWith('/')) {
      if (!exists(src)) error(`image ${src} does not exist in public/`)
      else if (sizeOf(src) > MAX_IMAGE_BYTES) warn(`image ${src} is ${Math.round(sizeOf(src) / 1024)} KB (keep images under 500 KB)`)
    }
    void match
  }

  // Links
  const links = Array.isArray(data.links) ? data.links : []
  for (const link of links) {
    if (!link.label) error(`link ${link.url} has no label`)
    if (!/^https:\/\//.test(String(link.url || ''))) error(`link "${link.label}" is not an https:// URL`)
    if (link.archived && !/^https:\/\//.test(String(link.archived))) error(`link "${link.label}": archived is not an https:// URL`)
    if (link.archived && /^https?:\/\/(www\.)?github\.com\/TOM-BOHN\//i.test(String(link.url))) error(`link "${link.label}": own repos don't get an archived snapshot (remove archived)`)
  }
  for (const item of Array.isArray(data.related) ? data.related : []) {
    if (!item.label || !item.href) error('a related entry needs label and href')
    else if (String(item.href).startsWith('/') && !internalTargetExists(String(item.href), slugs)) error(`related link ${item.href} does not match a page on this site`)
  }
  for (const [, href] of content.matchAll(/\]\((\/(?:projects|blog)\/[^)\s]*)\)/g)) {
    if (!internalTargetExists(href, slugs)) error(`body link ${href} does not match a page on this site`)
  }

  if (data.theme === DS.theme) checkDataSciencePage(page, { error, warn })
  return problems
}

/** The mechanical half of the Data Science write-up rubric. */
function checkDataSciencePage({ data, content, slug }, { error, warn }) {
  const body = content.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\|[^\n]*\|/g, (row) => row.replace(/[|-]/g, ' '))

  if (String(data.title || '').length > 70) error(`title is ${String(data.title).length} characters (70 or fewer)`)
  if (data.summary) {
    if (words(data.summary) > 45) warn(`summary is ${words(data.summary)} words (aim for 45 or fewer)`)
    if (!/\d/.test(data.summary)) warn('summary has no number: give the headline result')
  }
  if (data.status !== 'shipped') error(`status is "${data.status}", expected "shipped"`)
  if (!DS.roles.includes(data.role)) error(`role is not one of the standard roles: ${DS.roles.map((r) => `"${r}"`).join(', ')}`)
  if (!data.repo) error('repo is missing')
  if (!data.start) error('start is missing')
  if (!data.end) error('end is missing (set end equal to start for a one-month project)')
  const stack = Array.isArray(data.stack) ? data.stack : []
  if (stack.length < 3 || stack.length > 7) warn(`stack has ${stack.length} items (aim for 3–7 concrete tools)`)

  const links = Array.isArray(data.links) ? data.links : []
  if (!links.some((link) => /github\.com\/[^/]+\/[^/]+\/?$/.test(link.url))) error('links: no repository link')
  if (!links.some((link) => /\/blob\/.+\.(ipynb|Rmd|pdf)$/i.test(decodeURIComponent(link.url)))) error('links: no notebook or report link')
  if (!links.some((link) => !/github\.com\/TOM-BOHN\//i.test(link.url))) error('links: no dataset or competition link (only the repo and its files)')
  if (links.length < 3) warn('links: fewer than 3 (add the dataset or competition the project uses)')
  for (const link of links) {
    if (/\.pdf$/i.test(decodeURIComponent(link.url)) && /github\.com/.test(link.url) && !/\(PDF\)$/.test(link.label)) warn(`link "${link.label}": report links end in "(PDF)"`)
  }
  if (!(data.related || []).some((item) => String(item.href).startsWith('/certifications/'))) warn('related: no link to the education entry')

  const headings = [...content.matchAll(/^## (.+)$/gm)].map((match) => match[1].trim())
  if (headings.join('|') !== DS.sections.join('|')) error(`sections are [${headings.join(', ')}], expected [${DS.sections.join(', ')}]`)
  const count = words(body)
  if (count < 250 || count > 650) warn(`body is ${count} words (aim for 250–650)`)
  if (/[—–]/.test(content + data.summary + data.title)) warn('uses an em or en dash: rewrite with commas, colons, or parentheses')
  if (/\b(in this notebook|this assignment|the assignment|homework)\b/i.test(content)) warn('mentions the notebook or assignment: describe the project, not the coursework')

  if (!data.hero) error('no hero image (every Data Science page has one)')
  for (const figure of Array.isArray(data.notebookFigures) ? data.notebookFigures : []) {
    const published = ['png', 'jpg'].map((ext) => `/images/projects/${slug}/${figure.id}.${ext}`).find(exists)
    if (published && sizeOf(published) > DS.maxFigureBytes) warn(`figure ${figure.id} is ${Math.round(sizeOf(published) / 1024)} KB (300 KB or less)`)
  }
}

/** Runs the checks; returns the exit code (1 when any page has an error). */
function run(only = []) {
  const all = readPages()
  const themes = loadThemes()
  const slugs = new Set(all.map((page) => page.slug))
  const pages = (only.length ? all.filter((page) => only.includes(page.slug)) : all).filter((page) => !page.data.draft)
  const unknown = only.filter((slug) => !slugs.has(slug))
  if (unknown.length) console.error(`No page named: ${unknown.join(', ')}`)
  const annotate = process.env.GITHUB_ACTIONS === 'true'
  let errors = 0
  let warnings = 0
  for (const page of pages) {
    const problems = checkPage(page, { themes, slugs })
    const pageErrors = problems.filter((p) => p.level === 'error').length
    errors += pageErrors
    warnings += problems.length - pageErrors
    console.log(`${pageErrors ? '✗' : problems.length ? '!' : '✓'} ${page.slug}`)
    for (const problem of problems) {
      console.log(`    ${problem.level === 'error' ? '✗' : '!'} ${problem.message}`)
      if (annotate) console.log(`::${problem.level} file=${path.relative(ROOT, page.file)}::${problem.message}`)
    }
  }
  const parity = periodParity(pages)
  for (const message of parity) console.log(`✗ ${message}`)
  errors += parity.length
  console.log(`\n${pages.length} page(s): ${errors} error(s), ${warnings} warning(s).`)
  if (pages.some((page) => page.data.theme === DS.theme)) {
    console.log('Data Science pages: accuracy and framing still need a read against the rubric (.cursor/skills/ds-project-pages/SKILL.md).')
  }
  return errors || unknown.length ? 1 : 0
}

module.exports = { run, checkPage }

if (require.main === module) {
  process.exitCode = run(process.argv.slice(2).filter((arg) => !arg.startsWith('--')))
}
