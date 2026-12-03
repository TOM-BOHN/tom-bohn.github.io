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
 *   npm run projects:sources -- --force      # re-capture even if the text is unchanged
 *
 * For each `links:` entry in content/projects/<slug>.md this renders the page
 * in a real browser (your installed Chrome, via playwright-core) and writes:
 *
 *   archive/sources/<project>/<source>/<YYYY-MM-DD>/
 *     text.md         readable text of the main content (shadow DOM included)
 *     page.html       rendered DOM
 *     page.pdf        desktop-width print of the whole page (one tall page)
 *     screenshot.jpg  full-page screenshot (2x when the page is short enough)
 *     images/         every content image, original file where the CDN allows
 *     meta.json       url, title, capture date, sha256s, image sources
 *   archive/sources/<project>/<source>/index.json   capture history
 *
 * Before the screenshot and PDF, inner scroll boxes are expanded (Salesforce
 * Help scrolls its article inside a fixed-height box) and fixed/sticky
 * overlays (headers, newsletter bars, chat bubbles) are hidden.
 *
 * Captures always go to the main checkout's archive/, also when run from a
 * git worktree.
 *
 * archive/ is git-ignored on purpose: these are full copies of third-party
 * pages kept for your own records, not for publishing. It is a clone of the
 * private repo TOM-BOHN/tom-bohn-site-archive; commit and push there.
 *
 * The script also checks the Internet Archive for a public snapshot of each
 * URL, requests one when none exists, and prints the snapshot URL so it can go
 * in the link's `archived:` field.
 *
 * A capture is skipped when the text hasn't changed since the last one, so
 * reruns only add history when a source actually changes.
 *
 * Links to the owner's own GitHub repositories (OWNED_URL) are listed but not
 * captured or snapshotted: the owner controls them, and `npm run projects:ds`
 * already copies the repo files (README, notebooks, reports, figures) into
 * archive/repos/. Only pages someone else controls need a backup.
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const matter = require('gray-matter')

const ROOT = path.join(__dirname, '..', '..')

/** The main checkout, so captures made from a git worktree land in one place. */
function mainCheckoutRoot() {
  try {
    const common = require('child_process')
      .execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: ROOT, encoding: 'utf8' })
      .trim()
    if (path.basename(common) === '.git') return path.dirname(common)
  } catch {}
  return ROOT
}
const PROJECTS_DIR = path.join(ROOT, 'content', 'projects')
const ARCHIVE_DIR = path.join(mainCheckoutRoot(), 'archive', 'sources')
const CHROME_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const args = process.argv.slice(2)
const skipWayback = args.includes('--no-wayback')
const linkArchives = args.includes('--link-archives')
const force = args.includes('--force')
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

/** The owner's own repositories: logged, never captured or given `archived:`. */
const OWNED_URL = /^https?:\/\/(www\.)?github\.com\/TOM-BOHN\//i
const isOwned = (url) => OWNED_URL.test(url)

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

/** Theme/chrome assets that aren't part of the content. */
const CHROME_IMAGE = /\/wp-content\/themes\/|\/dist\/images\//

/**
 * The CDN's original file for a resized/recompressed display URL, or null when
 * the URL is already the original (or the CDN isn't known).
 */
function originalImageUrl(src) {
  let u
  try {
    u = new URL(src)
  } catch {
    return null
  }
  if (u.hostname === 'res.cloudinary.com') {
    // /<cloud>/[image/upload/]<transformations...>/<path> → /<cloud>/image/upload/<path>
    const [, cloud, ...rest] = u.pathname.split('/')
    if (rest[0] === 'image' && rest[1] === 'upload') rest.splice(0, 2)
    const isTransform = (seg) => /^v\d+$/.test(seg) || /^[a-z]{1,3}_[^/]+$/.test(seg)
    let n = 0
    while (n < rest.length - 1 && isTransform(rest[n])) n++
    if (!n) return null
    return `https://res.cloudinary.com/${cloud}/image/upload/${rest.slice(n).join('/')}`
  }
  if (/\/wp-content\/uploads\//.test(u.pathname) && u.search) {
    // WordPress/Jetpack resize parameters.
    for (const k of ['w', 'h', 'resize', 'fit', 'crop', 'quality', 'ssl']) u.searchParams.delete(k)
    const out = u.toString()
    return out === src ? null : out
  }
  return null
}

/**
 * Runs in the page before the screenshot/PDF: expand inner scroll boxes so
 * their whole content is laid out in the document, and hide overlays.
 * Returns the resulting document size in CSS pixels.
 */
function prepareForCapture() {
  function deepAll(root, out = []) {
    root.querySelectorAll('*').forEach((el) => {
      out.push(el)
      if (el.shadowRoot) deepAll(el.shadowRoot, out)
    })
    return out
  }
  const parentOf = (el) => el.parentElement || (el.getRootNode() && el.getRootNode().host) || null
  const unclamp = (el) => {
    // Marked so a second pass can re-apply this after the site's own resize
    // handlers reset the height (Salesforce Help does).
    el.setAttribute('data-archive-expanded', '')
    el.style.setProperty('height', 'auto', 'important')
    el.style.setProperty('max-height', 'none', 'important')
    el.style.setProperty('overflow', 'visible', 'important')
  }
  const all = deepAll(document)
  const viewH = window.innerHeight

  // 1. Inner scroll boxes holding a lot of hidden content (e.g. Salesforce Help).
  const scrollers = all.filter((el) => {
    const s = getComputedStyle(el)
    return /(auto|scroll)/.test(s.overflowY) && el.clientHeight > 150 && el.scrollHeight > el.clientHeight + 200
  })
  for (const el of scrollers) {
    for (let n = el; n && n !== document.documentElement; n = parentOf(n)) unclamp(n)
  }
  all.filter((el) => el.hasAttribute('data-archive-expanded')).forEach(unclamp)
  const expanded = scrollers.length || all.some((el) => el.hasAttribute('data-archive-expanded'))
  for (const el of [document.documentElement, document.body]) {
    el.style.setProperty('height', 'auto', 'important')
    el.style.setProperty('overflow', 'visible', 'important')
  }

  // 2. Overlays: fixed elements (chat bubbles, cookie/newsletter bars, fixed
  // headers) are hidden; sticky ones are pinned back into the flow.
  for (const el of all) {
    const pos = getComputedStyle(el).position
    if (pos === 'fixed') el.style.setProperty('display', 'none', 'important')
    else if (pos === 'sticky') el.style.setProperty('position', 'static', 'important')
    // Footers pinned to the old page bottom (Salesforce Help) would now sit
    // over the expanded content; put them back at the end of the flow.
    else if (pos === 'absolute' && expanded && /footer/i.test(`${el.tagName} ${el.className}`)) {
      el.style.setProperty('position', 'static', 'important')
    }
  }
  for (const sel of ['#onetrust-banner-sdk', '#onetrust-consent-sdk', '.intercom-lightweight-app', '#intercom-container']) {
    document.querySelectorAll(sel).forEach((el) => el.style.setProperty('display', 'none', 'important'))
  }
  // One tall PDF page: ignore the site's forced print page breaks.
  // Shadow roots don't see document styles, so each one gets a copy.
  const noBreaks =
    '*{break-before:auto!important;break-after:auto!important;page-break-before:auto!important;page-break-after:auto!important}'
  for (const root of [document.head, ...all.filter((el) => el.shadowRoot).map((el) => el.shadowRoot)]) {
    if (root.querySelector(':scope > style[data-archive-no-breaks]')) continue
    const style = document.createElement('style')
    style.setAttribute('data-archive-no-breaks', '')
    style.textContent = noBreaks
    root.appendChild(style)
  }
  window.scrollTo(0, 0)
  return {
    height: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, viewH),
    width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, window.innerWidth),
  }
}

// PDFs over this size get their images downsampled (Chrome embeds full-size
// originals, e.g. 3.5 MB diagrams on the Salesforce Engineering blog).
const PDF_COMPRESS_OVER = 5 * 1024 * 1024
// 144 dpi on a 1280px-wide page (13.3in) is ~1.5x screen resolution.
const PDF_IMAGE_DPI = 144

/**
 * Shrink a large PDF in place with Ghostscript (if installed): images are
 * downsampled to PDF_IMAGE_DPI and stored as JPEG; text stays vector. Keeps
 * the original when Ghostscript is missing or doesn't save at least 20%.
 * Returns { before, after } in bytes, or null when nothing was done.
 */
function compressPdf(file) {
  const before = fs.statSync(file).size
  if (before <= PDF_COMPRESS_OVER) return null
  const out = `${file}.tmp`
  const img = (kind) => [
    `-dDownsample${kind}Images=true`,
    `-d${kind}ImageDownsampleType=/Bicubic`,
    `-d${kind}ImageResolution=${PDF_IMAGE_DPI}`,
    `-d${kind}ImageDownsampleThreshold=1.0`,
    `-dAutoFilter${kind}Images=false`,
    `-d${kind}ImageFilter=/DCTEncode`,
  ]
  try {
    require('child_process').execFileSync(
      'gs',
      ['-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.6',
        '-dDetectDuplicateImages=true', '-dJPEGQ=82', ...img('Color'), ...img('Gray'), `-sOutputFile=${out}`, file],
      { stdio: 'ignore', timeout: 120000 },
    )
    const after = fs.statSync(out).size
    if (after < before * 0.8) {
      fs.renameSync(out, file)
      return { before, after }
    }
  } catch {
    // Ghostscript not installed (brew install ghostscript) or it failed.
  }
  fs.rmSync(out, { force: true })
  return null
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

  const context = await browser.newContext({ userAgent: CHROME_UA, viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, locale: 'en-US' })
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
  // Scroll to trigger lazy images: the window, then any inner scroll box
  // (Salesforce Help lazy-loads article images inside its own scroller).
  await page.evaluate(async () => {
    const pause = () => new Promise((r) => setTimeout(r, 120))
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y)
      await pause()
    }
    window.scrollTo(0, 0)
    const deepAll = (root, out = []) => {
      root.querySelectorAll('*').forEach((el) => {
        out.push(el)
        if (el.shadowRoot) deepAll(el.shadowRoot, out)
      })
      return out
    }
    const boxes = deepAll(document).filter((el) => {
      const s = getComputedStyle(el)
      return /(auto|scroll)/.test(s.overflowY) && el.clientHeight > 150 && el.scrollHeight > el.clientHeight + 200
    })
    for (const box of boxes) {
      for (let y = 0; y < box.scrollHeight; y += 500) {
        box.scrollTop = y
        await pause()
      }
      box.scrollTop = 0
    }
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
  if (!force && last && last.textSha256 === textHash) {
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
  // A forced re-capture on the same day starts that day's folder fresh.
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true })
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
  // Expand inner scroll boxes and hide overlays (after text extraction, which
  // skips hidden elements).
  // Full-page screenshots resize the window to the page height, which re-runs
  // the site's resize handlers; do that resize ourselves, then re-apply.
  let doc = await page.evaluate(prepareForCapture)
  await page.setViewportSize({ width: 1280, height: Math.min(doc.height, 16000) })
  await page.waitForTimeout(1500) // resize handlers + newly laid-out lazy images
  doc = await page.evaluate(prepareForCapture)
  // Chrome can't capture much beyond 16,384 device pixels in one shot, so
  // tall pages drop to 1x.
  const scale = doc.height * 2 <= 16000 ? 'device' : 'css'
  await page.screenshot({ path: path.join(dir, 'screenshot.jpg'), fullPage: true, type: 'jpeg', quality: 82, scale })
  try {
    await page.emulateMedia({ media: 'screen' })
    // Desktop width, so sites keep their desktop layout. One tall page avoids
    // lines cut at page breaks; PDF pages top out at 200in (19,200px).
    // Sized to the page (some sites run a little wider than the window).
    const height = Math.min(doc.height + 80, 19000)
    await page.pdf({ path: path.join(dir, 'page.pdf'), printBackground: true, width: `${doc.width}px`, height: `${height}px` })
    const shrunk = compressPdf(path.join(dir, 'page.pdf'))
    if (shrunk) console.log(`  pdf compressed ${(shrunk.before / 1e6).toFixed(1)} → ${(shrunk.after / 1e6).toFixed(1)} MB`)
  } catch (err) {
    console.warn(`  pdf failed: ${err.message}`)
  }

  const images = []
  const seen = new Set()
  for (const img of data.images) {
    if (seen.has(img.src) || CHROME_IMAGE.test(img.src)) continue
    seen.add(img.src)
    try {
      // Prefer the CDN's original file; fall back to what the page showed.
      const original = originalImageUrl(img.src)
      let res = null
      let fetched = img.src
      if (original) {
        try {
          res = await context.request.get(original, { timeout: 30000 })
          if (res.ok()) fetched = original
          else res = null
        } catch {
          res = null
        }
      }
      if (!res) res = await context.request.get(img.src, { timeout: 30000 })
      if (!res.ok()) throw new Error(`HTTP ${res.status()}`)
      const buf = await res.body()
      const type = (res.headers()['content-type'] || '').split(';')[0]
      const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' }[type] || 'bin'
      const name = `${sha256(buf).slice(0, 12)}.${ext}`
      fs.writeFileSync(path.join(dir, 'images', name), buf)
      images.push({
        file: `images/${name}`,
        src: img.src,
        ...(fetched !== img.src ? { original: fetched } : {}),
        alt: img.alt,
        width: img.w,
        height: img.h,
        bytes: buf.length,
      })
    } catch (err) {
      images.push({ src: img.src, alt: img.alt, error: err.message })
    }
  }

  // Keep the snapshot already recorded today if this run didn't get one.
  const sameDay = last && last.dir === date ? last : null
  const fresh = await waybackSnapshot(source.url)
  // A failed check (rate limit, network) keeps today's earlier snapshot.
  const wayback = fresh?.url || !sameDay?.wayback?.url ? fresh : sameDay.wayback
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
  const entry = { capturedAt: date, dir: date, textSha256: textHash, textChars: data.text.length, images: images.length, wayback }
  // A forced re-capture on the same day replaces that day's entry.
  if (last && last.dir === date) index.captures[index.captures.length - 1] = entry
  else index.captures.push(entry)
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
        if (isOwned(source.url)) {
          console.log(`→ ${project}: ${source.url}\n  owned repo, not archived (captured by projects:ds)`)
          summary.push({ project, url: source.url, skipped: 'owned' })
          continue
        }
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
  archiveRepoHint()
}

/** Remind to commit new captures in the private archive repo. */
function archiveRepoHint() {
  const archiveRoot = path.dirname(ARCHIVE_DIR)
  const { execFileSync } = require('child_process')
  try {
    const status = execFileSync('git', ['status', '--porcelain'], { cwd: archiveRoot, encoding: 'utf8' })
    if (!status.trim()) return
    // Only when archive/ is its own repo, not the site repo it sits in.
    const top = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: archiveRoot, encoding: 'utf8' }).trim()
    if (path.resolve(top) !== path.resolve(archiveRoot)) throw new Error('not its own repo')
    console.log(`\nNew captures in ${archiveRoot}. Commit them to the private archive repo:`)
    console.log(`  cd ${archiveRoot} && git add -A && git commit -m "capture: $(date +%F)" && git push`)
  } catch {
    console.log(`\n${archiveRoot} isn't a git clone. Clone the private archive repo into it:`)
    console.log('  git clone https://github.com/TOM-BOHN/tom-bohn-site-archive.git archive')
  }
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
    if (isOwned(link.url)) {
      // Snapshots of the owner's own repos are noise in the Sources list.
      if (link.archived) {
        delete link.archived
        changed++
      }
      continue
    }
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
    console.log(`${project}: updated ${changed} archived field(s)`)
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}

module.exports = { sourceSlug, compressPdf }
