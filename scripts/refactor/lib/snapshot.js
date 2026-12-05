'use strict'

/**
 * A snapshot of one static export: the normalized markup of every route (plus
 * the feed and the stylesheets) and screenshots of every route at each width
 * and theme. `refactor:baseline` snapshots a commit, `refactor:check` the
 * working tree; lib/compare.js diffs two snapshots.
 *
 * Layout of a snapshot folder:
 *   snapshot.json            routes, version
 *   markup/<key>.html        normalized HTML (one tag per line)
 *   markup/feed.xml, markup/styles.css
 *   shots/<key>/<theme>-<width>.png
 */

const fs = require('fs')
const path = require('path')
const { readJson, writeJson } = require('../../_shared/fs-json')
const { launchBrowser, captureShots } = require('../../_shared/capture')

/** Bump when normalization or capture changes, so old snapshots are retaken. */
const SNAPSHOT_VERSION = 1
const THEMES = ['dark', 'light', 'xanga']
/** Next.js's internal copy of the 404 page; /404/ is captured instead. */
const SKIP_ROUTES = new Set(['/_not-found/'])

/** Every route of an export (folders with an index.html), sorted. */
function routesIn(out) {
  const routes = []
  const walk = (dir, route) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === '_next') continue
      walk(path.join(dir, entry.name), `${route}${entry.name}/`)
    }
    if (fs.existsSync(path.join(dir, 'index.html')) && !SKIP_ROUTES.has(route)) routes.push(route)
  }
  walk(out, '/')
  return routes.sort()
}

/** A file-safe name for a route: `/` → home, `/blog/x/` → blog__x. */
const routeKey = (route) => (route === '/' ? 'home' : route.slice(1, -1).replace(/\//g, '__'))

/** The build id: the folder next to chunks/ and media/ under _next/static. */
function buildIdOf(out) {
  const dir = path.join(out, '_next/static')
  return fs.readdirSync(dir).find((name) => !['chunks', 'media'].includes(name)) || null
}

/** Scripts of the framework: its bundles, the React payload and the bundler's chunk list. */
const FRAMEWORK_SCRIPT = /src="\/_next\/|__next_f|TURBOPACK/
const SCRIPT_TAG = /<script\b([^>]*)>([\s\S]*?)<\/script[^>]*>/gi

/** Drop the framework's script tags; repeated until stable, in case a removal joins the pieces of another. */
function dropFrameworkScripts(html) {
  let before
  let s = html
  do {
    before = s
    s = s.replace(SCRIPT_TAG, (tag, attrs, body) => (FRAMEWORK_SCRIPT.test(attrs + body) ? '' : tag))
  } while (s !== before)
  return s
}

/**
 * Markup with build noise removed: hashed asset names, the build id, script
 * tags and preloads (chunking isn't markup), and the framework's inline
 * scripts (the React payload's module ids move whenever code moves; the HTML
 * already holds what it renders). One tag per line so diffs read well.
 */
function normalize(text, buildId) {
  let s = dropFrameworkScripts(text)
    .replace(/<link rel="preload" as="script"[^>]*\/>/g, '')
    .replace(/\/_next\/static\/(chunks|media)\/[^"'\s\\)]+?\.(css|js|woff2?|ttf|png|jpg|svg)/g, '/_next/static/$1/[hash].$2')
  if (buildId) s = s.split(buildId).join('[build]')
  return s.replace(/>\s*</g, '>\n<').replace(/}/g, '}\n')
}

/** The export's stylesheets, in the order the home page links them, then any others. */
function stylesheets(out) {
  const home = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
  const linked = [...home.matchAll(/href="\/(_next\/static\/chunks\/[^"]+\.css)"/g)].map((m) => m[1])
  const chunks = path.join(out, '_next/static/chunks')
  const all = fs.readdirSync(chunks).filter((f) => f.endsWith('.css')).map((f) => `_next/static/chunks/${f}`).sort()
  return [...new Set([...linked, ...all])].map((f) => fs.readFileSync(path.join(out, f), 'utf8')).join('\n')
}

function writeMarkup(out, dir, routes) {
  const buildId = buildIdOf(out)
  const markup = path.join(dir, 'markup')
  fs.rmSync(markup, { recursive: true, force: true })
  fs.mkdirSync(markup, { recursive: true })
  const write = (name, text) => fs.writeFileSync(path.join(markup, name), normalize(text, buildId))
  for (const route of routes) write(`${routeKey(route)}.html`, fs.readFileSync(path.join(out, route, 'index.html'), 'utf8'))
  const feed = path.join(out, 'feed.xml')
  if (fs.existsSync(feed)) write('feed.xml', fs.readFileSync(feed, 'utf8'))
  write('styles.css', stylesheets(out))
}

/** A snapshot's screenshot of one route in one theme at one width. */
const shotFile = (dir, route, theme, width) => path.join(dir, 'shots', routeKey(route), `${theme}-${width}.png`)

async function writeShots(out, dir, routes) {
  const shotsDir = path.join(dir, 'shots')
  fs.rmSync(shotsDir, { recursive: true, force: true })
  const shots = routes.flatMap((route) => THEMES.map((theme) => ({ route, path: route, theme })))
  for (const route of routes) fs.mkdirSync(path.join(shotsDir, routeKey(route)), { recursive: true })
  const total = shots.length * 2
  let done = 0
  const browser = await launchBrowser()
  try {
    await captureShots(browser, out, shots, {
      fileFor: (shot, viewport) => shotFile(dir, shot.route, shot.theme, viewport.width),
      onShot: () => {
        done++
        if (done % 50 === 0 || done === total) console.log(`    ${done}/${total} screenshots`)
      },
    })
  } finally {
    await browser.close()
  }
}

/** The snapshot in `dir`, or null when there is none (or it's from an older version). */
function readSnapshot(dir) {
  const meta = readJson(path.join(dir, 'snapshot.json'), null)
  return meta?.version === SNAPSHOT_VERSION ? meta : null
}

/** Snapshot the export in `out` into `dir` (replacing what's there). */
async function takeSnapshot(out, dir, info = {}) {
  const routes = routesIn(out)
  console.log(`    snapshotting ${routes.length} routes…`)
  fs.mkdirSync(dir, { recursive: true })
  writeMarkup(out, dir, routes)
  await writeShots(out, dir, routes)
  const meta = { version: SNAPSHOT_VERSION, ...info, routes }
  writeJson(path.join(dir, 'snapshot.json'), meta)
  return meta
}

module.exports = { THEMES, routeKey, shotFile, readSnapshot, takeSnapshot }
