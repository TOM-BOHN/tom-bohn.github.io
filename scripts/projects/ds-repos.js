#!/usr/bin/env node
/**
 * Data science coursework repos → project pages.
 *
 *   npm run projects:ds                       # capture every public MsDS-* repo
 *   npm run projects:ds -- MsDS-covid-19      # one repo (name or page slug)
 *   npm run projects:ds -- --scaffold         # also write a draft page for repos without one
 *   npm run projects:ds -- --publish          # copy each page's notebookFigures into public/
 *   npm run projects:ds -- --force            # capture even when nothing changed
 *   npm run projects:ds -- --list             # just list the repos and their pages
 *   npm run projects:ds -- --no-render        # skip Chrome / PDF rendering of charts
 *   npm run projects:ds -- --check [slug]     # mechanical rubric checks on the pages (see the skill)
 *   npm run projects:ds -- --sheet [repo]     # contact sheet of the newest capture's figures
 *                                             # (archive/repos/<repo>/<date>/contact-sheet.jpg)
 *
 * Capture (private, for writing and for the record):
 *
 *   archive/repos/<repo>/<YYYY-MM-DD>/
 *     meta.json        repo metadata, file list, sha256 of every saved file
 *     README.md        the repo README
 *     notebooks/       every .ipynb, as committed
 *     reports/         R Markdown / Markdown / PDF / HTML reports, when present
 *     figures/         images from notebook outputs: <notebook>-c<cell>-<n>.png;
 *                      interactive chart outputs (Altair/Vega, Plotly, Bokeh)
 *                      rendered in Chrome: <notebook>-c<cell>-h<n>.png; and
 *                      every page of a PDF report (macOS PDFKit, for knitted
 *                      R Markdown and slide decks): <report>-p<page>.png; and
 *                      images a markdown cell links to (e.g. Gephi exports on
 *                      Google Drive): <notebook>-c<cell>-m<n>.<ext>
 *     digest.md        readable digest: README, every markdown cell, short text
 *                      outputs, and where each figure sits
 *     brief.md         the author's write-up only (README + markdown cells +
 *                      figure markers): the starting point for writing a page
 *   archive/repos/<repo>/index.json   capture history
 *
 * A repo is only re-captured when its newest commit changed (or with --force).
 * Captures go to the main checkout's archive/ (a clone of the private repo
 * TOM-BOHN/tom-bohn-site-archive): commit and push there after a run.
 *
 * Pages: content/projects/<slug>.md with `repo: <owner/name>`. The page slug
 * is the repo name minus the MsDS- prefix, lowercased, with typos in the repo
 * name kept out of the URL (see SLUG_FIXES).
 *
 * Publish: a page lists the figures it shows,
 *
 *   notebookFigures:
 *     - id: notebook-c12-1        # file name in figures/ without .png
 *       alt: Training and validation accuracy by epoch
 *     - id: report-p6             # a PDF page: crop to the chart
 *       alt: Deaths per thousand by state
 *       crop: { left: 0.1, top: 0.2, width: 0.8, height: 0.45 }   # fractions of the image
 *
 * and --publish copies them from the newest capture to
 * public/images/projects/<slug>/<id>.png, where the Markdown body can use
 * ![alt](/images/projects/<slug>/<id>.png). These are the user's own charts
 * from public repos, so they're published with the page.
 *
 * Auth: uses GITHUB_TOKEN, or `gh auth token` when the GitHub CLI is signed
 * in; unauthenticated works too, within GitHub's 60 requests/hour.
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { execFileSync } = require('child_process')
const matter = require('gray-matter')

const ROOT = path.join(__dirname, '..', '..')
const OWNER = 'TOM-BOHN'
const PREFIX = 'MsDS-'
/** Repos that match the prefix but aren't projects (profile/index repos). */
const SKIP = new Set(['MsDS-Thomas-Bohn', 'MsDS-Thomas-Bohn-Private'])
/** Repo-name typos that shouldn't become URLs. */
const SLUG_FIXES = { 'deep-learing': 'deep-learning' }

function mainCheckoutRoot() {
  try {
    const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim()
    if (path.basename(common) === '.git') return path.dirname(common)
  } catch {}
  return ROOT
}

const ARCHIVE_DIR = path.join(mainCheckoutRoot(), 'archive', 'repos')
const PROJECTS_DIR = path.join(ROOT, 'content', 'projects')
const PUBLIC_DIR = path.join(ROOT, 'public', 'images', 'projects')

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const only = args.filter((a) => !a.startsWith('--'))

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex')
const today = () => new Date().toISOString().slice(0, 10)

function slugFor(repo) {
  let slug = repo.replace(new RegExp(`^${PREFIX}`), '').toLowerCase()
  for (const [typo, fix] of Object.entries(SLUG_FIXES)) slug = slug.replace(typo, fix)
  return slug
}

// ---------------------------------------------------------------- GitHub API

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}
const AUTH = token()

async function gh(pathname, { raw = false } = {}) {
  const res = await fetch(`https://api.github.com${pathname}`, {
    headers: {
      Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
      'User-Agent': 'thomaslbohn.com-ds-repos',
      ...(AUTH ? { Authorization: `Bearer ${AUTH}` } : {}),
    },
  })
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${pathname}`)
  return raw ? Buffer.from(await res.arrayBuffer()) : res.json()
}

async function listRepos() {
  const repos = []
  for (let page = 1; ; page++) {
    const batch = await gh(`/users/${OWNER}/repos?per_page=100&type=owner&page=${page}`)
    repos.push(...batch)
    if (batch.length < 100) break
  }
  return repos
    .filter((r) => r.name.startsWith(PREFIX) && !r.private && !r.fork && !SKIP.has(r.name))
    .sort((a, b) => a.name.localeCompare(b.name))
}

const fileUrl = (repo, branch, file) =>
  `https://github.com/${OWNER}/${repo}/blob/${branch}/${file.split('/').map(encodeURIComponent).join('/')}`

// ---------------------------------------------------------------- notebooks

const asText = (value) => (Array.isArray(value) ? value.join('') : String(value ?? ''))

function clip(text, max) {
  const trimmed = text.trim()
  return trimmed.length > max ? `${trimmed.slice(0, max)}\n… (${trimmed.length - max} more characters)` : trimmed
}

/**
 * Turn a notebook into digest Markdown and pull out its image outputs.
 * Markdown cells are kept whole (they carry the write-up); code cells are
 * summarized by their first lines; text outputs are clipped.
 */
function digestNotebook(nbPath, buf) {
  const base = path.basename(nbPath, '.ipynb').replace(/[^A-Za-z0-9_-]+/g, '-')
  const figures = []
  const charts = []
  const linked = []
  let nb
  try {
    nb = JSON.parse(buf.toString('utf8'))
  } catch {
    return { markdown: `_Could not parse ${nbPath}._\n`, brief: '', figures, charts, linked }
  }
  const cells = nb.cells || (nb.worksheets || []).flatMap((w) => w.cells || [])
  const lines = [`## Notebook: ${nbPath}`, '', `${cells.length} cells.`, '']
  // The brief keeps only the author's write-up (markdown cells, minus
  // embedded images) and where figures sit: the input for writing a page.
  const brief = [`## Notebook: ${nbPath}`, '']
  cells.forEach((cell, index) => {
    const n = index + 1
    if (cell.cell_type === 'markdown') {
      const text = asText(cell.source).trim()
      lines.push(text, '')
      // Images the write-up links to (hosted elsewhere, e.g. Google Drive): fetched at capture.
      let m = 0
      for (const [, url] of text.matchAll(/(?:!\[[^\]]*\]\(|<img[^>]*src=['"])(https?:\/\/[^)'"\s]+)/g)) {
        if (/colab-badge|shields\.io|badge/i.test(url)) continue
        m += 1
        const id = `${base}-c${n}-m${m}`
        linked.push({ id, url })
        brief.push(`**[figure ${id}]** (linked image)`, '')
      }
      const prose = text.replace(/!\[[^\]]*\]\((?:data:|attachment:)[^)]*\)/g, '[embedded image]').replace(/<img[^>]*>/g, '[image]')
      if (prose) brief.push(clip(prose, 2500), '')
      return
    }
    if (cell.cell_type !== 'code') return
    const code = asText(cell.source).trim()
    if (code) {
      const codeLines = code.split('\n')
      lines.push(
        `<details><summary>code c${n} (${codeLines.length} lines)</summary>`,
        '',
        '```python',
        codeLines.slice(0, 8).join('\n') + (codeLines.length > 8 ? '\n# …' : ''),
        '```',
        '</details>',
        ''
      )
    }
    let k = 0
    for (const output of cell.outputs || []) {
      const data = output.data || {}
      const png = data['image/png']
      const jpeg = data['image/jpeg']
      if (png || jpeg) {
        k += 1
        const id = `${base}-c${n}-${k}`
        const ext = png ? 'png' : 'jpg'
        figures.push({ id, file: `${id}.${ext}`, bytes: Buffer.from(asText(png || jpeg), 'base64') })
        lines.push(`**[figure ${id}]**`, '')
        brief.push(`**[figure ${id}]**`, '')
        continue
      }
      const html = asText(data['text/html'])
      // An actual chart, not a library's setup output (Plotly's init cell is HTML too).
      if (html && /altair-viz|vega-embed|plotly-graph-div|class="bk-root"|Bokeh\.embed/i.test(html)) {
        k += 1
        const id = `${base}-c${n}-h${k}`
        charts.push({ id, html })
        lines.push(`**[figure ${id}]** (interactive chart, rendered)`, '')
        brief.push(`**[figure ${id}]** (interactive chart)`, '')
        continue
      }
      const text = output.text ?? data['text/plain']
      if (text) {
        const body = clip(asText(text), 700)
        if (body) lines.push(`Output c${n}:`, '```', body, '```', '')
      }
      if (output.output_type === 'error') lines.push(`Error c${n}: ${output.ename}: ${clip(asText(output.evalue), 200)}`, '')
    }
  })
  return { markdown: lines.join('\n'), brief: brief.join('\n'), figures, charts, linked }
}

const IMAGE_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' }

/** Download images a notebook's markdown links to. Only image responses under 10 MB are kept. */
async function fetchLinkedImages(linked) {
  const fetched = []
  for (const image of linked) {
    try {
      const response = await fetch(image.url, { redirect: 'follow', signal: AbortSignal.timeout(30_000) })
      const type = (response.headers.get('content-type') || '').split(';')[0].trim()
      const ext = IMAGE_TYPES[type]
      if (!response.ok || !ext) throw new Error(`${response.status} ${type || 'no content type'}`)
      const bytes = Buffer.from(await response.arrayBuffer())
      if (bytes.length > 10 * 1024 * 1024) throw new Error('over 10 MB')
      fetched.push({ id: image.id, file: `${image.id}.${ext}`, bytes, source: image.url })
    } catch (error) {
      console.warn(`  ! ${image.id}: linked image not fetched (${error.message})`)
    }
  }
  return fetched
}

// ---------------------------------------------------------------- rendering

let browserPromise = null
async function browser() {
  if (!browserPromise) {
    browserPromise = (async () => {
      try {
        return await require('playwright-core').chromium.launch({ channel: 'chrome' })
      } catch {
        return await require('playwright').chromium.launch()
      }
    })()
  }
  return browserPromise
}

/** Interactive notebook charts (Altair/Vega, Plotly, Bokeh) → PNG, by loading the output HTML in Chrome. */
async function renderCharts(charts) {
  const rendered = []
  if (charts.length === 0) return rendered
  let chrome
  try {
    chrome = await browser()
  } catch (error) {
    console.warn(`  ! Chrome unavailable, ${charts.length} interactive chart(s) not rendered: ${error.message}`)
    return rendered
  }
  const page = await chrome.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 })
  for (const chart of charts) {
    try {
      // Plotly outputs expect the library from an earlier init cell; load it first.
      const preload = /plotly-graph-div/.test(chart.html) ? '<script src="https://cdn.plot.ly/plotly-2.35.2.min.js"></script>' : ''
      await page.setContent(`<!doctype html><html><head>${preload}</head><body style="margin:16px;background:#fff">${chart.html}</body></html>`, {
        waitUntil: 'networkidle',
        timeout: 45_000,
      })
      const target = await page.waitForSelector('.vega-embed canvas, .vega-embed svg, .js-plotly-plot, .bk-root, .bk-Canvas', {
        timeout: 20_000,
      })
      await page.waitForTimeout(500)
      const box = (await target.evaluateHandle((el) => el.closest('.vega-embed, .js-plotly-plot, .bk-root') || el)).asElement()
      rendered.push({ id: chart.id, file: `${chart.id}.png`, bytes: await box.screenshot({ type: 'png' }) })
    } catch (error) {
      console.warn(`  ! ${chart.id}: chart did not render (${error.message.split('\n')[0]})`)
    }
  }
  await page.close()
  return rendered
}

/** Every page of a PDF report → PNG via PDFKit (macOS). Returns [] elsewhere. */
function renderPdfPages(pdfPath, outDir) {
  if (process.platform !== 'darwin') {
    console.warn(`  ! ${path.basename(pdfPath)}: PDF page rendering needs macOS (swift + PDFKit); skipped`)
    return []
  }
  const base = path.basename(pdfPath, '.pdf').replace(/[^A-Za-z0-9_-]+/g, '-')
  try {
    execFileSync('swift', [path.join(__dirname, 'pdf-pages.swift'), pdfPath, path.join(outDir, base)], { stdio: 'pipe' })
  } catch (error) {
    console.warn(`  ! ${path.basename(pdfPath)}: PDF pages not rendered (${String(error.stderr || error.message).split('\n')[0]})`)
    return []
  }
  return fs
    .readdirSync(outDir)
    .filter((file) => file.startsWith(`${base}-p`) && /-p\d+\.png$/.test(file))
    .sort((a, b) => Number(a.match(/-p(\d+)\.png$/)[1]) - Number(b.match(/-p(\d+)\.png$/)[1]))
    .map((file) => ({ id: file.replace(/\.png$/, ''), file }))
}

// ---------------------------------------------------------------- capture

const REPORT_EXT = /\.(Rmd|md|pdf|html)$/i
const IMAGE_EXT = /\.(png|jpe?g|gif|svg)$/i

function latestCapture(repo) {
  const indexFile = path.join(ARCHIVE_DIR, repo, 'index.json')
  if (!fs.existsSync(indexFile)) return null
  const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'))
  return index.captures?.[0] ?? null
}

async function captureRepo(meta) {
  const repo = meta.name
  const branch = meta.default_branch
  const head = await gh(`/repos/${OWNER}/${repo}/commits/${branch}`)
  const previous = latestCapture(repo)
  if (previous && previous.commit === head.sha && !flag('force')) {
    console.log(`  = ${repo}: unchanged since ${previous.date}`)
    return previous
  }

  const tree = await gh(`/repos/${OWNER}/${repo}/git/trees/${branch}?recursive=1`)
  const files = tree.tree.filter((entry) => entry.type === 'blob').map((entry) => ({ path: entry.path, size: entry.size }))
  const date = today()
  const dir = path.join(ARCHIVE_DIR, repo, date)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(path.join(dir, 'figures'), { recursive: true })

  const saved = {}
  const save = (rel, buf) => {
    const target = path.join(dir, rel)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, buf)
    saved[rel] = sha256(buf)
  }

  let readme = ''
  try {
    const buf = await gh(`/repos/${OWNER}/${repo}/readme`, { raw: true })
    readme = buf.toString('utf8')
    save('README.md', buf)
  } catch {}

  const digest = [
    `# ${repo}`,
    '',
    `- URL: ${meta.html_url}`,
    `- Description: ${meta.description || '(none)'}`,
    `- Created: ${meta.created_at.slice(0, 10)} · last push: ${meta.pushed_at.slice(0, 10)} · commit ${head.sha.slice(0, 7)}`,
    `- Topics: ${(meta.topics || []).join(', ') || '(none)'}`,
    `- Language: ${meta.language || '(none)'}`,
    '',
    '## Files',
    '',
    ...files.map((f) => `- ${f.path} (${Math.round(f.size / 1024)} KB)`),
    '',
    '## README',
    '',
    readme.trim() || '_No README._',
    '',
  ]

  const brief = digest.slice(0, digest.indexOf('## Files'))
  brief.push('## README', '', readme.trim() || '_No README._', '')
  const figureIndex = []
  for (const file of files) {
    const isNotebook = file.path.endsWith('.ipynb')
    const isReport = REPORT_EXT.test(file.path) && !/^readme\.md$/i.test(file.path) && file.size < 15_000_000
    const isRepoImage = IMAGE_EXT.test(file.path) && file.size < 3_000_000
    if (!isNotebook && !isReport && !isRepoImage) continue
    const buf = await gh(`/repos/${OWNER}/${repo}/contents/${file.path.split('/').map(encodeURIComponent).join('/')}?ref=${branch}`, {
      raw: true,
    })
    if (isNotebook) {
      save(path.join('notebooks', file.path), buf)
      const { markdown, brief: notebookBrief, figures, charts, linked } = digestNotebook(file.path, buf)
      digest.push(markdown, '')
      brief.push(notebookBrief, '')
      if (!flag('no-render')) figures.push(...(await renderCharts(charts)))
      figures.push(...(await fetchLinkedImages(linked)))
      for (const figure of figures) {
        save(path.join('figures', figure.file), figure.bytes)
        figureIndex.push({
          id: figure.id,
          file: `figures/${figure.file}`,
          notebook: file.path,
          bytes: figure.bytes.length,
          ...(figure.source ? { source: figure.source } : {}),
        })
      }
    } else if (isRepoImage) {
      save(path.join('repo-images', file.path), buf)
    } else {
      save(path.join('reports', file.path), buf)
      if (/\.pdf$/i.test(file.path) && !flag('no-render')) {
        const pages = renderPdfPages(path.join(dir, 'reports', file.path), path.join(dir, 'figures'))
        for (const pageImage of pages) {
          const bytes = fs.readFileSync(path.join(dir, 'figures', pageImage.file))
          saved[`figures/${pageImage.file}`] = sha256(bytes)
          figureIndex.push({ id: pageImage.id, file: `figures/${pageImage.file}`, report: file.path, bytes: bytes.length })
        }
        if (pages.length) {
          brief.push(`## Report pages: ${file.path}`, '', pages.map((p) => `**[figure ${p.id}]**`).join(' '), '')
        }
        // PDFKit also writes the report's text next to the pages: move it to reports/.
        const textFile = path.join(dir, 'figures', `${path.basename(file.path, '.pdf').replace(/[^A-Za-z0-9_-]+/g, '-')}.txt`)
        if (fs.existsSync(textFile)) {
          const text = fs.readFileSync(textFile, 'utf8').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
          fs.rmSync(textFile)
          save(path.join('reports', `${file.path}.txt`), Buffer.from(text))
          digest.push(`## Report text: ${file.path}`, '', text, '')
          // R Markdown PDFs repeat the .Rmd (already in the brief); keep slide/report PDFs' prose.
          const hasSource = files.some((f) => f.path === file.path.replace(/\.pdf$/i, '.Rmd') || f.path.endsWith('.Rmd'))
          if (!hasSource) brief.push(`## Report text: ${file.path}`, '', clip(text, 20000), '')
        }
      }
      if (/\.(Rmd|md)$/i.test(file.path)) {
        const report = buf.toString('utf8').trim()
        digest.push(`## Report: ${file.path}`, '', report, '')
        // R Markdown: keep the prose, drop the code chunks.
        brief.push(`## Report: ${file.path}`, '', clip(report.replace(/```\{r[\s\S]*?```/g, '').replace(/\n{3,}/g, '\n\n'), 12000), '')
      }
    }
  }

  fs.writeFileSync(path.join(dir, 'digest.md'), digest.join('\n'))
  fs.writeFileSync(path.join(dir, 'brief.md'), brief.join('\n'))
  const capture = {
    date,
    commit: head.sha,
    url: meta.html_url,
    branch,
    description: meta.description,
    createdAt: meta.created_at,
    pushedAt: meta.pushed_at,
    topics: meta.topics || [],
    files,
    figures: figureIndex,
    notebooks: files.filter((f) => f.path.endsWith('.ipynb')).map((f) => ({ path: f.path, url: fileUrl(repo, branch, f.path) })),
    sha256: saved,
  }
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(capture, null, 2) + '\n')

  const indexFile = path.join(ARCHIVE_DIR, repo, 'index.json')
  const index = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, 'utf8')) : { repo, captures: [] }
  index.captures = [{ date, commit: head.sha, dir: date }, ...index.captures.filter((c) => c.date !== date)]
  fs.writeFileSync(indexFile, JSON.stringify(index, null, 2) + '\n')

  console.log(`  + ${repo}: ${capture.notebooks.length} notebook(s), ${figureIndex.length} figure(s) → archive/repos/${repo}/${date}/`)
  return { date, commit: head.sha, dir: date }
}

// ---------------------------------------------------------------- pages

function pageFiles() {
  return fs
    .readdirSync(PROJECTS_DIR)
    .filter((name) => name.endsWith('.md') && name.toLowerCase() !== 'readme.md')
    .map((name) => {
      const file = path.join(PROJECTS_DIR, name)
      const { data, content } = matter(fs.readFileSync(file, 'utf8'))
      return { slug: name.replace(/\.md$/, ''), file, data, content }
    })
}

function scaffoldPage(meta) {
  const slug = slugFor(meta.name)
  const file = path.join(PROJECTS_DIR, `${slug}.md`)
  if (fs.existsSync(file)) return false
  const capture = latestCapture(meta.name)
  const metaFile = capture && path.join(ARCHIVE_DIR, meta.name, capture.dir, 'meta.json')
  const details = metaFile && fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : { notebooks: [] }
  const frontmatter = {
    title: meta.description || meta.name,
    summary: 'TODO: one sentence on what was built and what it found.',
    theme: 'data-science',
    status: 'completed',
    draft: true,
    repo: `${OWNER}/${meta.name}`,
    start: meta.created_at.slice(0, 7),
    role: 'Sole author (MS in Computer Science coursework, CU Boulder)',
    stack: [],
    links: [
      { label: `${meta.name} on GitHub`, url: meta.html_url },
      ...details.notebooks.map((nb) => ({ label: `Notebook: ${path.basename(nb.path)}`, url: nb.url })),
    ],
    notebookFigures: [],
  }
  const body = [
    '## What it is',
    '',
    'TODO',
    '',
    '## Why',
    '',
    'TODO',
    '',
    '## How it works',
    '',
    'TODO',
    '',
    '## Results',
    '',
    'TODO',
    '',
  ].join('\n')
  fs.writeFileSync(file, matter.stringify(body, frontmatter))
  console.log(`  ✎ scaffolded content/projects/${slug}.md (draft)`)
  return true
}

/** Notebook PNGs can be large (photo grids); squeeze big ones before they go into git. */
const MAX_FIGURE_BYTES = 300 * 1024

async function optimize(buf, ext) {
  if (buf.length <= MAX_FIGURE_BYTES || ext !== '.png') return buf
  try {
    const sharp = require('sharp')
    const smaller = await sharp(buf).png({ palette: true, quality: 85, compressionLevel: 9 }).toBuffer()
    return smaller.length < buf.length ? smaller : buf
  } catch {
    return buf
  }
}

/** Optional `crop: { left, top, width, height }` (fractions of the image) for figures cut from a full page. */
async function cropFigure(buf, crop, id) {
  if (!crop) return buf
  const sharp = require('sharp')
  const { width, height, format } = await sharp(buf).metadata()
  const box = {
    left: Math.round(width * (crop.left ?? 0)),
    top: Math.round(height * (crop.top ?? 0)),
    width: Math.round(width * (crop.width ?? 1)),
    height: Math.round(height * (crop.height ?? 1)),
  }
  box.width = Math.min(box.width, width - box.left)
  box.height = Math.min(box.height, height - box.top)
  if (box.width <= 0 || box.height <= 0) throw new Error(`${id}: crop is outside the image`)
  return sharp(buf).extract(box).toFormat(format === 'jpeg' ? 'jpeg' : 'png').toBuffer()
}

async function publishFigures(pages) {
  for (const page of pages) {
    const figures = Array.isArray(page.data.notebookFigures) ? page.data.notebookFigures : []
    if (!page.data.repo || figures.length === 0) continue
    const repo = String(page.data.repo).split('/').pop()
    const capture = latestCapture(repo)
    if (!capture) {
      console.warn(`  ! ${page.slug}: no capture of ${repo}; run projects:ds first`)
      continue
    }
    const outDir = path.join(PUBLIC_DIR, page.slug)
    fs.mkdirSync(outDir, { recursive: true })
    for (const figure of figures) {
      const id = String(figure.id || '')
      const source = ['png', 'jpg', 'gif', 'webp']
        .map((ext) => path.join(ARCHIVE_DIR, repo, capture.dir, 'figures', `${id}.${ext}`))
        .find((candidate) => fs.existsSync(candidate))
      if (!source) {
        console.warn(`  ! ${page.slug}: figure ${id} not in the ${capture.date} capture`)
        continue
      }
      // Everything is published as PNG or JPEG (gif/webp are converted).
      const ext = path.extname(source) === '.jpg' ? '.jpg' : '.png'
      const target = path.join(outDir, `${id}${ext}`)
      let raw = await cropFigure(fs.readFileSync(source), figure.crop, id)
      if (!['.png', '.jpg'].includes(path.extname(source))) raw = await require('sharp')(raw).png().toBuffer()
      const buf = await optimize(raw, ext)
      if (fs.existsSync(target) && sha256(fs.readFileSync(target)) === sha256(buf)) continue
      fs.writeFileSync(target, buf)
      console.log(`  + public/images/projects/${page.slug}/${path.basename(target)} (${Math.round(buf.length / 1024)} KB)`)
    }
    const keep = new Set(figures.map((f) => String(f.id)))
    for (const file of fs.readdirSync(outDir)) {
      // Drop figures a page no longer lists (manifest.json and archive captures stay).
      if (/-(c\d+-[hm]?\d+|p\d+)\.(png|jpg)$/.test(file) && !keep.has(file.replace(/\.(png|jpg)$/, ''))) {
        fs.rmSync(path.join(outDir, file))
        console.log(`  - public/images/projects/${page.slug}/${file} (no longer listed)`)
      }
    }
  }
}

// ---------------------------------------------------------------- contact sheet

/** "a-c9-1" < "a-c10-1", "r-p2" < "r-p10": compare digit runs as numbers. */
const naturalCompare = (a, b) => a.localeCompare(b, 'en', { numeric: true })

/** One labelled grid of every figure in a capture, for picking what a page shows. */
async function contactSheet(repo) {
  const capture = latestCapture(repo)
  if (!capture) return console.warn(`  ! ${repo}: no capture yet`)
  const sharp = require('sharp')
  const dir = path.join(ARCHIVE_DIR, repo, capture.dir)
  const files = fs.readdirSync(path.join(dir, 'figures')).filter((f) => /\.(png|jpg|gif|webp)$/.test(f)).sort(naturalCompare)
  if (files.length === 0) return console.log(`  = ${repo}: no figures`)
  const W = 320
  const H = 220
  const LABEL = 20
  const COLS = 5
  const rows = Math.ceil(files.length / COLS)
  const layers = []
  for (const [i, file] of files.entries()) {
    const left = (i % COLS) * W
    const top = Math.floor(i / COLS) * (H + LABEL)
    const thumb = await sharp(path.join(dir, 'figures', file))
      .flatten({ background: '#fff' })
      .resize(W - 8, H - 8, { fit: 'inside' })
      .png()
      .toBuffer()
    layers.push({ input: thumb, left: left + 4, top: top + 4 })
    const label = file.replace(/\.(png|jpg|gif|webp)$/, '').slice(-42).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    layers.push({
      input: Buffer.from(`<svg width="${W}" height="${LABEL}"><text x="4" y="14" font-size="12" fill="#c00" font-family="Arial">${label}</text></svg>`),
      left,
      top: top + H,
    })
  }
  const out = path.join(dir, 'contact-sheet.jpg')
  await sharp({ create: { width: COLS * W, height: rows * (H + LABEL), channels: 3, background: '#fff' } })
    .composite(layers)
    .jpeg({ quality: 60 })
    .toFile(out)
  console.log(`  + ${path.relative(mainCheckoutRoot(), out)} (${files.length} figures)`)
}

// ---------------------------------------------------------------- check

const STANDARD_ROLE = 'Sole author: data preparation, modeling, and write-up'
const SECTIONS = ['What it is', 'Why it matters', 'How it works', 'Results']
const MAX_PUBLISHED_BYTES = 300 * 1024

/**
 * The mechanical half of the write-up rubric (.cursor/skills/ds-project-pages/SKILL.md):
 * frontmatter, structure, length, figures, links. Accuracy, clarity and
 * framing still need a read. Exits 1 when any page has an error.
 */
function checkPages(pages) {
  const ds = pages.filter((page) => page.data.theme === 'data-science')
  let errors = 0
  let warnings = 0
  for (const page of ds) {
    const { data, content } = page
    const problems = []
    const error = (message) => problems.push(['✗', message])
    const warn = (message) => problems.push(['!', message])
    const words = (text) => String(text || '').split(/\s+/).filter(Boolean).length
    const body = content.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\|[^\n]*\|/g, (row) => row.replace(/[|-]/g, ' '))

    // Metadata
    if (!data.title || String(data.title).length > 70) error(`title missing or over 70 characters (${String(data.title || '').length})`)
    if (!data.summary) error('summary missing')
    else {
      if (words(data.summary) > 45) warn(`summary is ${words(data.summary)} words (aim for 45 or fewer)`)
      if (!/\d/.test(data.summary)) warn('summary has no number: give the headline result')
    }
    if (data.status !== 'completed') error(`status is "${data.status}", expected "completed"`)
    if (data.role !== STANDARD_ROLE) error(`role differs from the standard "${STANDARD_ROLE}"`)
    if (!data.repo) error('repo missing')
    if (!data.start) error('start missing')
    if (!data.end) error('end missing (set end equal to start for a one-month project)')
    const stack = Array.isArray(data.stack) ? data.stack : []
    if (stack.length < 3 || stack.length > 7) warn(`stack has ${stack.length} items (aim for 3–7 concrete tools)`)
    const links = Array.isArray(data.links) ? data.links : []
    if (!links.some((link) => /github\.com\/[^/]+\/[^/]+\/?$/.test(link.url))) error('links: no repository link')
    if (!links.some((link) => /\/blob\/.+\.(ipynb|Rmd|pdf)$/i.test(decodeURIComponent(link.url)))) error('links: no notebook or report link')
    if (links.length < 3) warn('links: fewer than 3 (add the dataset or competition the project uses)')
    if (!(data.related || []).some((item) => String(item.href).startsWith('/certifications/'))) warn('related: no link to the education entry')

    // Structure and length
    const headings = [...content.matchAll(/^## (.+)$/gm)].map((match) => match[1].trim())
    if (headings.join('|') !== SECTIONS.join('|')) error(`sections are [${headings.join(', ')}], expected [${SECTIONS.join(', ')}]`)
    const count = words(body)
    if (count < 250 || count > 650) warn(`body is ${count} words (aim for 250–650)`)
    if (/[—–]/.test(content + data.summary + data.title)) warn('uses an em or en dash: rewrite with commas, colons, or parentheses')
    if (/\b(in this notebook|this assignment|the assignment|homework)\b/i.test(content)) warn('mentions the notebook or assignment: describe the project, not the coursework')

    // Figures
    const figures = Array.isArray(data.notebookFigures) ? data.notebookFigures : []
    if (!data.hero) error('no hero image')
    else {
      const heroFile = path.join(ROOT, 'public', data.hero)
      if (!fs.existsSync(heroFile)) error(`hero ${data.hero} is not published (run --publish)`)
      if (!data.heroAlt) error('heroAlt missing')
    }
    for (const figure of figures) {
      if (!figure.alt || words(figure.alt) < 4) error(`figure ${figure.id}: alt text missing or too short`)
      const published = ['png', 'jpg'].map((ext) => path.join(PUBLIC_DIR, page.slug, `${figure.id}.${ext}`)).find((f) => fs.existsSync(f))
      if (!published) error(`figure ${figure.id} is not published (run --publish)`)
      else if (fs.statSync(published).size > MAX_PUBLISHED_BYTES) warn(`figure ${figure.id} is ${Math.round(fs.statSync(published).size / 1024)} KB`)
    }
    for (const [, src] of content.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
      if (src.startsWith('/') && !fs.existsSync(path.join(ROOT, 'public', src))) error(`body image ${src} does not exist`)
    }

    errors += problems.filter(([kind]) => kind === '✗').length
    warnings += problems.filter(([kind]) => kind === '!').length
    console.log(`${problems.length ? (problems.some(([k]) => k === '✗') ? '✗' : '!') : '✓'} ${page.slug}`)
    for (const [kind, message] of problems) console.log(`    ${kind} ${message}`)
  }
  console.log(`\n${ds.length} page(s): ${errors} error(s), ${warnings} warning(s). Judgment criteria still need a read: see the rubric.`)
  if (errors) process.exitCode = 1
}

// ---------------------------------------------------------------- main

async function main() {
  const pages = pageFiles()
  if (flag('publish')) {
    await publishFigures(only.length ? pages.filter((p) => only.includes(p.slug)) : pages)
    return
  }

  if (flag('check')) {
    checkPages(only.length ? pages.filter((p) => only.includes(p.slug)) : pages)
    return
  }

  if (flag('sheet')) {
    const names = only.length
      ? only.map((name) => (name.startsWith(PREFIX) ? name : String(pages.find((p) => p.slug === name)?.data.repo || '').split('/').pop()))
      : fs.existsSync(ARCHIVE_DIR) ? fs.readdirSync(ARCHIVE_DIR).filter((name) => name.startsWith(PREFIX)) : []
    for (const name of names.filter(Boolean)) await contactSheet(name)
    return
  }

  const repos = (await listRepos()).filter(
    (r) => only.length === 0 || only.includes(r.name) || only.includes(slugFor(r.name))
  )
  const pageByRepo = new Map(pages.filter((p) => p.data.repo).map((p) => [String(p.data.repo).split('/').pop(), p]))

  if (flag('list')) {
    for (const repo of repos) {
      const page = pageByRepo.get(repo.name)
      console.log(`${repo.name.padEnd(52)} ${page ? `/projects/${page.slug}/${page.data.draft ? ' (draft)' : ''}` : '(no page)'}`)
    }
    return
  }

  console.log(`Capturing ${repos.length} repo(s) into ${path.relative(mainCheckoutRoot(), ARCHIVE_DIR)}/`)
  for (const repo of repos) {
    try {
      await captureRepo(repo)
      if (flag('scaffold')) scaffoldPage(repo)
    } catch (error) {
      console.error(`  ✗ ${repo.name}: ${error.message}`)
      process.exitCode = 1
    }
  }
  const missing = repos.filter((r) => !pageByRepo.has(r.name) && !fs.existsSync(path.join(PROJECTS_DIR, `${slugFor(r.name)}.md`)))
  if (missing.length) console.log(`\nNo page yet for: ${missing.map((r) => r.name).join(', ')} (rerun with --scaffold)`)
  if (browserPromise) await (await browserPromise).close()
  console.log('\nNext: commit and push the capture in archive/ (private repo).')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
