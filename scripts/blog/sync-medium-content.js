#!/usr/bin/env node

/**
 * Sync Medium posts into content/blog/*.md as structured summaries.
 *
 * Each synced post keeps Medium's structure (section headings, lists,
 * emphasis, links, figures) instead of flattening it to plain paragraphs,
 * and ends on a whole section or paragraph rather than mid-sentence.
 * Images are downloaded into public/images/blog/<slug>/ so the site never
 * hot-links Medium's CDN (the CSP only allows same-origin images, and the
 * local copy survives if the Medium post changes or disappears).
 *
 * Frontmatter written per post:
 *   title, subtitle, dek, date, excerpt, mediumUrl, heroImage, heroAlt,
 *   tags, readingTime (full article), moreSections, source: medium, pinned
 *
 * `pinned: [title, excerpt]` keeps hand-edited fields across re-syncs.
 *
 * Env:
 *   MEDIUM_PROFILE, MEDIUM_FEED_URL, MEDIUM_PROFILE_URL
 *   MEDIUM_FEED_FILE=path.xml   read the feed from disk (offline / tests)
 *   MEDIUM_BLOG_BODY_MAX=3200    summary budget in characters of text
 *   MEDIUM_INLINE_IMAGE_MAX=2    figures kept in the summary body (besides hero)
 *   MEDIUM_DOWNLOAD_IMAGES=false skip image downloads (keeps remote URLs out)
 *   MEDIUM_ADOPT_MANUAL=true     also convert hand-written posts that share a
 *                                Medium URL (their title/excerpt get pinned)
 *   MEDIUM_HOMEPAGE_LIMIT=3
 */

const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const matter = require('gray-matter')
const { htmlToBlocks } = require('./medium-html')
const {
  decodeHtmlEntities,
  normalizeWhitespace,
  looseKey,
  truncateAtSentence,
  countWords,
} = require('./text')
// Shared with lib/blogModel.ts (reading speed, "Title: subtitle" separator).
const BLOG_VOCAB = require('../../lib/blogVocab.json')

const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..')
const BLOG_CONTENT_DIR = path.join(WORKSPACE_ROOT, 'content', 'blog')
const BLOG_IMAGE_DIR = path.join(WORKSPACE_ROOT, 'public', 'images', 'blog')
const HOMEPAGE_DATA_FILE = path.join(WORKSPACE_ROOT, 'data', 'medium-homepage.json')
// Marker used by the previous version of this script; still recognized so
// older auto-synced files keep refreshing.
const LEGACY_AUTO_SYNC_MARKER =
  'This post is synced automatically from Medium to keep this website blog index up to date.'

const MEDIUM_PROFILE = process.env.MEDIUM_PROFILE || 'ThomasLBohn'
const MEDIUM_FEED_URL = process.env.MEDIUM_FEED_URL || `https://medium.com/feed/@${MEDIUM_PROFILE}`
const MEDIUM_PROFILE_URL = process.env.MEDIUM_PROFILE_URL || `https://medium.com/@${MEDIUM_PROFILE}`
const MEDIUM_FEED_FILE = process.env.MEDIUM_FEED_FILE || ''
const HOMEPAGE_ARTICLE_LIMIT = Number(process.env.MEDIUM_HOMEPAGE_LIMIT || 3)
const EXCERPT_CHAR_LIMIT = Number(process.env.MEDIUM_EXCERPT_MAX || 300)
const BLOG_BODY_CHAR_LIMIT = Number(process.env.MEDIUM_BLOG_BODY_MAX || 3200)
const INLINE_IMAGE_LIMIT = Number(process.env.MEDIUM_INLINE_IMAGE_MAX || 2)
const DOWNLOAD_IMAGES = process.env.MEDIUM_DOWNLOAD_IMAGES !== 'false'
const ADOPT_MANUAL = process.env.MEDIUM_ADOPT_MANUAL === 'true'
const WORDS_PER_MINUTE = BLOG_VOCAB.wordsPerMinute
const TITLE_SEPARATOR = BLOG_VOCAB.titleSeparator

// Topic tags shown on the blog index. Keep these aligned with the subjects
// the site already talks about (About page, Projects themes).
const TOPICS = [
  { tag: 'Data Products', terms: ['data product'] },
  { tag: 'Data Governance', terms: ['data governance', 'governance', 'data steward', 'compliance'] },
  { tag: 'Leadership', terms: ['leadership', 'engineering management', 'operating model', 'culture'] },
  { tag: 'Technical Writing', terms: ['technical writing', 'documentation', 'writer'] },
  { tag: 'AI & Agents', terms: ['agentic', 'ai agent', 'agents', 'llm', 'cursor'] },
  { tag: 'Frameworks', terms: ['framework'] },
  { tag: 'Career', terms: ['my career', 'my background', 'career'] },
]
const MAX_TAGS = 3

const RELEVANCE_KEYWORDS = [
  { keyword: 'leadership', weight: 24 },
  { keyword: 'engineering', weight: 18 },
  { keyword: 'management', weight: 18 },
  { keyword: 'product', weight: 14 },
  { keyword: 'architecture', weight: 12 },
  { keyword: 'ai', weight: 10 },
  { keyword: 'framework', weight: 8 },
  { keyword: 'data', weight: 8 },
  { keyword: 'governance', weight: 8 },
]

const LOW_VALUE_PHRASES = [
  'already have an account',
  'sign up for',
  'discover more from medium',
  'read more from',
  'member-only story',
  'follow me on',
  'thanks for reading',
]

const SUMMARY_SECTION_NAMES = ['executive summary', 'summary', 'tl dr', 'tldr', 'overview', 'introduction']
// Back-matter headings that aren't worth listing as "more in the full article".
const OUTLINE_SKIP = ['references', 'sources', 'further reading', 'about the author', 'acknowledgements', 'acknowledgments']

// ---------------------------------------------------------------------------
// Feed parsing
// ---------------------------------------------------------------------------

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function stripCdata(value) {
  const cdataMatch = value.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/)
  return cdataMatch ? cdataMatch[1] : value
}

function extractTagValues(xmlChunk, tagName) {
  const pattern = new RegExp(
    `<${escapeRegExp(tagName)}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapeRegExp(tagName)}>`,
    'gi'
  )
  return [...xmlChunk.matchAll(pattern)].map((m) => stripCdata(m[1].trim()).trim())
}

function extractTagValue(xmlChunk, tagName) {
  return extractTagValues(xmlChunk, tagName)[0] || ''
}

function canonicalizeMediumUrl(urlValue) {
  if (!urlValue) return ''
  try {
    const parsed = new URL(urlValue)
    parsed.search = ''
    parsed.hash = ''
    return parsed.toString().replace(/\/$/, '')
  } catch {
    return String(urlValue).trim().replace(/[#?].*$/, '').replace(/\/$/, '')
  }
}

function parseMediumFeed(xmlText) {
  const items = []
  for (const match of xmlText.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const itemXml = match[1]
    const title = normalizeWhitespace(decodeHtmlEntities(extractTagValue(itemXml, 'title')))
    const url = canonicalizeMediumUrl(decodeHtmlEntities(extractTagValue(itemXml, 'link')))
    const html = extractTagValue(itemXml, 'content:encoded') || extractTagValue(itemXml, 'description')
    const categories = extractTagValues(itemXml, 'category').map((c) => decodeHtmlEntities(c))
    if (title && url) {
      items.push({
        title,
        url,
        publishedAt: extractTagValue(itemXml, 'pubDate') || new Date().toUTCString(),
        html,
        categories,
      })
    }
  }
  return items
}

// ---------------------------------------------------------------------------
// Article shaping
// ---------------------------------------------------------------------------

function formatDate(dateValue) {
  const parsed = new Date(dateValue)
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString().slice(0, 10)
    : parsed.toISOString().slice(0, 10)
}

/**
 * "Title: subtitle" → { title, subtitle } for frontmatter. The site's reader is
 * splitTitle in lib/blogModel.ts; this one keeps the subtitle's case as written
 * (the site shows a frontmatter subtitle verbatim).
 */
function splitTitle(fullTitle) {
  const index = fullTitle.indexOf(TITLE_SEPARATOR)
  if (index < 0) return { title: fullTitle, subtitle: '' }
  return { title: fullTitle.slice(0, index).trim(), subtitle: fullTitle.slice(index + TITLE_SEPARATOR.length).trim() }
}

/** Frontmatter { title, subtitle } → "Title: subtitle" (fullPostTitle in lib/blogModel.ts). */
function joinTitle({ title, subtitle }) {
  return [title, subtitle].filter(Boolean).join(TITLE_SEPARATOR)
}

function isLowValue(block) {
  const lower = (block.text || '').toLowerCase()
  return LOW_VALUE_PHRASES.some((phrase) => lower.includes(phrase))
}

/** Group blocks into sections that each start with a level-2 heading. */
function toSections(blocks) {
  const sections = [{ heading: null, blocks: [] }]
  for (const block of blocks) {
    if (block.type === 'heading' && block.level === 2) {
      sections.push({ heading: block, blocks: [] })
    } else {
      sections[sections.length - 1].blocks.push(block)
    }
  }
  return sections.filter((section) => section.heading || section.blocks.length > 0)
}

function sectionTextLength(section) {
  return section.blocks.reduce((sum, block) => sum + (block.text || '').length, 0)
}

function classifyTopics(title, bodyText, categories) {
  const haystackTitle = ` ${title.toLowerCase()} `
  const haystackBody = ` ${bodyText.toLowerCase()} `
  const scored = TOPICS.map(({ tag, terms }) => {
    let score = 0
    for (const term of terms) {
      const pattern = new RegExp(`\\b${escapeRegExp(term)}`, 'g')
      score += (haystackTitle.match(pattern) || []).length * 6
      score += (haystackBody.match(pattern) || []).length
    }
    if (categories.some((c) => looseKey(c) === looseKey(tag))) score += 10
    return { tag, score }
  })
  return scored
    .filter((t) => t.score >= 4)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_TAGS)
    .map((t) => t.tag)
}

/**
 * Turn a feed item into the pieces of a summary post. Pure: image URLs are
 * still remote here; `localizeImages` rewrites them afterwards.
 */
function shapeArticle(item) {
  let blocks = htmlToBlocks(item.html).filter((block) => !isLowValue(block))
  const allText = blocks.map((block) => block.text || '').join(' ')

  // 1. Medium repeats the title (often with a subtitle) as the first heading.
  let fullTitle = item.title
  const first = blocks[0]
  if (first && first.type === 'heading' && looseKey(first.text).startsWith(looseKey(item.title))) {
    fullTitle = first.text.replace(/\s+/g, ' ').trim()
    blocks = blocks.slice(1)
  }

  // 2. An all-italic first paragraph is the article's dek (standfirst).
  let dek = ''
  if (blocks[0] && blocks[0].type === 'paragraph' && blocks[0].onlyEmphasis) {
    dek = normalizeWhitespace(blocks[0].text)
    blocks = blocks.slice(1)
  }

  // 3. Hero image: the first figure anywhere in the article.
  const heroBlock = blocks.find((block) => block.type === 'image')

  // 4. Pick whole sections until the budget is spent.
  const sections = toSections(blocks)
  const chosen = []
  let used = 0
  let images = 0

  const pushBlock = (block, into) => {
    if (block.type === 'image') {
      if (block === heroBlock || images >= INLINE_IMAGE_LIMIT) return
      images += 1
    }
    into.push(block)
  }

  for (let i = 0; i < sections.length; i += 1) {
    const section = sections[i]
    const length = sectionTextLength(section)
    const isFirstContent = chosen.length === 0
    const isSummaryLike =
      section.heading && SUMMARY_SECTION_NAMES.includes(looseKey(section.heading.text))

    if (!isFirstContent && used + length > BLOG_BODY_CHAR_LIMIT) break

    const out = { heading: section.heading, blocks: [] }
    for (const block of section.blocks) {
      const blockLength = (block.text || '').length
      // Inside an oversized first section, stop at a paragraph boundary.
      if (
        isFirstContent &&
        !isSummaryLike &&
        out.blocks.some((b) => b.type !== 'image') &&
        used + blockLength > BLOG_BODY_CHAR_LIMIT
      ) {
        break
      }
      pushBlock(block, out.blocks)
      used += blockLength
    }
    chosen.push(out)
    // A preamble on its own is too thin; always include the first headed section.
    if (!section.heading) continue
    if (used >= BLOG_BODY_CHAR_LIMIT) break
  }

  const chosenHeadings = new Set(chosen.map((s) => s.heading).filter(Boolean))
  const moreSections = sections
    .filter((s) => s.heading && !chosenHeadings.has(s.heading) && !OUTLINE_SKIP.includes(looseKey(s.heading.text)))
    .map((s) => s.heading.text)

  // 5. Excerpt: the dek, else the first real paragraph, cut at a sentence.
  const firstParagraph = chosen
    .flatMap((s) => s.blocks)
    .find((b) => b.type === 'paragraph' && (b.text || '').length > 60)
  const excerpt = truncateAtSentence(dek || (firstParagraph && firstParagraph.text) || item.title, EXCERPT_CHAR_LIMIT)

  const words = countWords(allText)

  return {
    fullTitle,
    dek,
    heroBlock,
    sections: chosen,
    moreSections,
    excerpt,
    readingTime: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    tags: classifyTopics(fullTitle, allText, item.categories || []),
  }
}

function renderBody(sections, mediumUrl, title = '') {
  const parts = []
  for (const section of sections) {
    if (section.heading) parts.push(`## ${section.heading.markdown}`)
    for (const block of section.blocks) {
      if (block.type === 'heading') {
        parts.push(`### ${block.markdown}`)
      } else if (block.type === 'image') {
        const alt = block.alt || block.caption || (section.heading ? `Figure: ${section.heading.text}` : `Figure from ${title}`)
        parts.push(`![${alt.replace(/[[\]]/g, '')}](${block.src})`)
        if (block.caption) parts.push(`*${block.caption}*`)
      } else {
        parts.push(block.markdown)
      }
    }
  }
  parts.push(`*This is a summary. [Read the full article on Medium](${mediumUrl}).*`)
  return `${parts.join('\n\n')}\n`
}

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

const EXTENSION_BY_TYPE = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
}

async function downloadImage(src, slug) {
  const hash = crypto.createHash('sha1').update(src).digest('hex').slice(0, 10)
  const dir = path.join(BLOG_IMAGE_DIR, slug)
  const existing = fs.existsSync(dir) ? fs.readdirSync(dir).find((name) => name.startsWith(hash)) : null
  if (existing) return `/images/blog/${slug}/${existing}`

  const response = await fetch(src, { headers: { 'user-agent': 'site-medium-sync' } })
  if (!response.ok) throw new Error(`${response.status} for ${src}`)
  const type = (response.headers.get('content-type') || '').split(';')[0].trim()
  const ext = EXTENSION_BY_TYPE[type] || path.extname(new URL(src).pathname).slice(1) || 'img'
  const bytes = Buffer.from(await response.arrayBuffer())
  fs.mkdirSync(dir, { recursive: true })
  const fileName = `${hash}.${ext}`
  fs.writeFileSync(path.join(dir, fileName), bytes)
  return `/images/blog/${slug}/${fileName}`
}

/** Rewrite every image block to a local copy; drop ones that fail. */
async function localizeImages(shaped, slug) {
  if (!DOWNLOAD_IMAGES) {
    shaped.heroBlock = undefined
    for (const section of shaped.sections) {
      section.blocks = section.blocks.filter((b) => b.type !== 'image')
    }
    return
  }

  const localize = async (block) => {
    try {
      block.src = await downloadImage(block.src, slug)
      return true
    } catch (error) {
      console.warn(`  ! image skipped (${error.message})`)
      return false
    }
  }

  if (shaped.heroBlock && !(await localize(shaped.heroBlock))) shaped.heroBlock = undefined
  for (const section of shaped.sections) {
    const kept = []
    for (const block of section.blocks) {
      if (block.type !== 'image' || (await localize(block))) kept.push(block)
    }
    section.blocks = kept
  }
}

// ---------------------------------------------------------------------------
// Existing posts
// ---------------------------------------------------------------------------

function readExistingBlogPosts() {
  const posts = []
  if (fs.existsSync(BLOG_CONTENT_DIR)) {
    for (const fileName of fs.readdirSync(BLOG_CONTENT_DIR).filter((n) => n.endsWith('.md'))) {
      const filePath = path.join(BLOG_CONTENT_DIR, fileName)
      const raw = fs.readFileSync(filePath, 'utf8')
      const parsed = matter(raw)
      posts.push({
        slug: fileName.replace(/\.md$/, ''),
        filePath,
        data: parsed.data,
        title: joinTitle(parsed.data),
        excerpt: String(parsed.data.excerpt || ''),
        date: String(parsed.data.date || ''),
        mediumUrl: canonicalizeMediumUrl(parsed.data.mediumUrl),
        managed: parsed.data.source === 'medium' || raw.includes(LEGACY_AUTO_SYNC_MARKER),
      })
    }
  }
  return posts
}

function slugifyTitle(title) {
  return title
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function ensureUniqueSlug(baseSlug, knownSlugs) {
  let candidate = baseSlug || 'medium-post'
  let suffix = 2
  while (knownSlugs.has(candidate)) {
    candidate = `${baseSlug}-${suffix}`
    suffix += 1
  }
  knownSlugs.add(candidate)
  return candidate
}

async function buildPostFile(item, slug, existing) {
  const shaped = shapeArticle(item)
  await localizeImages(shaped, slug)

  const pinned = new Set(Array.isArray(existing?.data?.pinned) ? existing.data.pinned : [])
  const fullTitle = pinned.has('title')
    ? joinTitle(existing.data)
    : shaped.fullTitle
  const { title, subtitle } = splitTitle(fullTitle)

  const data = {
    title,
    ...(subtitle ? { subtitle } : {}),
    date: formatDate(item.publishedAt),
    excerpt: pinned.has('excerpt') ? existing.data.excerpt : shaped.excerpt,
    ...(shaped.dek ? { dek: shaped.dek } : {}),
    mediumUrl: item.url,
    ...(shaped.heroBlock
      ? { heroImage: shaped.heroBlock.src, heroAlt: shaped.heroBlock.alt || shaped.heroBlock.caption || title }
      : {}),
    tags: pinned.has('tags') ? existing.data.tags : shaped.tags,
    readingTime: shaped.readingTime,
    ...(shaped.moreSections.length ? { moreSections: shaped.moreSections } : {}),
    source: 'medium',
    ...(pinned.size ? { pinned: [...pinned] } : {}),
  }

  return { markdown: matter.stringify(renderBody(shaped.sections, item.url, title), data), data }
}

// ---------------------------------------------------------------------------
// Homepage selection
// ---------------------------------------------------------------------------

function scoreArticle(post) {
  const now = Date.now()
  const published = new Date(post.date)
  const publishedTime = Number.isNaN(published.getTime()) ? now : published.getTime()
  const daysOld = Math.max(0, (now - publishedTime) / (1000 * 60 * 60 * 24))
  const recencyScore = Math.max(0, 45 - daysOld)
  const text = `${post.title} ${post.excerpt}`.toLowerCase()

  let relevanceScore = 0
  const hits = []
  for (const { keyword, weight } of RELEVANCE_KEYWORDS) {
    if (new RegExp(`\\b${keyword}\\b`).test(text)) {
      relevanceScore += weight
      hits.push(keyword)
    }
  }

  const titleClarityScore = Math.min(12, Math.floor(post.title.length / 8))
  return {
    ...post,
    score: Number((recencyScore + relevanceScore + titleClarityScore).toFixed(2)),
    keywordHits: hits,
  }
}

function selectHomepageArticles(posts, limit) {
  return posts
    .filter((post) => post.mediumUrl)
    .map(scoreArticle)
    .sort((a, b) => b.score - a.score || new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit)
    .map((post) => ({
      title: post.title,
      url: post.mediumUrl,
      slug: post.slug,
      date: post.date,
      excerpt: post.excerpt,
      score: post.score,
      reason:
        post.keywordHits.length > 0
          ? `Recent and aligned to ${post.keywordHits.join(', ')} themes`
          : 'Recent post with strong relevance',
    }))
}

function writeHomepageData(featuredArticles) {
  const payload = {
    generatedAt: new Date().toISOString(),
    profileUrl: MEDIUM_PROFILE_URL,
    sourceFeedUrl: MEDIUM_FEED_URL,
    selectionStrategy: 'recency-plus-topic-relevance',
    featuredArticles,
  }
  fs.writeFileSync(HOMEPAGE_DATA_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function loadFeed() {
  if (MEDIUM_FEED_FILE) {
    console.log(`Reading Medium feed from file: ${MEDIUM_FEED_FILE}`)
    return fs.readFileSync(MEDIUM_FEED_FILE, 'utf8')
  }
  console.log(`Fetching Medium feed: ${MEDIUM_FEED_URL}`)
  const response = await fetch(MEDIUM_FEED_URL, {
    headers: {
      'user-agent': 'site-medium-sync',
      accept: 'application/rss+xml, application/xml, text/xml, */*',
    },
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch Medium feed (${response.status} ${response.statusText})`)
  }
  return response.text()
}

async function main() {
  const items = parseMediumFeed(await loadFeed())
  console.log(`Found ${items.length} Medium articles in feed`)

  const posts = readExistingBlogPosts()
  const byUrl = new Map(posts.filter((p) => p.mediumUrl).map((p) => [p.mediumUrl, p]))
  const knownSlugs = new Set(posts.map((p) => p.slug))
  const created = []
  const updated = []
  const skipped = []

  for (const item of items) {
    const existing = byUrl.get(item.url)

    if (existing && !existing.managed && !ADOPT_MANUAL) {
      skipped.push(existing.slug)
      continue
    }

    const slug = existing
      ? existing.slug
      : ensureUniqueSlug(slugifyTitle(item.title) || 'medium-post', knownSlugs)
    const filePath = existing ? existing.filePath : path.join(BLOG_CONTENT_DIR, `${slug}.md`)

    // Adopting a hand-written post: keep its curated title and excerpt.
    if (existing && !existing.managed) {
      existing.data.pinned = Array.from(new Set([...(existing.data.pinned || []), 'title', 'excerpt']))
    }

    console.log(`${existing ? 'Refreshing' : 'Creating'} ${slug}`)
    const { markdown, data } = await buildPostFile(item, slug, existing)
    fs.writeFileSync(filePath, markdown, 'utf8')

    const record = { slug, filePath, title: joinTitle(data), excerpt: data.excerpt, date: data.date, mediumUrl: item.url }
    if (existing) {
      Object.assign(existing, record, { managed: true })
      updated.push(slug)
    } else {
      posts.push({ ...record, managed: true, data })
      created.push(slug)
    }
  }

  const featuredArticles = selectHomepageArticles(posts, HOMEPAGE_ARTICLE_LIMIT)
  writeHomepageData(featuredArticles)

  if (created.length) console.log(`Created ${created.length}: ${created.join(', ')}`)
  if (updated.length) console.log(`Refreshed ${updated.length}: ${updated.join(', ')}`)
  if (skipped.length) {
    console.log(
      `Left ${skipped.length} hand-written post(s) alone (set MEDIUM_ADOPT_MANUAL=true to convert): ${skipped.join(', ')}`
    )
  }
  console.log('Homepage featured articles:')
  for (const article of featuredArticles) console.log(`- ${article.title} (${article.score})`)
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`Medium sync failed: ${error.message}`)
    process.exit(1)
  })
}

module.exports = { parseMediumFeed, shapeArticle, renderBody, splitTitle }
