'use strict'

/** Weekly merge activity and the site's size at each release (routes, pages, posts, badges). */

const { DAY, isoDate } = require('./time')
const { git } = require('../../_shared/sh')

/** Counts of routes, project pages, blog posts and badge images in the tree at `sha`. */
function growthAt(sha) {
  const files = git('ls-tree', '-r', '--name-only', sha).split('\n')
  return {
    routes: files.filter((f) => /^app\/(.+\/)?page\.tsx$/.test(f)).length,
    projects: files.filter((f) => /^content\/projects\/[^/]+\.md$/.test(f) && !/README\.md$/.test(f)).length,
    posts: files.filter((f) => /^content\/blog\/[^/]+\.md$/.test(f) && !/README\.md$/.test(f)).length,
    badges: files.filter((f) => /^public\/badges\/.+\.(png|jpe?g|webp|svg)$/.test(f)).length,
  }
}

/** Monday of the ISO week, as YYYY-MM-DD. */
function weekOf(iso) {
  const d = new Date(isoDate(iso) + 'T00:00:00Z')
  const dow = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - dow)
  return d.toISOString().slice(0, 10)
}

/** PRs merged per week, every week from the first merge to the last (zeros included). */
function activity(prs) {
  const counts = new Map()
  const start = new Date(weekOf(prs[0].mergedAt) + 'T00:00:00Z')
  const end = new Date(weekOf(prs[prs.length - 1].mergedAt) + 'T00:00:00Z')
  for (let d = start; d <= end; d = new Date(d.getTime() + 7 * DAY)) counts.set(d.toISOString().slice(0, 10), 0)
  for (const pr of prs) counts.set(weekOf(pr.mergedAt), counts.get(weekOf(pr.mergedAt)) + 1)
  return [...counts].map(([week, n]) => ({ week, prs: n }))
}

module.exports = { growthAt, activity }
