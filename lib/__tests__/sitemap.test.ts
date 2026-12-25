/** The sitemap lists every indexable page, once, at its canonical address. */
import assert from 'node:assert/strict'
import { it } from 'node:test'
import robots from '../../app/robots'
import sitemap from '../../app/sitemap'
import { listMarkdownSlugs } from '../content'
import { ALL_NAV_ITEMS, GREETING_PATH, isVipHref, navItems } from '../nav'
import { getProjectPages } from '../projectPages'
import { SITE } from '../site'

const urls = sitemap().map((entry) => entry.url)

it('lists every open page, post and project page, without repeats', () => {
  const expected = [
    ...ALL_NAV_ITEMS.map((item) => item.href).filter((href) => href !== GREETING_PATH && !isVipHref(href)),
    ...listMarkdownSlugs('content/blog').map((slug) => `/blog/${slug}/`),
    ...getProjectPages().map((page) => `/projects/${page.slug}/`),
  ].map((path) => SITE.url + path)
  assert.deepEqual([...urls].sort(), expected.sort())
  assert.equal(new Set(urls).size, urls.length)
})

it('leaves out the holiday card, which is noindex', () => {
  assert.ok(!urls.some((url) => url.includes(GREETING_PATH)))
})

it('leaves out the VIP + Beta pages, which need a sign-in', () => {
  for (const { href } of navItems('vip')) assert.ok(!urls.includes(SITE.url + href), href)
})

it('robots.txt points at the sitemap', () => {
  assert.equal(robots().sitemap, `${SITE.url}/sitemap.xml`)
})
