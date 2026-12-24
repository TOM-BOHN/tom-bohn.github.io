/** Project page helpers: addresses, figure hosts, cards, and figure markup (added after the sanitizer, so it must escape). */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  figureHtml,
  githubRepoUrl,
  insertFigures,
  isFigureHost,
  isProjectStatus,
  projectPath,
  projectSlugFromPath,
  repoSlugFromUrl,
  stackKeywords,
  toProjectCard,
  type ProjectFigure,
  type ProjectPage,
} from '../projectModel'

const figure: ProjectFigure = { id: 'one', src: 'https://res.cloudinary.com/a.png', alt: 'A chart', credit: 'Trailhead' }
const page: ProjectPage = {
  slug: 'demo', title: 'Demo', summary: 'A demo', theme: 'x', status: 'active', stack: [], links: [], related: [], figures: [], archive: [], contentHtml: '',
}

it('page and repository addresses round-trip, and refuse anything else', () => {
  assert.equal(projectSlugFromPath(projectPath('demo')), 'demo')
  for (const href of ['/projects/', '/projects/a/b/', '/blog/demo/', 'https://x.com/projects/demo/']) {
    assert.equal(projectSlugFromPath(href), undefined, href)
  }
  assert.equal(repoSlugFromUrl(`${githubRepoUrl('me/repo')}/`), 'me/repo')
  assert.equal(repoSlugFromUrl('https://github.com.evil.example/me/repo'), undefined)
})

it('figures embed only over https from a listed host', () => {
  assert.equal(isFigureHost(figure.src), true)
  for (const url of ['http://res.cloudinary.com/a.png', 'https://res.cloudinary.com.evil.example/a.png', 'https://evil.example/', '/a.png', '']) {
    assert.equal(isFigureHost(url), false, url)
  }
})

it('knows the statuses', () => {
  assert.equal(isProjectStatus('shipped'), true)
  assert.equal(isProjectStatus('Shipped'), false)
  assert.equal(isProjectStatus(undefined), false)
})

it('stack keywords need two pages, most used first, then by name', () => {
  const pages = [{ stack: ['SQL', 'dbt', 'R'] }, { stack: ['SQL', 'dbt'] }, { stack: ['SQL', 'Apex'] }, { stack: ['Apex'] }]
  assert.deepEqual(stackKeywords(pages), [['SQL', 3], ['Apex', 2], ['dbt', 2]])
})

it("a card's timeline weight is the page's, else its theme's, else minor", () => {
  assert.equal(toProjectCard({ ...page, timeline: 'minor' }, 'major').tier, 'minor')
  assert.equal(toProjectCard(page, 'major').tier, 'major')
  assert.equal(toProjectCard(page).tier, 'minor')
})

describe('figure markup', () => {
  it('escapes every field', () => {
    const nasty = '"><script>alert(1)</script>'
    const html = figureHtml({ id: 'x', src: nasty, alt: nasty, caption: nasty, credit: nasty, source: nasty, archived: nasty })
    assert.ok(!html.includes('<script') && !html.includes('""'), html)
  })

  it('replaces known placeholders and drops unknown ones', () => {
    const html = insertFigures('<p>{{figure:one}}</p><p>{{figure:gone}}</p><p>text</p>', [figure])
    assert.equal(html.match(/<figure/g)?.length, 1)
    assert.ok(html.endsWith('</figure><p>text</p>') && !html.includes('{{'))
  })
})
