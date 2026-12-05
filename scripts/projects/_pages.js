'use strict'

/**
 * Project pages as the scripts see them: the content/projects/*.md list (the
 * same rule as listMarkdownSlugs in lib/content.ts), each page's frontmatter,
 * the themes in data/projects.json, and a page's period label.
 */

const fs = require('fs')
const path = require('path')
const matter = require('gray-matter')
const { fromRoot, readJson } = require('../_shared/fs-json')

const PROJECTS_DIR = fromRoot('content/projects')

/** Every page's slug (README.md excluded, any case), in directory order. */
const pageSlugs = () =>
  fs
    .readdirSync(PROJECTS_DIR)
    .filter((name) => name.endsWith('.md') && name.toLowerCase() !== 'readme.md')
    .map((name) => name.slice(0, -3))

/** Every page with its file, frontmatter and body. */
const readPages = () =>
  pageSlugs().map((slug) => {
    const file = path.join(PROJECTS_DIR, `${slug}.md`)
    const { data, content } = matter(fs.readFileSync(file, 'utf8'))
    return { slug, file, data, content }
  })

/** data/projects.json themes by id. */
const loadThemes = () => new Map((readJson(fromRoot('data/projects.json')).themes || []).map((theme) => [theme.id, theme]))

/** A frontmatter date as text: YAML reads an unquoted `2026-08-20` as a Date. */
const asDate = (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? ''))

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEAR_ONLY = /^\d{4}$/
const month = (value) => {
  const m = /^(\d{4})-(\d{2})/.exec(value)
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : value
}

/**
 * The page's period, as formatPeriod in lib/dates.ts writes it (scripts can't
 * import TypeScript; `npm run projects:check` checks the two agree): "Oct 2023
 * – Present", "Aug 2026 – Nov 2026", or '' with no start. Year-precision dates
 * and January-to-December spans read as years: "2024", "2024 – 2026".
 */
function period(start, end) {
  start = asDate(start) || undefined
  end = asDate(end) || undefined
  if (!start) return ''
  const yearOnly = YEAR_ONLY.test(start) || (end !== undefined && YEAR_ONLY.test(end))
  if (yearOnly || (end && /^\d{4}-01$/.test(start) && /^\d{4}-12$/.test(end))) {
    const [from, to] = [start.slice(0, 4), end ? end.slice(0, 4) : 'Present']
    return from === to ? from : `${from} – ${to}`
  }
  if (end && month(end) === month(start)) return month(start)
  return `${month(start)} – ${end ? month(end) : 'Present'}`
}

module.exports = { PROJECTS_DIR, pageSlugs, readPages, loadThemes, asDate, period }
