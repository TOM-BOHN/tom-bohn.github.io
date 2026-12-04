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
 *
 * Captures block every request that isn't to the local server (fonts,
 * embeds, live widgets), turn animations off, and hide the role typewriter, so
 * only real design and content changes register.
 */

const fs = require('fs')
const os = require('os')
const path = require('path')
const http = require('http')
const { execFileSync } = require('child_process')
const sharp = require('sharp')
const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')

const RELEASES_FILE = fromRoot('data/releases.json')
const VISUAL_FILE = fromRoot('content/releases/visual.json')
const CACHE_DIR = path.join(__dirname, '.cache/shots')
const THUMB_DIR = fromRoot('public/images/releases')

/** Pages compared at every release. A page that didn't exist yet captures the 404 page. */
const PAGES = [
  { path: '/', slug: 'home', label: 'Home' },
  { path: '/about/', slug: 'about', label: 'About' },
  { path: '/blog/', slug: 'blog', label: 'Blog' },
  { path: '/projects/', slug: 'projects', label: 'Projects' },
  { path: '/hub/', slug: 'hub', label: 'Hub' },
]
const VIEWPORTS = [
  { id: 'desktop', width: 1280, height: 800 },
  { id: 'mobile', width: 390, height: 844 },
]
/** A page shows before/after images only when at least this share of it changed (mean of both widths). */
const MIN_PAGE_CHANGE = 0.05
/** Compare at most this much of each page, from the top. */
const MAX_HEIGHT = 2400
/** A pixel counts as changed when any channel differs by more than this (absorbs antialiasing). */
const CHANNEL_TOLERANCE = 24

const argv = process.argv.slice(2)
const flag = (name) => argv.includes(name)
const option = (name) => {
  const i = argv.indexOf(name)
  return i >= 0 ? argv[i + 1] : undefined
}

const sh = (cmd, args, cwd, quiet = true) =>
  execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: quiet ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', PUPPETEER_SKIP_DOWNLOAD: '1' },
    maxBuffer: 64 * 1024 * 1024,
  })

// ---------------------------------------------------------------------------
// Build a commit's static export in a temporary worktree
// ---------------------------------------------------------------------------

function buildAt(commit) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `release-${commit.slice(0, 7)}-`))
  sh('git', ['worktree', 'add', '--detach', dir, commit], fromRoot())
  try {
    console.log(`    installing…`)
    sh('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], dir)
    console.log(`    building…`)
    const out = path.join(dir, 'out')
    try {
      sh('npx', ['next', 'build'], dir)
    } catch (error) {
      // Older Next.js versions finish the export, then exit 1 because the
      // version has a published security advisory. These builds are only
      // screenshotted locally, never deployed, so a finished export is fine.
      const log = `${error.stdout || ''}${error.stderr || ''}`
      if (!/SecurityFatalError/.test(log) || !fs.existsSync(path.join(out, 'index.html'))) throw error
      console.log('    (old Next.js version flagged by a security advisory; using the finished export)')
    }
    if (!fs.existsSync(path.join(out, 'index.html'))) throw new Error('build produced no out/index.html')
    return { dir, out }
  } catch (error) {
    // Keep the build's own output for the warning, then clean up the worktree.
    const output = `${error.stdout || ''}${error.stderr || ''}`.trim().split('\n').slice(-12).join('\n')
    if (!flag('--keep')) removeWorktree(dir)
    throw new Error(output ? `${error.message.split('\n')[0]}\n${output}` : error.message)
  }
}

function removeWorktree(dir) {
  try {
    sh('git', ['worktree', 'remove', '--force', dir], fromRoot())
  } catch {
    fs.rmSync(dir, { recursive: true, force: true })
    sh('git', ['worktree', 'prune'], fromRoot())
  }
}

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain', '.xml': 'application/xml',
}

/** Minimal static server for a Next.js export (trailingSlash: dir/index.html). */
function serve(root) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const candidates = [urlPath, path.join(urlPath, 'index.html'), `${urlPath.replace(/\/$/, '')}.html`]
    for (const candidate of candidates) {
      const file = path.join(root, candidate)
      if (!file.startsWith(root)) break
      if (fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' })
        fs.createReadStream(file).pipe(res)
        return
      }
    }
    const notFound = path.join(root, '404.html')
    res.writeHead(404, { 'content-type': 'text/html' })
    if (fs.existsSync(notFound)) fs.createReadStream(notFound).pipe(res)
    else res.end('Not found')
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)))
}

// ---------------------------------------------------------------------------
// Shots
// ---------------------------------------------------------------------------

/** Bump to recapture every cached shot (e.g. after changing how pages are set up). */
const CAPTURE_VERSION = 2

const FREEZE_CSS = `
  *, *::before, *::after {
    animation-duration: 0s !important; animation-delay: 0s !important;
    transition: none !important; caret-color: transparent !important;
  }
  .typewriter-cursor { visibility: hidden !important; }
`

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
    return sh('git', ['ls-tree', '--name-only', commit, `${dir}/`], fromRoot())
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
  const file = fromRoot('content/releases/releases.yml')
  if (!fs.existsSync(file)) return []
  const matter = require('gray-matter')
  const data = matter.engines.yaml.parse(fs.readFileSync(file, 'utf8')) || {}
  return (data.shots || []).map((t) => ({
    pr: t.pr,
    id: String(t.id || t.label).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    label: t.label,
    path: t.path,
    theme: t.theme || 'dark',
  }))
}

/**
 * The shots a release is compared on (resolved later per commit): the core
 * pages, one sample per detail page type, Home in Xanga mode when the release
 * touches Xanga, and configured toggles whose PR is in the release.
 * kind: page (counts toward the visual score) | detail | mode.
 */
function shotsFor(release, samples, toggles) {
  const prs = new Set(release.initiatives.flatMap((i) => i.prs.map((p) => p.number)))
  const shots = PAGES.map((p) => ({ id: p.slug, label: p.label, kind: 'page', theme: 'dark', path: () => p.path }))
  for (const s of samples) shots.push({ id: s.id, label: s.label, kind: 'detail', theme: 'dark', path: s.pathAt })
  if (release.initiatives.some((i) => i.areas.includes('xanga')))
    shots.push({ id: 'home-xanga', label: 'Home (Xanga mode)', kind: 'mode', theme: 'xanga', path: () => '/' })
  for (const t of toggles)
    if (prs.has(t.pr)) shots.push({ id: t.id, label: t.label, kind: 'mode', theme: t.theme, path: () => t.path })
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
  const server = await serve(out)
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
        const page = await context.newPage()
        for (const shot of shots.filter((s) => s.theme === theme)) {
          await page.goto(origin + shot.path, { waitUntil: 'load' })
          await page
            .waitForFunction((t) => document.documentElement.getAttribute('data-theme') === t, theme, { timeout: 4000 })
            .catch(() => {})
          await page.addStyleTag({ content: FREEZE_CSS })
          await page.waitForTimeout(600)
          const height = Math.min(MAX_HEIGHT, await page.evaluate(() => document.documentElement.scrollHeight))
          await page.screenshot({
            path: path.join(dir, `${shot.id}-${viewport.id}.png`),
            fullPage: true,
            clip: { x: 0, y: 0, width: viewport.width, height: Math.max(height, viewport.height) },
          })
        }
        await context.close()
      }
    }
  } finally {
    server.close()
  }
  for (const shot of shots) meta.shots[shot.id] = { path: shot.path, theme: shot.theme, exists: existsIn(out, shot.path) }
  writeJson(metaFile(commit), meta)
}

// ---------------------------------------------------------------------------
// Diff and thumbnails
// ---------------------------------------------------------------------------

/** Share of pixels that differ; height a page gained or lost counts as changed. */
async function changedShare(fileA, fileB) {
  const [a, b] = await Promise.all(
    [fileA, fileB].map((f) => sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })),
  )
  const width = Math.min(a.info.width, b.info.width)
  const minH = Math.min(a.info.height, b.info.height)
  const maxH = Math.max(a.info.height, b.info.height)
  let changed = (maxH - minH) * width
  for (let y = 0; y < minH; y++) {
    for (let x = 0; x < width; x++) {
      const ia = (y * a.info.width + x) * 4
      const ib = (y * b.info.width + x) * 4
      if (
        Math.abs(a.data[ia] - b.data[ib]) > CHANNEL_TOLERANCE ||
        Math.abs(a.data[ia + 1] - b.data[ib + 1]) > CHANNEL_TOLERANCE ||
        Math.abs(a.data[ia + 2] - b.data[ib + 2]) > CHANNEL_TOLERANCE
      )
        changed++
    }
  }
  return Math.round((changed / (width * maxH)) * 1000) / 1000
}

async function thumbnail(commit, slug) {
  const dir = path.join(THUMB_DIR, commit.slice(0, 7))
  fs.mkdirSync(dir, { recursive: true })
  await sharp(path.join(CACHE_DIR, commit, `${slug}-desktop.png`))
    .extract({ left: 0, top: 0, width: 1280, height: 800 })
    .resize(640, 400)
    .webp({ quality: 70 })
    .toFile(path.join(dir, `${slug}.webp`))
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const BUILD_CACHE = path.join(__dirname, '.cache/builds')

/**
 * A commit's static export: from the build cache, or built now and cached.
 * A commit that failed to build is remembered too (`<commit>.failed`, holding
 * the error), so later runs skip it instead of rebuilding; `--rebuild` retries.
 */
function exportFor(commit) {
  const cached = path.join(BUILD_CACHE, commit)
  const failed = `${cached}.failed`
  if (!flag('--rebuild')) {
    if (fs.existsSync(path.join(cached, 'index.html'))) return cached
    if (fs.existsSync(failed))
      throw new Error(`build failed on an earlier run (--rebuild to retry):\n${fs.readFileSync(failed, 'utf8').trim()}`)
  }
  let built
  try {
    built = buildAt(commit)
  } catch (error) {
    fs.mkdirSync(BUILD_CACHE, { recursive: true })
    fs.writeFileSync(failed, `${String(error.message).trim()}\n`)
    throw error
  }
  fs.rmSync(failed, { force: true })
  try {
    fs.rmSync(cached, { recursive: true, force: true })
    fs.mkdirSync(BUILD_CACHE, { recursive: true })
    fs.cpSync(built.out, cached, { recursive: true })
  } finally {
    if (!flag('--keep')) removeWorktree(built.dir)
  }
  return cached
}

const mean = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0)
const round3 = (n) => Math.round(n * 1000) / 1000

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
    const { chromium } = require('playwright-core')
    const browser = await chromium.launch({ channel: 'chrome' })
    try {
      for (const r of releases) {
        if (onlyId && r.id !== onlyId) continue
        const meta = readMeta(r.commit)
        const missing = [...needs.get(r.commit).values()].filter(
          (s) =>
            flag('--all') ||
            meta.shots[s.id]?.path !== s.path ||
            meta.shots[s.id]?.theme !== s.theme ||
            !VIEWPORTS.every((v) => fs.existsSync(path.join(CACHE_DIR, r.commit, `${s.id}-${v.id}.png`))),
        )
        if (missing.length === 0) continue
        console.log(`\n${r.id}  ${r.title}  (${r.commit.slice(0, 7)}): ${missing.length} shot(s)`)
        try {
          const out = exportFor(r.commit)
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

  // Compare each release with the one before, shot by shot.
  const visual = { pages: PAGES.map(({ path: p, slug, label }) => ({ path: p, slug, label })), diffs: {} }
  const png = (commit, id, v) => path.join(CACHE_DIR, commit, `${id}-${v}.png`)
  const has = (commit, id) => VIEWPORTS.every((v) => fs.existsSync(png(commit, id, v.id)))
  for (let i = 1; i < releases.length; i++) {
    const [before, after] = [releases[i - 1], releases[i]]
    const [metaBefore, metaAfter] = [readMeta(before.commit), readMeta(after.commit)]
    // No usable "before" capture at all (e.g. that commit doesn't build): no comparison.
    if (!PAGES.every((p) => has(before.commit, p.slug) && has(after.commit, p.slug))) continue
    const pages = {}
    const shots = []
    for (const shot of shotsFor(after, samples, toggles)) {
      const a = metaAfter.shots[shot.id]
      if (!a?.exists || !has(after.commit, shot.id)) continue
      const b = metaBefore.shots[shot.id]
      const isNew = !b?.exists || !has(before.commit, shot.id)
      const widths = {}
      if (!isNew)
        for (const v of VIEWPORTS) widths[v.id] = await changedShare(png(before.commit, shot.id, v.id), png(after.commit, shot.id, v.id))
      if (shot.kind === 'page') pages[a.path] = widths
      const change = isNew ? 1 : round3(mean(Object.values(widths)))
      shots.push({
        id: shot.id,
        label: shot.label,
        kind: shot.kind,
        path: a.path,
        change,
        ...(isNew ? { new: true } : {}),
        // Shown on the card when the page is new or changed by MIN_PAGE_CHANGE or more.
        show: after.tier !== 'upkeep' && (isNew || change >= MIN_PAGE_CHANGE),
      })
    }
    visual.diffs[after.commit] = { before: before.commit, pages, shots }
  }

  // The first release (the launch) has nothing before it: every page it
  // captured is new, so its card shows the whole set (no visual score).
  const first = releases[0]
  const firstMeta = readMeta(first.commit)
  const launchShots = shotsFor(first, samples, toggles)
    .filter((shot) => firstMeta.shots[shot.id]?.exists && has(first.commit, shot.id))
    .map((shot) => ({ id: shot.id, label: shot.label, kind: shot.kind, path: firstMeta.shots[shot.id].path, change: 1, new: true, show: true }))
  if (launchShots.length) visual.diffs[first.commit] = { before: null, pages: {}, shots: launchShots }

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
  visual.minPageChange = MIN_PAGE_CHANGE
  visual.thumbnails = [...new Set([...thumbs].map((k) => k.slice(0, 7)))].sort()

  writeJson(VISUAL_FILE, visual)
  console.log(`\nWrote ${path.relative(fromRoot(), VISUAL_FILE)} (${Object.keys(visual.diffs).length} comparisons, ${thumbs.size} thumbnails)`)
  console.log('Now rerun `npm run releases` to fold visual change into the scores.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
