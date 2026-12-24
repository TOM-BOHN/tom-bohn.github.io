'use strict'

/**
 * Docs check: finds what in the repo's own docs no longer matches the code.
 *
 *   npm run docs:check            broken paths, npm scripts and relative links (exit 1 if any)
 *   npm run docs:check -- --stale  also: per doc, how often the files it names changed since it did
 *   npm run docs:check -- --json   machine-readable output
 *
 * Docs = tracked .md / .mdc files outside site content (blog posts, project pages, release notes).
 * Site content that explains the site (About, page intros, control labels…) is listed in
 * docs/site-content.json: every path there must exist, and `--stale` ranks its `live` entries by how
 * often their `truth` changed since their `sources` did.
 * Its `dated` list holds content that expires: once an entry's `reviewAfter` has passed, every run warns (it never fails).
 * A doc that names a path on purpose (a removed file, a capture's output) lists it in a comment:
 *   <!-- docs-check: ignore data/certifications.json brief.md -->
 * and a historical record (a findings register) opts out of path checks with
 *   <!-- docs-check: history -->
 * AGENTS.md loads in every agent session, so it also has a size limit (SIZE_LIMITS).
 * Process: .cursor/skills/docs-refresh/SKILL.md
 */

const fs = require('fs')
const path = require('path')
const { flag } = require('../_shared/cli')
const { git: gitRaw } = require('../_shared/sh')

const ROOT = path.resolve(__dirname, '../..')
const CONTENT = /^content\/(blog|projects|releases)\//
const TOP = /^(app|components|lib|data|content|scripts|docs|public|\.cursor|\.claude|\.github)\//
const ROOT_FILE = /^[A-Za-z_.-]+\.(md|json|mjs|js|ts|yml|yaml)$/
// Paths that are meant to be missing: git-ignored outputs and placeholders.
const IGNORED = /(^|\/)(\.cache|archive|out|node_modules)(\/|$)|<|\*|\{|\.\.\.|…/

/** Docs every agent session loads whole, with their size limit in bytes: detail belongs in a doc they point to. */
const SIZE_LIMITS = { 'AGENTS.md': 9 * 1024 }

const git = (args) => gitRaw(...args).trim()
const exists = (rel) => fs.existsSync(path.join(ROOT, rel))

const docs = git(['ls-files', '*.md', '*.mdc'])
  .split('\n')
  .filter((f) => f && !CONTENT.test(f))

const tracked = git(['ls-files']).split('\n')
const ignored = (rel) => {
  try {
    gitRaw('check-ignore', '-q', '--no-index', rel)
    return true
  } catch {
    return false
  }
}

/**
 * A named path is fine when it exists from the root or the doc's folder, is git-ignored on purpose,
 * or (a bare or partial name written next to its folder, like `cli.js` in a table of `_shared/`)
 * some tracked file ends with it.
 */
const resolves = (p, dir) =>
  exists(p) || exists(path.join(dir, p)) || ignored(p) || tracked.some((f) => f.endsWith(`/${p.replace(/\/$/, '')}`) || f.startsWith(`${dir}/`) && f.includes(`/${p}`))

const scripts = new Set(Object.keys(require(path.join(ROOT, 'package.json')).scripts))

/** Repo paths a doc names in backticks, with `:line` / `#anchor` / trailing punctuation removed. */
function namedPaths(text) {
  const out = new Set()
  for (const [, raw] of text.matchAll(/`([^`\s]+)`/g)) {
    const p = raw.replace(/[#:].*$/, '').replace(/[),.;]+$/, '').replace(/^\.\//, '')
    if (IGNORED.test(p)) continue
    if (TOP.test(p) || ROOT_FILE.test(p) || /^[\w.-]+\/[\w./-]+\.\w+$/.test(p)) out.add(p)
  }
  return [...out]
}

function check(doc) {
  const text = fs.readFileSync(path.join(ROOT, doc), 'utf8')
  const dir = path.dirname(doc)
  const problems = []
  const skip = new Set([...text.matchAll(/<!-- docs-check: ignore ([^>]*?) -->/g)].flatMap((m) => m[1].split(/\s+/)))
  const history = text.includes('<!-- docs-check: history -->')

  for (const p of history ? [] : namedPaths(text)) {
    if (!skip.has(p) && !resolves(p, dir)) problems.push(`missing path \`${p}\``)
  }
  for (const [, name] of text.matchAll(/npm run ([\w:-]*\w)\b(?!:)/g)) {
    if (!scripts.has(name)) problems.push(`unknown script \`npm run ${name}\``)
  }
  for (const [, href] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#|\/|\$)/.test(href)) continue
    const target = path.join(dir, decodeURI(href.replace(/#.*$/, '')))
    if (!IGNORED.test(target) && !exists(target)) problems.push(`broken link (${href})`)
  }

  const size = Buffer.byteLength(text)
  if (size > SIZE_LIMITS[doc]) problems.push(`${size} bytes, over its ${SIZE_LIMITS[doc]} limit: move detail to its home doc and link to it`)

  const result = { doc, problems: [...new Set(problems)] }
  if (flag('--stale')) {
    const since = git(['log', '-1', '--format=%cI', '--', doc])
    const named = namedPaths(text).filter(exists)
    result.updated = since.slice(0, 10)
    result.changesSince = changesSince(since, named)
  }
  return result
}

/** Commits touching `paths` since `since` (ISO), merges left out. */
const changesSince = (since, paths) =>
  paths.length ? Number(git(['rev-list', '--count', '--no-merges', `--since=${since}`, 'HEAD', '--', ...paths])) : 0

const lastChange = (paths) =>
  paths.map((p) => git(['log', '-1', '--format=%cI', '--', p])).sort().pop() || ''

function checkSiteContent() {
  const { entries, dated } = require(path.join(ROOT, 'docs/site-content.json'))
  return [...entries, ...dated].map((e) => {
    const missing = [...e.sources, ...(e.truth || [])].filter((p) => !exists(p)).map((p) => `missing path \`${p}\``)
    const result = { doc: `docs/site-content.json → ${e.id}`, where: e.where, problems: missing }
    if (flag('--stale') && e.kind === 'live' && !missing.length) {
      const since = lastChange(e.sources)
      result.updated = since.slice(0, 10)
      result.changesSince = changesSince(since, e.truth)
    }
    return result
  })
}

/** Dated site content whose review date has passed. */
function overdue() {
  const { dated } = require(path.join(ROOT, 'docs/site-content.json'))
  const today = new Date().toISOString().slice(0, 10)
  return dated.filter((e) => e.reviewAfter < today)
}

const results = docs.map(check)
const site = checkSiteContent()
const broken = [...results, ...site].filter((r) => r.problems.length)
const due = overdue()

if (flag('--json')) {
  console.log(JSON.stringify({ docs: results, site, due }, null, 2))
} else {
  for (const r of broken) console.log(`${r.doc}\n${r.problems.map((p) => `  - ${p}`).join('\n')}`)
  if (flag('--stale')) {
    console.log('\nChanges to named files since each doc was last edited (most first):')
    for (const r of [...results].sort((a, b) => (b.changesSince || 0) - (a.changesSince || 0)).filter((r) => r.changesSince)) {
      console.log(`  ${String(r.changesSince).padStart(4)}  ${r.updated}  ${r.doc}`)
    }
  }
  if (flag('--stale')) {
    console.log('\nSite content: changes to what it describes since it was last edited (most first):')
    for (const r of [...site].sort((a, b) => (b.changesSince || 0) - (a.changesSince || 0)).filter((r) => r.changesSince)) {
      console.log(`  ${String(r.changesSince).padStart(4)}  ${r.updated}  ${r.doc.split('→ ')[1]}  (${r.where})`)
    }
  }
  // In CI the prefix shows the line as a warning on the pull request.
  const warn = process.env.GITHUB_ACTIONS ? '::warning file=docs/site-content.json::' : ''
  for (const e of due) console.log(`${warn}Review ${e.id} (${e.where}), due after ${e.reviewAfter}: ${e.what}`)
  const total = broken.reduce((n, r) => n + r.problems.length, 0)
  console.log(`\n${docs.length} docs and ${site.length} site-content entries checked, ${total} problem(s) in ${broken.length} doc(s).`)
}
process.exitCode = broken.length ? 1 : 0
