#!/usr/bin/env node
/**
 * Hero images for project pages that don't have a real one.
 *
 *   npm run projects:heroes                 # every page
 *   npm run projects:heroes -- my-project   # one or more pages
 *
 * 1. Diagrams: each hand-drawn `content/projects/diagrams/<slug>.svg` is
 *    rendered to `public/images/projects/<slug>/diagram.png`. Point the page's
 *    `hero:` at it (with a `heroAlt` that describes the diagram). The SVG is the
 *    source of truth; edit it and rerun.
 * 2. Cards: every page with no hero at all (no `hero`, `heroFigure`, or
 *    archived image) gets a title card at `public/images/projects/cards/<slug>.png`.
 *    The site uses it as the thumbnail on /projects/ and as the share image,
 *    but doesn't show it on the page itself (it would only repeat the title).
 *    Cards for pages that have since gained a hero are deleted.
 *
 * Rendering uses sharp (librsvg), already a devDependency.
 */
const fs = require('fs')
const path = require('path')
const matter = require('gray-matter')
const sharp = require('sharp')

const ROOT = path.join(__dirname, '..', '..')
const PROJECTS_DIR = path.join(ROOT, 'content', 'projects')
const DIAGRAMS_DIR = path.join(PROJECTS_DIR, 'diagrams')
const IMAGES_DIR = path.join(ROOT, 'public', 'images', 'projects')
const CARDS_DIR = path.join(IMAGES_DIR, 'cards')

const WIDTH = 1200
const HEIGHT = 630
const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"
const MONO = "Menlo, 'SF Mono', Consolas, monospace"

// Same palette as the site's dark theme and the OG image script.
const C = {
  bg1: '#0b1220',
  bg2: '#111a2e',
  orange: '#fc7d0b',
  blue: '#5fa2ce',
  text: '#e5e7eb',
  muted: '#9ca3af',
  border: '#243049',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const STATUS = { active: 'Active', shipped: 'Shipped' }

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function month(value) {
  const m = String(value || '').match(/^(\d{4})-(\d{2})/)
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : ''
}

function period(data) {
  // Year-precision dates ('2024') read as years: "2024", "2024 – 2026", "2026 – Present".
  if (/^\d{4}$/.test(String(data.start ?? '')) || /^\d{4}$/.test(String(data.end ?? ''))) {
    const from = String(data.start).slice(0, 4)
    const to = data.end ? String(data.end).slice(0, 4) : 'Present'
    return to === from ? from : `${from} – ${to}`
  }
  const start = month(data.start)
  if (!start) return ''
  const end = data.end ? month(data.end) : 'Present'
  return end === start ? start : `${start} – ${end}`
}

/** Greedy word wrap by an estimated character width (good enough for a sans-serif title). */
function wrap(text, fontSize, maxWidth) {
  const perLine = Math.floor(maxWidth / (fontSize * 0.53))
  const lines = []
  let line = ''
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (next.length > perLine && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

/** Largest title size (72 → 44) that fits in four lines. */
function fitTitle(title) {
  for (let size = 72; size >= 44; size -= 4) {
    const lines = wrap(title, size, WIDTH - 160)
    if (lines.length <= 4) return { size, lines }
  }
  return { size: 44, lines: wrap(title, 44, WIDTH - 160).slice(0, 4) }
}

function cardSvg({ title, themeTitle, meta }) {
  const { size, lines } = fitTitle(title)
  const lineHeight = Math.round(size * 1.15)
  const blockHeight = lineHeight * lines.length
  const titleTop = 250 + (4 * 72 * 1.15 - blockHeight) / 2 - 60
  const titleLines = lines
    .map((l, i) => `<tspan x="80" y="${Math.round(titleTop + size + i * lineHeight)}">${xml(l)}</tspan>`)
    .join('')
  return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg2}"/>
    </linearGradient>
    <radialGradient id="n1" cx="10%" cy="0%" r="60%">
      <stop offset="0" stop-color="${C.orange}" stop-opacity="0.20"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="n2" cx="95%" cy="100%" r="65%">
      <stop offset="0" stop-color="${C.blue}" stop-opacity="0.18"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#n1)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#n2)"/>
  <rect x="24" y="24" width="${WIDTH - 48}" height="${HEIGHT - 48}" rx="18" fill="none" stroke="${C.border}" stroke-width="2"/>
  <text x="80" y="110" font-family="${MONO}" font-size="24" letter-spacing="3" fill="${C.orange}">⟩ PROJECTS</text>
  <text x="80" y="152" font-family="${FONT}" font-size="28" font-weight="600" fill="${C.blue}">${xml(themeTitle)}</text>
  <text font-family="${FONT}" font-size="${size}" font-weight="700" fill="${C.text}">${titleLines}</text>
  <rect x="80" y="${HEIGHT - 118}" width="64" height="6" rx="3" fill="${C.orange}"/>
  <text x="80" y="${HEIGHT - 72}" font-family="${MONO}" font-size="24" fill="${C.muted}">${xml(meta)}</text>
  <text x="${WIDTH - 80}" y="${HEIGHT - 72}" text-anchor="end" font-family="${MONO}" font-size="24" fill="${C.muted}">thomaslbohn.com</text>
</svg>`
}

function loadThemes() {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'projects.json'), 'utf8'))
  return new Map((raw.themes || []).map((t) => [t.id, t.title]))
}

function hasRealHero(slug, data) {
  if (data.hero || data.heroFigure) return true
  const manifest = path.join(IMAGES_DIR, slug, 'manifest.json')
  if (!fs.existsSync(manifest)) return false
  try {
    return (JSON.parse(fs.readFileSync(manifest, 'utf8')).assets || []).length > 0
  } catch {
    return false
  }
}

async function renderDiagram(slug) {
  const src = path.join(DIAGRAMS_DIR, `${slug}.svg`)
  if (!fs.existsSync(src)) return null
  const out = path.join(IMAGES_DIR, slug, 'diagram.png')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  await sharp(src, { density: 144 }).resize({ width: 1600, withoutEnlargement: true }).png({ palette: true, quality: 90 }).toFile(out)
  return out
}

async function main() {
  const only = process.argv.slice(2).filter((a) => !a.startsWith('-'))
  const themes = loadThemes()
  const pages = fs
    .readdirSync(PROJECTS_DIR)
    .filter((n) => n.endsWith('.md') && n.toLowerCase() !== 'readme.md')
    .map((n) => ({ slug: n.replace(/\.md$/, ''), data: matter(fs.readFileSync(path.join(PROJECTS_DIR, n), 'utf8')).data }))
    .filter((p) => !p.data.draft && (only.length === 0 || only.includes(p.slug)))

  fs.mkdirSync(CARDS_DIR, { recursive: true })
  for (const { slug, data } of pages) {
    const diagram = await renderDiagram(slug)
    if (diagram) {
      const kb = Math.round(fs.statSync(diagram).size / 1024)
      console.log(`diagram  ${slug} → ${path.relative(ROOT, diagram)} (${kb} KB)${data.hero ? '' : '  (set hero: to use it)'}`)
    }

    const card = path.join(CARDS_DIR, `${slug}.png`)
    if (hasRealHero(slug, data)) {
      if (fs.existsSync(card)) {
        fs.unlinkSync(card)
        console.log(`removed  ${slug} card (page has a hero now)`)
      }
      continue
    }
    const meta = [STATUS[data.status] || '', period(data)].filter(Boolean).join(' · ')
    const svg = cardSvg({ title: data.title || slug, themeTitle: themes.get(data.theme) || '', meta })
    await sharp(Buffer.from(svg)).png({ palette: true, quality: 90 }).toFile(card)
    console.log(`card     ${slug} → ${path.relative(ROOT, card)}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
