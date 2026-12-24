/** Every content file loads through its own loader, and a bad one is named. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'
import { getBlogPosts } from '../blog'
import { listMarkdownSlugs, repoPath, resolveContentFile } from '../content'
import { getHubSections, getLearningData } from '../hub'
import { getLinkSections } from '../links'
import { getProjectPages } from '../projectPages'
import { getProjects } from '../projects'
import { projectSlugFromPath } from '../projectModel'

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
const CONTENT_DATE = /^\d{4}(-\d{2}){0,2}$/
const slugs = (folder: string) => listMarkdownSlugs(repoPath(folder)).sort()
const isPublicFile = (src: string) => fs.existsSync(repoPath('public', src))

function assertUnique(ids: string[], where: string) {
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], `repeated ids in ${where}`)
}

describe('content files', () => {
  it('blog posts have what their page needs', () => {
    const posts = getBlogPosts()
    assert.deepEqual(posts.map((post) => post.slug).sort(), slugs('content/blog'))
    for (const post of posts) {
      const file = `content/blog/${post.slug}.md`
      assert.match(post.date, ISO_DAY, `${file}: date`)
      assert.ok(post.title && post.excerpt && post.content, `${file}: title, excerpt and body`)
      if (post.heroImage?.startsWith('/')) assert.ok(isPublicFile(post.heroImage), `${file}: heroImage ${post.heroImage}`)
    }
  })

  it('project pages have what their page needs', () => {
    const pages = getProjectPages()
    const known = new Set(pages.map((page) => page.slug))
    const themes = new Set(getProjects().themes.map((theme) => theme.id))
    assert.ok(pages.length > 0)
    for (const page of pages) {
      const file = `content/projects/${page.slug}.md`
      assert.ok(page.summary && page.contentHtml, `${file}: summary and body`)
      assert.ok(themes.has(page.theme), `${file}: unknown theme "${page.theme}"`)
      for (const date of [page.start, page.end]) if (date) assert.match(date, CONTENT_DATE, `${file}: date`)
      if (page.hero?.src.startsWith('/')) assert.ok(isPublicFile(page.hero.src), `${file}: hero ${page.hero.src}`)
      assert.ok(!page.contentHtml.includes('{{'), `${file}: unfilled placeholder`)
      for (const { href } of page.related) {
        const slug = projectSlugFromPath(href)
        if (slug) assert.ok(known.has(slug), `${file}: related page ${href} does not exist`)
      }
    }
  })

  it('themes point at pages that exist', () => {
    const known = new Set(slugs('content/projects'))
    const { themes } = getProjects()
    assertUnique(themes.map((theme) => theme.id), 'data/projects.json')
    for (const { project, id } of themes.flatMap((theme) => theme.artifacts)) {
      if (project) assert.ok(known.has(project), `data/projects.json: artifact ${id} names a missing page "${project}"`)
    }
  })

  it('links, hub and learning entries are complete, with ids that do not repeat', () => {
    for (const [file, sections] of [['data/links.json', getLinkSections()], ['data/hub/hub.json', getHubSections()]] as const) {
      assert.ok(sections.length > 0, file)
      const links = sections.flatMap((section) => section.links ?? [])
      assertUnique(links.map((link) => link.id), file)
      for (const link of links) assert.match(link.url ?? '', /^(https?:|mailto:|\/)/, `${file}: ${link.id} ${link.title}`)
    }
    const { accomplished, planning } = getLearningData()
    assertUnique([...accomplished, ...planning].map(({ id }) => id), 'data/learning/learning.json')
    for (const { src, alt } of accomplished.flatMap((group) => group.badgeImages)) {
      assert.ok(alt, `data/learning/learning.json: ${src} needs alt text`)
      if (src.startsWith('/')) assert.ok(isPublicFile(src), `data/learning/learning.json: missing ${src}`)
    }
  })
})

it('a slug cannot reach outside its folder', () => {
  const folder = repoPath('content/blog')
  for (const slug of ['../projects/covid-19', '..', '', 'README', 'a/b']) assert.equal(resolveContentFile(folder, slug), null, slug)
})
