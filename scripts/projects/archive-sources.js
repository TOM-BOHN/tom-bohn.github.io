#!/usr/bin/env node
/**
 * Private, full-text archive of the external sources a project page cites.
 *
 *   npm run projects:sources                 # every project page
 *   npm run projects:sources -- technical-health-score
 *   npm run projects:sources -- --no-wayback # skip Internet Archive checks
 *   npm run projects:sources -- --link-archives
 *       also writes each snapshot URL into the link's `archived:` field
 *       (only where the field is empty)
 *
 * For each `links:` entry in content/projects/<slug>.md this renders the page
 * in a real browser (your installed Chrome, via playwright-core) and writes:
 *
 *   archive/sources/<project>/<source>/<YYYY-MM-DD>/
 *     text.md         readable text of the main content (shadow DOM included)
 *     page.html       rendered DOM
 *     page.pdf        print of the page
 *     screenshot.png  full-page screenshot
 *     images/         every content image at full size
 *     meta.json       url, title, capture date, sha256s, image sources
 *   archive/sources/<project>/<source>/index.json   capture history
 *
 * archive/ is git-ignored on purpose: these are full copies of third-party
 * pages kept for your own records, not for publishing. Back the folder up
 * (or push it to a private repo) if you want it off this machine.
 *
 * The script also checks the Internet Archive for a public snapshot of each
 * URL, requests one when none exists, and prints the snapshot URL so it can go
 * in the link's `archived:` field.
 *
 * A capture is skipped when the text hasn't changed since the last one, so
 * reruns only add history when a source actually changes.
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const matter = require('gray-matter')

const ROOT = path.join(__dirname, '..', '..')
const PROJECTS_DIR = path.join(ROOT, 'content', 'projects')
const ARCHIVE_DIR = path.join(ROOT, 'archive', 'sources')
const CHROME_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const args = process.argv.slice(2)
const skipWayback = args.includes('--no-wayback')
const linkArchives = args.includes('--link-archives')
const only = args.filter((a) => !a.startsWith('--'))

// Request a fresh Internet Archive snapshot when the newest is older than this.
const MAX_SNAPSHOT_AGE_DAYS = 180

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex')
const today = () => new Date().toISOString().slice(0, 10)

function sourceSlug(url) {
  const u = new URL(url)
  const tail =
    u.searchParams.get('id') ||
    u.searchParams.get('v') ||
    u.pathname.split('/').filter(Boolean).pop() ||
    'index'
  const host = u.hostname.replace(/^www\./, '').split('.')[0]
  return `${host}-${tail}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 80)
}

function projectSources(slug) {
  const file = path.join(PROJECTS_DIR, `${slug}.md`)
  const { data } = matter(fs.readFileSync(file, 'utf8'))
  return (Array.isArray(data.links) ? data.links : [])
    .filter((l) => l && typeof l.url === 'string' && /^https?:\/\//.test(l.url))
    .map((l) => ({ label: String(l.label || l.url), url: l.url }))
}

// Runs in the page: walk light + shadow DOM and emit Markdown-ish text.
function extractInPage() {
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'TEMPLATE', 'IFRAME', 'NAV', 'FOOTER'])
  const BLOCK = /^(P|DIV|SECTION|ARTICLE|MAIN|LI|H[1-6]|BLOCKQUOTE|PRE|TR|FIGCAPTION|DT|DD|TABLE|UL|OL)$/

  function deepAll(root, selector, out = []) {
    root.querySelectorAll(selector).forEach((el) => out.push(el))
    root.querySelectorAll('*').forEach((el) => el.shadowRoot && deepAll(el.shadowRoot, selector, out))
    return out
  }

  function pickRoot() {
    for (const sel of ['article', 'main', '[role="main"]']) {
      const hits = deepAll(document, sel).filter((el) => (el.innerText || '').trim().length > 400)
      if (hits.length) return hits.sort((a, b) => b.innerText.length - a.innerText.length)[0]
    }
    return document.body
  }

  const lines = []
  let buf = ''
  const flush = (prefix = '') => {
    const t = buf.replace(/\s+/g, ' ').trim()
    if (t) lines.push(prefix + t)
    buf = ''
  }

  function walk(node, listDepth) {
    if (node.nodeType === Node.TEXT_NODE) {
      buf += node.textContent
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return
    const el = node
    const tag = el.tagName || ''
    if (SKIP.has(tag)) return
    if (el.nodeType === Node.ELEMENT_NODE) {
      const style = getComputedStyle(el)
      if (style.display === 'none' || style.visibility === 'hidden') return
    }
    if (tag === 'IMG') {
      flush()
      const alt = el.getAttribute('alt') || ''
      lines.push(`![${alt}](${el.currentSrc || el.src})`)
      return
    }
    if (tag === 'BR') {
      buf += '\n'
      return
    }
    const isBlock = BLOCK.test(tag)
    if (isBlock) flush()
    const children = el.shadowRoot ? [...el.shadowRoot.childNodes] : [...el.childNodes]
    // Slotted light-DOM content renders inside the shadow root's <slot>s.
    if (tag === 'SLOT') {
      for (const n of el.assignedNodes({ flatten: true })) walk(n, listDepth)
    } else {
      for (const child of children) walk(child, tag === 'UL' || tag === 'OL' ? listDepth + 1 : listDepth)
    }
    if (isBlock) {
      const h = /^H([1-6])$/.exec(tag)
      if (h) flush('#'.repeat(Number(h[1])) + ' ')
      else if (tag === 'LI') flush('  '.repeat(Math.max(0, listDepth - 1)) + '- ')
      else if (tag === 'BLOCKQUOTE') flush('> ')
      else flush()
    }
  }

  const root = pickRoot()
  walk(root, 0)
  flush()

  const images = deepAll(root, 'img')
    .map((img) => ({ src: img.currentSrc || img.src, alt: img.getAttribute('alt') || '', w: img.naturalWidth, h: img.naturalHeight }))
    .filter((i) => /^https?:/.test(i.src) && i.w >= 120 && i.h >= 80)

  const meta = (name) =>
    document.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.getAttribute('content') || ''

  // Collapse repeated blank lines and duplicate consecutive lines (common in SPAs).
  const text = lines.filter((l, i) => l !== lines[i - 1]).join('\n\n')
  return {
    title: document.title,
    description: meta('og:description') || meta('description'),
    published: meta('article:published_time') || meta('datePublished') || '',
    text,
    images,
  }
}

async function expandYouTube(page) {
  // Best effort: expand the description, then open the transcript panel so
  // its text is captured. YouTube changes this markup often; failures here
  // only mean the transcript section says it wasn't available.
  const tryClick = async (locator) => {
    try {
      await locator.first().click({ timeout: 5000 })
      return true
    } catch {
      return false
    }
  }
  await page.evaluate(() => window.scrollTo(0, 400))
  await tryClick(page.locator('#description-inline-expander #expand, tp-yt-paper-button#expand'))
  await page.waitForTimeout(800)
  const opened =
    (await tryClick(page.getByRole('button', { name: /show transcript/i }))) ||
    (await tryClick(page.locator('ytd-video-description-transcript-section-renderer button')))
  if (opened) {
    try {
      await page.waitForSelector('ytd-transcript-segment-renderer', { timeout: 15000 })
    } catch {}
  }
}

async function youtubeText(page) {
  return page.evaluate(() => {
    const q = (s) => document.querySelector(s)?.innerText?.trim() || ''
    const segments = [...document.querySelectorAll('ytd-transcript-segment-renderer')].map((s) => {
      const t = s.querySelector('.segment-timestamp')?.innerText?.trim() || ''
      const x = s.querySelector('.segment-text')?.innerText?.trim() || ''
      return `[${t}] ${x}`
    })
    return [
      `# ${q('h1.ytd-watch-metadata') || document.title}`,
      `Channel: ${q('ytd-channel-name a') || q('#owner #channel-name')}`,
      `Info: ${(q('#info-container') || q('#info')).replace(/[\d,.]+[KMB]?\s+views?/i, '').trim()}`,
      '## Description',
      q('#description-inline-expander') || q('#description'),
      '## Transcript',
      segments.length
        ? segments.join('\n')
        : '(transcript not captured: open the video, choose "Show transcript", and paste it here)',
    ].join('\n\n')
  })
}

async function waybackSnapshot(url) {
  if (skipWayback) return null
  try {
    const api = `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`
    const res = await fetch(api)
    const json = await res.json()
    const hit = json?.archived_snapshots?.closest
    const ageDays = hit?.timestamp
      ? (Date.now() - Date.UTC(+hit.timestamp.slice(0, 4), +hit.timestamp.slice(4, 6) - 1, +hit.timestamp.slice(6, 8))) / 864e5
      : Infinity
    if (hit?.available && String(hit.status) === '200' && ageDays <= MAX_SNAPSHOT_AGE_DAYS) {
      return { url: hit.url.replace(/^http:/, 'https:'), timestamp: hit.timestamp, requested: false }
    }
    // None yet, or only a stale one: ask Save Page Now for a fresh snapshot.
    const save = await fetch(`https://web.archive.org/save/${url}`, { redirect: 'manual' })
    const loc = save.headers.get('content-location') || save.headers.get('location') || ''
    let snap = loc ? new URL(loc, 'https://web.archive.org').toString() : null
    // Fall back to the old snapshot if the save didn't hand back a new one.
    if (!snap || !/\/web\/\d{8,14}\//.test(snap)) snap = hit?.available ? hit.url.replace(/^http:/, 'https:') : null
    return { url: snap, timestamp: null, requested: true, status: save.status }
  } catch (err) {
    return { url: null, error: String(err.message || err) }
  }
}

async function capture(browser, project, source) {
  const slug = sourceSlug(source.url)
  const baseDir = path.join(ARCHIVE_DIR, project, slug)
  const indexFile = path.join(baseDir, 'index.json')
  const index = fs.existsSync(indexFile)
    ? JSON.parse(fs.readFileSync(indexFile, 'utf8'))
    : { url: source.url, label: source.label, captures: [] }

  const context = await browser.newContext({ userAgent: CHROME_UA, viewport: { width: 1280, height: 900 }, locale: 'en-US' })
  const page = await context.newPage()
  const isYouTube = /(^|\.)youtube\.com$/.test(new URL(source.url).hostname)
  console.log(`→ ${project}/${slug}`)
  await page.goto(source.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  try {
    await page.waitForLoadState('networkidle', { timeout: 20000 })
  } catch {}
  await page.waitForTimeout(2500)
  // Dismiss common cookie banners (decline non-essential where offered).
  for (const sel of ['#onetrust-reject-all-handler', 'button:has-text("Reject All")', 'button:has-text("Reject all")']) {
    try {
      await page.click(sel, { timeout: 1000 })
      break
    } catch {}
  }
  // Scroll to trigger lazy images.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 120))
    }
    window.scrollTo(0, 0)
  })
  if (isYouTube) await expandYouTube(page)
  await page.waitForTimeout(1000)

  const data = await page.evaluate(extractInPage)
  if (isYouTube) {
    data.text = await youtubeText(page)
    // Keep only the video's own thumbnail, not recommendation thumbnails.
    const id = new URL(source.url).searchParams.get('v')
    data.images = id
      ? [{ src: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, alt: 'Video thumbnail', w: 1280, h: 720 }]
      : []
  }

  const textHash = sha256(data.text)
  const last = index.captures[index.captures.length - 1]
  if (last && last.textSha256 === textHash) {
    console.log(`  unchanged since ${last.capturedAt}; skipped`)
    // Still keep the public snapshot fresh (and record a newer one if made).
    const wayback = await waybackSnapshot(source.url)
    const stamp = (u) => (/\/web\/(\d{8,14})\//.exec(u || '') || [])[1] || ''
    if (wayback?.url && stamp(wayback.url) > stamp(last.wayback && last.wayback.url)) {
      last.wayback = wayback
      fs.writeFileSync(indexFile, JSON.stringify(index, null, 2) + '\n')
      console.log(`  wayback refreshed: ${wayback.url}`)
    }
    await context.close()
    return { slug, ...index, unchanged: true, lastCapture: last }
  }

  const date = today()
  const dir = path.join(baseDir, date)
  fs.mkdirSync(path.join(dir, 'images'), { recursive: true })

  const header = [
    `<!-- Private archive copy. Not for publication. -->`,
    `Source: ${source.url}`,
    `Final URL: ${page.url()}`,
    `Title: ${data.title}`,
    data.published ? `Published: ${data.published}` : '',
    `Captured: ${new Date().toISOString()}`,
    '',
    '---',
    '',
  ]
    .filter((l) => l !== '')
    .join('\n')
  fs.writeFileSync(path.join(dir, 'text.md'), `${header}\n\n${data.text}\n`)
  fs.writeFileSync(path.join(dir, 'page.html'), await page.content())
  await page.screenshot({ path: path.join(dir, 'screenshot.png'), fullPage: true })
  try {
    await page.emulateMedia({ media: 'screen' })
    await page.pdf({ path: path.join(dir, 'page.pdf'), printBackground: true, format: 'Letter' })
  } catch (err) {
    console.warn(`  pdf failed: ${err.message}`)
  }

  const images = []
  const seen = new Set()
  for (const img of data.images) {
    if (seen.has(img.src)) continue
    seen.add(img.src)
    try {
      const res = await context.request.get(img.src, { timeout: 30000 })
      if (!res.ok()) throw new Error(`HTTP ${res.status()}`)
      const buf = await res.body()
      const type = (res.headers()['content-type'] || '').split(';')[0]
      const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' }[type] || 'bin'
      const name = `${sha256(buf).slice(0, 12)}.${ext}`
      fs.writeFileSync(path.join(dir, 'images', name), buf)
      images.push({ file: `images/${name}`, src: img.src, alt: img.alt, width: img.w, height: img.h, bytes: buf.length })
    } catch (err) {
      images.push({ src: img.src, alt: img.alt, error: err.message })
    }
  }

  const wayback = await waybackSnapshot(source.url)
  const meta = {
    url: source.url,
    finalUrl: page.url(),
    label: source.label,
    title: data.title,
    description: data.description,
    published: data.published,
    capturedAt: date,
    textSha256: textHash,
    textChars: data.text.length,
    images,
    wayback,
  }
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2) + '\n')
  index.captures.push({ capturedAt: date, dir: date, textSha256: textHash, textChars: data.text.length, images: images.length, wayback })
  fs.writeFileSync(indexFile, JSON.stringify(index, null, 2) + '\n')
  console.log(`  saved ${data.text.length} chars, ${images.filter((i) => i.file).length} images` + (wayback?.url ? `; wayback ${wayback.url}` : ''))
  await context.close()
  return { slug, ...meta }
}

async function main() {
  let chromium
  try {
    ;({ chromium } = require('playwright-core'))
  } catch {
    console.error('playwright-core is not installed. Run: npm i -D playwright-core')
    process.exit(1)
  }
  const projects = (only.length ? only : fs.readdirSync(PROJECTS_DIR).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => f.slice(0, -3)))
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const summary = []
  try {
    for (const project of projects) {
      for (const source of projectSources(project)) {
        try {
          summary.push({ project, ...(await capture(browser, project, source)) })
        } catch (err) {
          console.error(`  failed: ${err.message}`)
          summary.push({ project, url: source.url, error: err.message })
        }
      }
    }
  } finally {
    await browser.close()
  }
  fs.mkdirSync(ARCHIVE_DIR, { recursive: true })
  fs.writeFileSync(path.join(ARCHIVE_DIR, 'last-run.json'), JSON.stringify(summary, null, 2) + '\n')
  if (linkArchives) for (const project of projects) writeArchivedLinks(project)
}

/** Latest confirmed web.archive.org snapshot recorded for a source, if any. */
function latestSnapshot(project, url) {
  const indexFile = path.join(ARCHIVE_DIR, project, sourceSlug(url), 'index.json')
  if (!fs.existsSync(indexFile)) return null
  const { captures = [] } = JSON.parse(fs.readFileSync(indexFile, 'utf8'))
  for (const c of [...captures].reverse()) {
    const snap = c.wayback && c.wayback.url
    if (snap && /^https:\/\/web\.archive\.org\/web\/\d{8,14}\//.test(snap)) return snap
  }
  return null
}

function writeArchivedLinks(project) {
  const file = path.join(PROJECTS_DIR, `${project}.md`)
  const parsed = matter(fs.readFileSync(file, 'utf8'))
  let changed = 0
  for (const link of Array.isArray(parsed.data.links) ? parsed.data.links : []) {
    if (!link || !link.url) continue
    const snap = latestSnapshot(project, link.url)
    const stamp = (u) => (/\/web\/(\d{8,14})\//.exec(u || '') || [])[1] || ''
    // Fill an empty field, or replace an older web.archive.org snapshot with a newer one.
    const upgrade = link.archived && /web\.archive\.org/.test(link.archived) && stamp(snap) > stamp(link.archived)
    if (snap && (!link.archived || upgrade)) {
      link.archived = snap
      changed++
    }
  }
  if (changed) {
    fs.writeFileSync(file, matter.stringify(parsed.content, parsed.data, { lineWidth: -1 }))
    console.log(`${project}: updated ${changed} archived link(s)`)
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}

module.exports = { sourceSlug }
