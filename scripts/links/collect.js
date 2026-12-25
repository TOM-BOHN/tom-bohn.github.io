'use strict'

/**
 * Every outside address the site's content names, with where it's used:
 * project pages, posts, and the Links, Hub, Learning and podcast data. A new
 * content file goes in `sources`; a new field needs nothing.
 */

const fs = require('fs')
const matter = require('gray-matter')
const { fromRoot, readJson } = require('../_shared/fs-json')
const { readPages } = require('../projects/_pages')

const DATA_FILES = ['data/links.json', 'data/hub/hub.json', 'data/learning/learning.json', 'data/podcasts.json']
const POSTS_DIR = 'content/blog'

const isWeb = (value) => typeof value === 'string' && /^https?:\/\//.test(value)
/** Saved copies are what we suggest when a source dies, so they aren't checked themselves. */
const isArchive = (url) => new URL(url).hostname === 'web.archive.org'

/**
 * The addresses anywhere inside `value`: { url, label, archived, image }.
 * `archived` is the saved copy recorded beside it; `image` marks a figure's
 * `src`, which has to answer with a picture.
 */
function linksIn(value) {
  if (!value || typeof value !== 'object') return []
  const label = value.label || value.title || value.name || value.caption || value.alt
  return Object.entries(value).flatMap(([key, item]) => {
    if (!isWeb(item)) return linksIn(item)
    if (isArchive(item)) return []
    return [{ url: item, label, archived: value.archived, image: key === 'src' }]
  })
}

/** The addresses a Markdown body links to or shows. */
const linksInMarkdown = (body) =>
  [...body.matchAll(/(!?)\[([^\]]*)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)/g)]
    .map(([, bang, label, url]) => ({ url, label, image: bang === '!' }))
    .filter(({ url }) => !isArchive(url))

function sources() {
  const posts = fs
    .readdirSync(fromRoot(POSTS_DIR))
    .filter((name) => name.endsWith('.md'))
    .map((name) => ({ file: `${POSTS_DIR}/${name}`, ...matter(fs.readFileSync(fromRoot(POSTS_DIR, name), 'utf8')) }))
  const pages = readPages().map((page) => ({ ...page, file: `content/projects/${page.slug}.md` }))
  return [
    ...[...pages, ...posts].map(({ file, data, content }) => ({ file, links: [...linksIn(data), ...linksInMarkdown(content)] })),
    ...DATA_FILES.map((file) => ({ file, links: linksIn(readJson(fromRoot(file))) })),
  ]
}

/** One entry per address, without its #fragment: { url, label, archived, image, files }. */
function collectLinks(from = sources()) {
  const byUrl = new Map()
  for (const { file, links } of from)
    for (const link of links) {
      const url = link.url.split('#')[0]
      const known = byUrl.get(url)
      if (!known) byUrl.set(url, { ...link, url, files: [file] })
      else {
        if (!known.files.includes(file)) known.files.push(file)
        known.archived ||= link.archived
        known.image ||= link.image
      }
    }
  return [...byUrl.values()]
}

module.exports = { collectLinks, linksIn, linksInMarkdown }
