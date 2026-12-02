#!/usr/bin/env node

/**
 * Archive the images and screenshots a project page depends on, so the page
 * keeps its evidence after the original source changes or disappears.
 *
 *   npm run projects:archive                 # every project
 *   npm run projects:archive -- <slug>       # one project
 *   npm run projects:archive -- <slug> --refresh   # take a new dated capture
 *
 * Reads `archive:` from content/projects/<slug>.md frontmatter:
 *
 *   archive:
 *     - url: https://cdn.example.com/diagram.png   # downloaded as-is
 *       caption: Architecture diagram
 *     - url: https://app.example.com/dashboard      # captured as a screenshot
 *       kind: screenshot
 *       caption: Dashboard at launch
 *     - file: public/images/blog/some-post/abc.jpg # already in the repo
 *       caption: Diagram from the launch write-up
 *
 * Writes into public/images/projects/<slug>/ and appends to manifest.json:
 *   { src, kind, caption, sourceUrl, capturedAt, sha256, bytes }
 *
 * The manifest is append-only. Existing captures are never overwritten or
 * removed, so the folder becomes a dated history of what the source looked
 * like. Commit the files: git is the long-term cache.
 *
 * Screenshots need Playwright, which is optional:
 *   uses playwright-core with the installed Google Chrome; or
 *   npm i -D playwright && npx playwright install chromium
 * Without it, screenshot entries are skipped with a warning.
 */

const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const matter = require('gray-matter')

const ROOT = path.resolve(__dirname, '..', '..')
const CONTENT_DIR = path.join(ROOT, 'content', 'projects')
const ARCHIVE_DIR = path.join(ROOT, 'public', 'images', 'projects')
const EXT_BY_TYPE = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
}

const args = process.argv.slice(2)
const refresh = args.includes('--refresh')
const onlySlug = args.find((a) => !a.startsWith('--'))
const today = new Date().toISOString().slice(0, 10)

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex')
}

function readManifest(dir) {
  const file = path.join(dir, 'manifest.json')
  if (!fs.existsSync(file)) return { assets: [] }
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function writeManifest(dir, manifest) {
  fs.writeFileSync(path.join(dir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
}

async function fetchImage(url) {
  const response = await fetch(url, { headers: { 'user-agent': 'site-archive-script' } })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const type = (response.headers.get('content-type') || '').split(';')[0].trim()
  if (!type.startsWith('image/')) throw new Error(`not an image (${type || 'unknown type'})`)
  return { buffer: Buffer.from(await response.arrayBuffer()), ext: EXT_BY_TYPE[type] || 'img' }
}

let browserPromise
async function getBrowser() {
  if (!browserPromise) {
    browserPromise = (async () => {
      // Prefer playwright-core driving the installed Chrome (a devDependency,
      // no browser download); fall back to full Playwright if present.
      try {
        return await require('playwright-core').chromium.launch({ channel: 'chrome' })
      } catch {}
      try {
        return await require('playwright').chromium.launch()
      } catch {
        return null
      }
    })()
  }
  return browserPromise
}

async function screenshot(url) {
  const browser = await getBrowser()
  if (!browser) {
    throw new Error('No browser for screenshots: install Google Chrome, or npm i -D playwright && npx playwright install chromium')
  }
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 })
    return { buffer: await page.screenshot({ fullPage: true, type: 'png' }), ext: 'png' }
  } finally {
    await page.close()
  }
}

async function archiveProject(slug) {
  const source = path.join(CONTENT_DIR, `${slug}.md`)
  const { data } = matter(fs.readFileSync(source, 'utf8'))
  const entries = Array.isArray(data.archive) ? data.archive : []
  if (entries.length === 0) {
    console.log(`- ${slug}: no archive entries`)
    return
  }

  const dir = path.join(ARCHIVE_DIR, slug)
  fs.mkdirSync(dir, { recursive: true })
  const manifest = readManifest(dir)
  let added = 0

  for (const entry of entries) {
    const sourceUrl = entry.url || entry.file
    if (!sourceUrl) continue
    const kind = entry.kind === 'screenshot' ? 'screenshot' : 'image'
    const already = manifest.assets.some((a) => a.sourceUrl === sourceUrl)
    if (already && !refresh) continue

    try {
      let captured
      if (entry.file) {
        const filePath = path.resolve(ROOT, entry.file)
        if (!filePath.startsWith(ROOT + path.sep)) throw new Error('file must be inside the repo')
        captured = { buffer: fs.readFileSync(filePath), ext: path.extname(filePath).slice(1) || 'img' }
      } else {
        captured = kind === 'screenshot' ? await screenshot(entry.url) : await fetchImage(entry.url)
      }

      const digest = sha256(captured.buffer)
      // Identical bytes as an earlier capture: nothing new to keep.
      if (manifest.assets.some((a) => a.sha256 === digest)) {
        console.log(`  = unchanged ${sourceUrl}`)
        continue
      }

      const fileName = `${today}-${kind}-${digest.slice(0, 10)}.${captured.ext}`
      fs.writeFileSync(path.join(dir, fileName), captured.buffer)
      manifest.assets.push({
        src: `/images/projects/${slug}/${fileName}`,
        kind,
        ...(entry.caption ? { caption: String(entry.caption) } : {}),
        sourceUrl,
        capturedAt: today,
        sha256: digest,
        bytes: captured.buffer.length,
      })
      added += 1
      console.log(`  + ${kind} ${sourceUrl}`)
    } catch (error) {
      console.warn(`  ! skipped ${sourceUrl}: ${error.message}`)
    }
  }

  writeManifest(dir, manifest)
  console.log(`- ${slug}: ${added} new, ${manifest.assets.length} total`)
}

async function main() {
  if (!fs.existsSync(CONTENT_DIR)) {
    console.log('No content/projects directory yet.')
    return
  }
  const slugs = fs
    .readdirSync(CONTENT_DIR)
    .filter((n) => n.endsWith('.md') && n.toLowerCase() !== 'readme.md')
    .map((n) => n.replace(/\.md$/, ''))
    .filter((slug) => !onlySlug || slug === onlySlug)

  if (onlySlug && slugs.length === 0) throw new Error(`No content/projects/${onlySlug}.md`)

  for (const slug of slugs) await archiveProject(slug)

  const browser = browserPromise && (await browserPromise)
  if (browser) await browser.close()
}

main().catch((error) => {
  console.error(`Archive failed: ${error.message}`)
  process.exit(1)
})
