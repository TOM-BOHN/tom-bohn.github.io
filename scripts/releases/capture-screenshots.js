#!/usr/bin/env node
'use strict'

/**
 * Screenshot the site as it stood at the end of each release and measure how
 * much each release changed what visitors see (spec §4.4, phase 4).
 *
 * For each release in data/releases.json (oldest first) it checks out the
 * release's last merge commit into a temporary git worktree, installs and
 * builds it, serves the static export locally, and captures a fixed set of
 * pages at desktop and phone widths with Playwright (the installed Chrome).
 * Each release is compared with the one before it: the share of pixels that
 * changed, per page and width. Results go to content/releases/visual.json
 * (committed; `npm run releases` folds them into the impact scores) and
 * desktop thumbnails go to public/images/releases/<commit>/ for the releases
 * that show before/after images (every release card, and the release before
 * each).
 *
 * Usage:
 *   npm run releases:shots                   # releases not captured yet
 *   npm run releases:shots -- --release 2026-12-b
 *   npm run releases:shots -- --all          # recapture everything
 *   npm run releases:shots -- --keep         # keep the temp worktrees
 *   npm run releases:shots -- --diff-only    # no builds: redo diffs + thumbnails from the cache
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
// Capture
// ---------------------------------------------------------------------------

const FREEZE_CSS = `
  *, *::before, *::after {
    animation-duration: 0s !important; animation-delay: 0s !important;
    transition: none !important; caret-color: transparent !important;
  }
  .typewriter-cursor { visibility: hidden !important; }
`

async function capture(browser, origin, commitDir) {
  fs.mkdirSync(commitDir, { recursive: true })
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
    // Only the local export: no fonts, embeds, analytics or live widgets.
    await context.route('**/*', (route) =>
      route.request().url().startsWith(origin) ? route.continue() : route.abort(),
    )
    const page = await context.newPage()
    for (const p of PAGES) {
      await page.goto(origin + p.path, { waitUntil: 'load' })
      await page.addStyleTag({ content: FREEZE_CSS })
      await page.waitForTimeout(600)
      const height = Math.min(MAX_HEIGHT, await page.evaluate(() => document.documentElement.scrollHeight))
      await page.screenshot({
        path: path.join(commitDir, `${p.slug}-${viewport.id}.png`),
        fullPage: true,
        clip: { x: 0, y: 0, width: viewport.width, height: Math.max(height, viewport.height) },
      })
    }
    await context.close()
  }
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

async function main() {
  const data = readJson(RELEASES_FILE)
  if (!data?.releases?.length) throw new Error('Run `npm run releases` first: data/releases.json is empty')
  const releases = [...data.releases].reverse() // oldest first
  if (releases.some((r) => !r.commit)) throw new Error('data/releases.json has no commits; rerun `npm run releases`')

  const visual = readJson(VISUAL_FILE, { pages: [], captured: [], diffs: {} })
  visual.pages = PAGES.map(({ path: p, slug, label }) => ({ path: p, slug, label }))
  const captured = new Set(visual.captured)
  const onlyId = option('--release')
  const hasCache = (commit) => fs.existsSync(path.join(CACHE_DIR, commit, `${PAGES[0].slug}-desktop.png`))

  // Commits to capture: the requested ones, plus their predecessor if missing.
  const want = new Set()
  releases.forEach((r, i) => {
    if (flag('--diff-only')) return
    const selected = flag('--all') || (onlyId ? r.id === onlyId : !captured.has(r.commit) || !hasCache(r.commit))
    if (!selected) return
    want.add(r.commit)
    if (i > 0 && !hasCache(releases[i - 1].commit)) want.add(releases[i - 1].commit)
  })
  if (onlyId && !releases.some((r) => r.id === onlyId)) throw new Error(`No release ${onlyId}`)

  const { chromium } = require('playwright-core')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const r of releases.filter((r) => want.has(r.commit))) {
      console.log(`\n${r.id}  ${r.title}  (${r.commit.slice(0, 7)})`)
      let built
      try {
        built = buildAt(r.commit)
        const server = await serve(built.out)
        const origin = `http://127.0.0.1:${server.address().port}`
        console.log('    capturing…')
        await capture(browser, origin, path.join(CACHE_DIR, r.commit))
        server.close()
        captured.add(r.commit)
      } catch (error) {
        console.warn(`  ! ${r.id} skipped: ${String(error.message).replace(/\n/g, '\n      ')}`)
      } finally {
        if (built && !flag('--keep')) removeWorktree(built.dir)
      }
    }
  } finally {
    await browser.close()
  }

  // Diffs between consecutive releases that both have captures.
  for (let i = 1; i < releases.length; i++) {
    const [before, after] = [releases[i - 1], releases[i]]
    if (!hasCache(before.commit) || !hasCache(after.commit)) continue
    const pages = {}
    for (const p of PAGES) {
      pages[p.path] = {}
      for (const v of VIEWPORTS) {
        pages[p.path][v.id] = await changedShare(
          path.join(CACHE_DIR, before.commit, `${p.slug}-${v.id}.png`),
          path.join(CACHE_DIR, after.commit, `${p.slug}-${v.id}.png`),
        )
      }
    }
    visual.diffs[after.commit] = { before: before.commit, pages }
  }

  // Thumbnails only where the page shows them: every release card (not the
  // upkeep bands) and the release before each, for pages that changed by at
  // least MIN_PAGE_CHANGE.
  // The folder is rebuilt from the cache each run, so stale images go away.
  const need = new Map()
  releases.forEach((r, i) => {
    const diff = visual.diffs[r.commit]
    if (i === 0 || r.tier === 'upkeep') return
    if (!diff || diff.before !== releases[i - 1].commit) return
    for (const p of PAGES) {
      const widths = Object.values(diff.pages[p.path] || {})
      const change = widths.reduce((a, b) => a + b, 0) / Math.max(widths.length, 1)
      if (change < MIN_PAGE_CHANGE) continue
      for (const commit of [r.commit, diff.before]) {
        if (!need.has(commit)) need.set(commit, new Set())
        need.get(commit).add(p.slug)
      }
    }
  })
  fs.rmSync(THUMB_DIR, { recursive: true, force: true })
  for (const [commit, slugs] of need) for (const slug of slugs) await thumbnail(commit, slug)
  visual.minPageChange = MIN_PAGE_CHANGE
  visual.thumbnails = [...need.keys()].map((c) => c.slice(0, 7)).sort()

  visual.captured = [...captured].filter(hasCache).sort()
  writeJson(VISUAL_FILE, visual)
  console.log(`\nWrote ${path.relative(fromRoot(), VISUAL_FILE)} (${Object.keys(visual.diffs).length} comparisons)`)
  console.log('Now rerun `npm run releases` to fold visual change into the scores.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
