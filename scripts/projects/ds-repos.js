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
 *
 * Capture (private, for writing and for the record):
 *
 *   archive/repos/<repo>/<YYYY-MM-DD>/
 *     meta.json        repo metadata, file list, sha256 of every saved file
 *     README.md        the repo README
 *     notebooks/       every .ipynb, as committed
 *     reports/         R Markdown / Markdown / PDF / HTML reports, when present
 *     figures/         images from notebook outputs: <notebook>-c<cell>-<n>.png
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
  let nb
  try {
    nb = JSON.parse(buf.toString('utf8'))
  } catch {
    return { markdown: `_Could not parse ${nbPath}._\n`, brief: '', figures }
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
      const text = output.text ?? data['text/plain']
      if (text) {
        const body = clip(asText(text), 700)
        if (body) lines.push(`Output c${n}:`, '```', body, '```', '')
      }
      if (output.output_type === 'error') lines.push(`Error c${n}: ${output.ename}: ${clip(asText(output.evalue), 200)}`, '')
    }
  })
  return { markdown: lines.join('\n'), brief: brief.join('\n'), figures }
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
      const { markdown, brief: notebookBrief, figures } = digestNotebook(file.path, buf)
      digest.push(markdown, '')
      brief.push(notebookBrief, '')
      for (const figure of figures) {
        save(path.join('figures', figure.file), figure.bytes)
        figureIndex.push({ id: figure.id, file: `figures/${figure.file}`, notebook: file.path, bytes: figure.bytes.length })
      }
    } else if (isRepoImage) {
      save(path.join('repo-images', file.path), buf)
    } else {
      save(path.join('reports', file.path), buf)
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
      const { data } = matter(fs.readFileSync(file, 'utf8'))
      return { slug: name.replace(/\.md$/, ''), file, data }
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
      const source = ['png', 'jpg']
        .map((ext) => path.join(ARCHIVE_DIR, repo, capture.dir, 'figures', `${id}.${ext}`))
        .find((candidate) => fs.existsSync(candidate))
      if (!source) {
        console.warn(`  ! ${page.slug}: figure ${id} not in the ${capture.date} capture`)
        continue
      }
      const target = path.join(outDir, `${id}${path.extname(source)}`)
      const buf = await optimize(fs.readFileSync(source), path.extname(source))
      if (fs.existsSync(target) && sha256(fs.readFileSync(target)) === sha256(buf)) continue
      fs.writeFileSync(target, buf)
      console.log(`  + public/images/projects/${page.slug}/${path.basename(target)} (${Math.round(buf.length / 1024)} KB)`)
    }
    const keep = new Set(figures.map((f) => String(f.id)))
    for (const file of fs.readdirSync(outDir)) {
      // Drop figures a page no longer lists (manifest.json and archive captures stay).
      if (/-c\d+-\d+\.(png|jpg)$/.test(file) && !keep.has(file.replace(/\.(png|jpg)$/, ''))) {
        fs.rmSync(path.join(outDir, file))
        console.log(`  - public/images/projects/${page.slug}/${file} (no longer listed)`)
      }
    }
  }
}

// ---------------------------------------------------------------- main

async function main() {
  const pages = pageFiles()
  if (flag('publish')) {
    await publishFigures(only.length ? pages.filter((p) => only.includes(p.slug)) : pages)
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
  console.log('\nNext: commit and push the capture in archive/ (private repo).')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
