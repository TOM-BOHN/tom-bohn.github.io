import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { collectLinks, linksIn, linksInMarkdown } from '../../scripts/links/collect.js'
import { confirm, isConfirmed } from '../../scripts/links/confirmed.js'
import { askAll, judge } from '../../scripts/links/request.js'
import { reportFor } from '../../scripts/links/report.js'

test('links are found at any depth, with their label and saved copy', () => {
  const archived = 'https://web.archive.org/web/2026/https://a.test/'
  assert.deepEqual(linksIn({ links: [{ label: 'A', url: 'https://a.test/', archived }], path: '/blog/' }), [
    { url: 'https://a.test/', label: 'A', archived, image: false },
  ])
  assert.equal(linksIn({ src: 'https://a.test/x.png' })[0].image, true)
})

test('Markdown links keep brackets in the address and skip on-site ones', () => {
  const found = linksInMarkdown('[a](https://a.test/x_(y)) [b](/blog/) ![c](https://a.test/c.png)')
  assert.deepEqual(found.map(({ url, image }) => [url, image]), [
    ['https://a.test/x_(y)', false],
    ['https://a.test/c.png', true],
  ])
})

test('an address used twice is asked once, and names both files', () => {
  const [link, ...rest] = collectLinks([
    { file: 'one.md', links: [{ url: 'https://a.test/#top' }] },
    { file: 'two.md', links: [{ url: 'https://a.test/' }] },
  ])
  assert.equal(rest.length, 0)
  assert.deepEqual(link.files, ['one.md', 'two.md'])
})

test('the site content has links to check, figures included', () => {
  const links = collectLinks()
  assert.ok(links.length > 100)
  assert.ok(links.some(({ image }) => image))
})

test('a refusal or a timeout is not a broken link', () => {
  for (const answer of [{ status: 403 }, { status: 429 }, { status: 999 }, { code: 'TimeoutError' }]) assert.equal(judge(answer).state, 'unsure')
  for (const answer of [{ status: 404 }, { status: 410 }, { status: 500 }, { code: 'ENOTFOUND' }]) assert.equal(judge(answer).state, 'broken')
  assert.equal(judge({ status: 200, type: 'text/html' }).state, 'ok')
  assert.equal(judge({ status: 200, type: 'text/html' }, { image: true }).state, 'broken')
  assert.equal(judge({ status: 200, type: 'application/octet-stream' }, { image: true }).state, 'ok')
})

test('a dead link reaches the report with where it is and its saved copy', async () => {
  const server = createServer((request, response) => {
    response.statusCode = request.url === '/gone' ? 404 : 200
    response.end()
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  const results = await askAll([
    { url: `${origin}/gone`, label: 'Gone', archived: 'https://web.archive.org/x', files: ['page.md'] },
    { url: `${origin}/here`, label: 'Here', files: ['page.md'] },
  ])
  server.close()
  const broken = results.filter(({ state }) => state === 'broken')
  assert.deepEqual(broken.map(({ label }) => label), ['Gone'])
  const report = reportFor(broken, [{ url: 'https://walled.test/', label: 'Walled', reason: 'HTTP 403', files: ['page.md'] }])
  for (const text of ['HTTP 404', `${origin}/gone`, '`page.md`', 'https://web.archive.org/x', '### Open these by hand\n\n- [ ] **Walled**']) assert.ok(report.includes(text))
})

test('a link opened by hand is due again after 90 days', () => {
  const confirmed = { 'https://a.test/': '2026-01-01' }
  assert.equal(isConfirmed('https://a.test/', confirmed, Date.parse('2026-03-01')), true)
  assert.equal(isConfirmed('https://a.test/', confirmed, Date.parse('2026-05-01')), false)
  assert.equal(isConfirmed('https://b.test/', confirmed, Date.parse('2026-03-01')), false)
})

test('confirming dates the links named and drops ones the site no longer uses', () => {
  const before = { 'https://a.test/': '2026-01-01', 'https://gone.test/': '2026-01-01' }
  const after = confirm(before, ['https://a.test/', 'https://b.test/x', 'https://c.test/'], ['b.test'], '2026-02-02')
  assert.deepEqual(after, { 'https://a.test/': '2026-01-01', 'https://b.test/x': '2026-02-02' })
})
