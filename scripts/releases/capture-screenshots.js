#!/usr/bin/env node
'use strict'

/**
 * Screenshot the site as it stood at the end of each release and measure how
 * much each release changed what visitors see (spec §4.4, phase 4).
 *
 * For each release in data/releases.json (oldest first) it builds the
 * release's last merge commit in a temporary git worktree (the export, or the
 * build failure, is then cached, so later runs never rebuild), serves it locally and captures it at
 * desktop and phone widths with Playwright (the installed Chrome), in dark
 * mode. Shots per release: the main pages below (they set the visual score),
 * a sample blog post and project page (a type that didn't exist before shows
 * as new), Home in Xanga mode when the release touches Xanga, and view
 * toggles listed under `shots:` in content/releases/releases.yml.
 * Each release is compared with the one before it: the share of pixels that
 * changed, per shot and width. Results go to content/releases/visual.json
 * (committed; `npm run releases` folds them into the impact scores) and
 * desktop thumbnails of the shots a release card shows (new, or changed by
 * 5% or more) go to public/images/releases/<commit>/.
 *
 * Building old commits, capturing and the pixel diff are shared with
 * `refactor:check`: scripts/_shared/static-export.js, capture.js and
 * pixel-diff.js.
 *
 * Usage:
 *   npm run releases:shots                   # releases not captured yet
 *   npm run releases:shots -- --release 2026-12-b
 *   npm run releases:shots -- --all          # recapture everything
 *   npm run releases:shots -- --keep         # keep the temp worktrees
 *   npm run releases:shots -- --diff-only    # no captures: redo diffs + thumbnails from the cache
 *   npm run releases:shots -- --rebuild      # rebuild exports even if cached (and retry failed builds)
 *
 * Then rerun `npm run releases`. Full-size captures are cached in the
 * git-ignored scripts/releases/.cache/shots/<commit>/.
 */

const fs = require('fs')
const path = require('path')
const sharp = require('sharp')
const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')
const { flag, option } = require('../_shared/cli')
const { git } = require('../_shared/sh')
const { exportFor } = require('../_shared/static-export')
const { VIEWPORTS, launchBrowser, captureShots } = require('../_shared/capture')
const { changedShare } = require('../_shared/pixel-diff')
const { VOCAB, RELEASES_FILE, VISUAL_FILE, readOverrides, round3, mean, shortSha, thumbFile } = require('./shared')

const CACHE_DIR = path.join(__dirname, '.cache/shots')
const BUILD_CACHE = path.join(__dirname, '.cache/builds')
const THUMB_DIR = fromRoot('public/images/releases')

/** Cached full-size capture of one shot at one viewport, and whether a shot has both widths. */
const png = (commit, id, viewportId) => path.join(CACHE_DIR, commit, `${id}-${viewportId}.png`)
const has = (commit, id) => VIEWPORTS.every((v) => fs.existsSync(png(commit, id, v.id)))

/** Pages compared at every release. A page that didn't exist yet captures the 404 page. */
const PAGES = [
  { path: '/', slug: 'home', label: 'Home' },
  { path: '/about/', slug: 'about', label: 'About' },
  { path: '/blog/', slug: 'blog', label: 'Blog' },
  { path: '/projects/', slug: 'projects', label: 'Projects' },
  { path: '/hub/', slug: 'hub', label: 'Hub' },
]
/**
 * A page shows before/after images only when at least this share of it
 * changed (mean of both widths). Not written to visual.json: `show` on each
 * shot already applies it.
 */
const MIN_PAGE_CHANGE = 0.05

// ---------------------------------------------------------------------------
// Shots
// ---------------------------------------------------------------------------

/** Bump to recapture every cached shot (e.g. after changing how pages are set up). */
const CAPTURE_VERSION = 2

/**
 * Detail page types: one sample page each. The sample is the slug present at
 * the most release commits (so most comparisons are the same page), falling
 * back to the first one a commit has. A commit with none has no page of that
 * type yet, so the next release shows it as new.
 */
const DETAIL_TYPES = [
  { id: 'blog-post', label: 'Blog post', dir: 'content/blog', route: '/blog/' },
  { id: 'project-page', label: 'Project page', dir: 'content/projects', route: '/projects/' },
]

function slugsAt(commit, dir) {
  try {
    return git('ls-tree', '--name-only', commit, `${dir}/`)
      .split('\n')
      .map((f) => path.basename(f))
      .filter((f) => f.endsWith('.md') && f !== 'README.md')
      .map((f) => f.slice(0, -3))
      .sort()
  } catch {
    return []
  }
}

function pickSamples(releases) {
  return DETAIL_TYPES.map((type) => {
    const counts = new Map()
    const perCommit = new Map(releases.map((r) => [r.commit, slugsAt(r.commit, type.dir)]))
    for (const slugs of perCommit.values()) for (const slug of slugs) counts.set(slug, (counts.get(slug) ?? 0) + 1)
    const best = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0]
    const pathAt = (commit) => {
      const slugs = perCommit.get(commit) || []
      const slug = slugs.includes(best) ? best : slugs[0]
      return slug ? `${type.route}${slug}/` : null
    }
    return { ...type, pathAt }
  })
}

/** Configured toggle shots from releases.yml `shots:`. */
function loadToggleShots() {
  return (readOverrides().shots || []).map((t) => ({
    pr: t.pr,
    id: String(t.id || t.label).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    label: t.label,
    path: t.path,
    theme: t.theme || 'dark',
    storage: t.storage && Object.fromEntries(Object.entries(t.storage).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])),
  }))
}

/**
 * The shots a release is compared on (resolved later per commit): the core
 * pages, one sample per detail page type, Home in Xanga mode when the release
 * touches Xanga, and configured toggles whose PR is in the release (featured:
 * the release introduced that view, so its card always shows it).
 * kind: page (counts toward the visual score) | detail | mode.
 */
function shotsFor(release, samples, toggles) {
  const prs = new Set(release.initiatives.flatMap((i) => i.prs.map((p) => p.number)))
  const shots = PAGES.map((p) => ({ id: p.slug, label: p.label, kind: 'page', theme: 'dark', path: () => p.path }))
  for (const s of samples) shots.push({ id: s.id, label: s.label, kind: 'detail', theme: 'dark', path: s.pathAt })
  if (release.initiatives.some((i) => i.areas.includes('xanga')))
    shots.push({ id: 'home-xanga', label: 'Home (Xanga mode)', kind: 'mode', theme: 'xanga', path: () => '/' })
  for (const t of toggles)
    if (prs.has(t.pr)) shots.push({ id: t.id, label: t.label, kind: 'mode', theme: t.theme, storage: t.storage, path: () => t.path, featured: true })
  return shots
}

// ---------------------------------------------------------------------------
// Capture
// ---------------------------------------------------------------------------

const metaFile = (commit) => path.join(CACHE_DIR, commit, 'meta.json')
const readMeta = (commit) => {
  const meta = readJson(metaFile(commit), null)
  return meta?.version === CAPTURE_VERSION ? meta : { version: CAPTURE_VERSION, shots: {} }
}

/** Does the export have this page? (A missing page would capture the 404 page.) */
function existsIn(out, urlPath) {
  const pathname = urlPath.split('?')[0]
  return fs.existsSync(path.join(out, pathname, 'index.html'))
}

/** Capture the given shots of one commit's export into the cache, in the shot's theme. */
async function capture(browser, out, commit, shots) {
  const dir = path.join(CACHE_DIR, commit)
  fs.mkdirSync(dir, { recursive: true })
  const meta = readMeta(commit)
  await captureShots(browser, out, shots, { fileFor: (shot, viewport) => png(commit, shot.id, viewport.id) })
  for (const shot of shots) meta.shots[shot.id] = { path: shot.path, theme: shot.theme, exists: existsIn(out, shot.path) }
  writeJson(metaFile(commit), meta)
}

// ---------------------------------------------------------------------------
// Diff and thumbnails
// ---------------------------------------------------------------------------

/** The card thumbnail: the top of the desktop capture (one viewport), scaled to the card's size. */
const DESKTOP = VIEWPORTS.find((v) => v.id === 'desktop')
if (DESKTOP.width * VOCAB.thumbnail.height !== DESKTOP.height * VOCAB.thumbnail.width)
  throw new Error('lib/releaseVocab.json thumbnail must have the desktop viewport\'s shape, or thumbnails stretch')

async function thumbnail(commit, slug) {
  const file = thumbFile(commit, slug)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  await sharp(png(commit, slug, DESKTOP.id))
    .extract({ left: 0, top: 0, width: DESKTOP.width, height: DESKTOP.height })
    .resize(VOCAB.thumbnail.width, VOCAB.thumbnail.height)
    .webp({ quality: 70 })
    .toFile(file)
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const data = readJson(RELEASES_FILE)
  if (!data?.releases?.length) throw new Error('Run `npm run releases` first: data/releases.json is empty')
  const releases = [...data.releases].reverse() // oldest first
  if (releases.some((r) => !r.commit)) throw new Error('data/releases.json has no commits; rerun `npm run releases`')
  const onlyId = option('--release')
  if (onlyId && !releases.some((r) => r.id === onlyId)) throw new Error(`No release ${onlyId}`)

  const samples = pickSamples(releases)
  const toggles = loadToggleShots()

  // What each commit needs: its own release's shots and the next release's
  // (as that release's "before"), resolved to this commit's paths.
  const needs = new Map(releases.map((r) => [r.commit, new Map()]))
  releases.forEach((r, i) => {
    const commits = i > 0 ? [r.commit, releases[i - 1].commit] : [r.commit]
    for (const shot of shotsFor(r, samples, toggles))
      for (const commit of commits) {
        const p = shot.path(commit)
        if (p) needs.get(commit).set(shot.id, { ...shot, path: p })
      }
  })

  // Capture what's missing (or everything with --all), building only commits with no cached export.
  if (!flag('--diff-only')) {
    const browser = await launchBrowser()
    try {
      for (const r of releases) {
        if (onlyId && r.id !== onlyId) continue
        const meta = readMeta(r.commit)
        const missing = [...needs.get(r.commit).values()].filter(
          (s) =>
            flag('--all') ||
            meta.shots[s.id]?.path !== s.path ||
            meta.shots[s.id]?.theme !== s.theme ||
            !has(r.commit, s.id),
        )
        if (missing.length === 0) continue
        console.log(`\n${r.id}  ${r.title}  (${shortSha(r.commit)}): ${missing.length} shot(s)`)
        try {
          const out = exportFor(r.commit, { dest: path.join(BUILD_CACHE, r.commit), rebuild: flag('--rebuild'), keep: flag('--keep') })
          console.log('    capturing…')
          await capture(browser, out, r.commit, missing)
        } catch (error) {
          console.warn(`  ! ${r.id} skipped: ${String(error.message).replace(/\n/g, '\n      ')}`)
        }
      }
    } finally {
      await browser.close()
    }
  }

  // Compare each release with the one before, shot by shot. The first
  // release (the launch) has nothing before it: every page it captured is new,
  // so its card shows the whole set (and it gets no visual score).
  const visual = { pages: PAGES.map(({ path: p, slug, label }) => ({ path: p, slug, label })), diffs: {} }
  for (let i = 0; i < releases.length; i++) {
    const [before, after] = [releases[i - 1] ?? null, releases[i]]
    const [metaBefore, metaAfter] = [before && readMeta(before.commit), readMeta(after.commit)]
    // No usable "before" capture at all (e.g. that commit doesn't build): no comparison.
    if (before && !PAGES.every((p) => has(before.commit, p.slug) && has(after.commit, p.slug))) continue
    const pages = {}
    const shots = []
    for (const shot of shotsFor(after, samples, toggles)) {
      const a = metaAfter.shots[shot.id]
      if (!a?.exists || !has(after.commit, shot.id)) continue
      const b = metaBefore?.shots[shot.id]
      const isNew = !b?.exists || !has(before.commit, shot.id)
      const widths = {}
      if (!isNew)
        for (const v of VIEWPORTS) widths[v.id] = round3(await changedShare(png(before.commit, shot.id, v.id), png(after.commit, shot.id, v.id)))
      if (shot.kind === 'page' && before) pages[a.path] = widths
      const change = isNew ? 1 : round3(mean(Object.values(widths)))
      shots.push({
        id: shot.id,
        label: shot.label,
        kind: shot.kind,
        path: a.path,
        change,
        ...(isNew ? { new: true } : {}),
        // Shown on the card when the page is new, a featured toggle, or changed by MIN_PAGE_CHANGE or more.
        show: !before || (after.tier !== 'upkeep' && (isNew || shot.featured || change >= MIN_PAGE_CHANGE)),
      })
    }
    if (before || shots.length) visual.diffs[after.commit] = { before: before?.commit ?? null, pages, shots }
  }

  // Thumbnails for exactly the shots shown; the folder is rebuilt each run.
  fs.rmSync(THUMB_DIR, { recursive: true, force: true })
  const thumbs = new Set()
  for (const [commit, diff] of Object.entries(visual.diffs))
    for (const shot of diff.shots.filter((s) => s.show)) {
      for (const c of shot.new ? [commit] : [commit, diff.before]) {
        const key = `${c}/${shot.id}`
        if (thumbs.has(key)) continue
        thumbs.add(key)
        await thumbnail(c, shot.id)
      }
    }
  visual.thumbnails = [...new Set([...thumbs].map(shortSha))].sort()

  writeJson(VISUAL_FILE, visual)
  console.log(`\nWrote ${path.relative(fromRoot(), VISUAL_FILE)} (${Object.keys(visual.diffs).length} comparisons, ${thumbs.size} thumbnails)`)
  console.log('Now rerun `npm run releases` to fold visual change into the scores.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
