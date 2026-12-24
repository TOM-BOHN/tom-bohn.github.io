/** Visit counts: only the live site, only with an account, and never the query string. */
import assert from 'node:assert/strict'
import { it } from 'node:test'
import { SITE } from '../site'
import { visitCounterOrigin, visitUrl, type PageView } from '../visitCounter'

const view: PageView = {
  host: SITE.domain,
  path: '/about/',
  title: 'About & more',
  referrer: 'https://www.linkedin.com/',
  screen: { width: 390, height: 844, scale: 3 },
}

it('sends the path, title, referring site and screen size, and nothing else', () => {
  const url = new URL(visitUrl(view, 'me')!)
  assert.equal(url.origin + url.pathname, 'https://me.goatcounter.com/count')
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    p: '/about/',
    t: 'About & more',
    s: '390,844,3',
    r: 'https://www.linkedin.com/',
  })
})

it('leaves out a referrer from this site', () => {
  assert.equal(new URL(visitUrl({ ...view, referrer: `${SITE.url}/?n=Ada` }, 'me')!).searchParams.has('r'), false)
})

it('counts nothing off the live site or without an account', () => {
  assert.equal(visitUrl({ ...view, host: 'localhost' }, 'me'), undefined)
  assert.equal(visitUrl(view, ''), undefined)
  assert.equal(visitCounterOrigin(''), undefined)
})
