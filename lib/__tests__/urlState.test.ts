/**
 * Unit tests for lib/urlState.ts (page serialize, merge, allowlists, conflict).
 * Run: `npm run test:url-state` (node --test with TypeScript strip-types).
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildHref,
  buildShareUrl,
  mergeSearchParams,
  parseUrlState,
  stripShareOnlyParams,
  validateShareSearch,
} from '../urlState'
import { bannerCopy, shareMessages, enabledShareScopes } from '../shareMessages'

describe('buildShareUrl page scope', () => {
  it('returns a clean path-only URL (no query, no hash)', () => {
    const url = buildShareUrl('page', {
      origin: 'https://thomaslbohn.com',
      pathname: '/blog/hello/',
      search: '?q=ai&topic=product&t=dark',
      hash: '#section',
    })
    assert.equal(url, 'https://thomaslbohn.com/blog/hello/')
  })

  it('normalizes a trailing slash on origin and a missing leading slash on path', () => {
    const url = buildShareUrl('page', {
      origin: 'https://thomaslbohn.com/',
      pathname: 'projects/',
    })
    assert.equal(url, 'https://thomaslbohn.com/projects/')
  })
})

describe('mergeSearchParams', () => {
  it('preserves unrelated params when updating one key', () => {
    assert.equal(mergeSearchParams('?q=ai&utm=1', { topic: 'pm' }), '?q=ai&utm=1&topic=pm')
  })

  it('removes a key when value is null and omits the ? when empty', () => {
    assert.equal(mergeSearchParams('?q=ai', { q: null }), '')
  })
})

describe('stripShareOnlyParams and buildHref', () => {
  it('strips Share-only keys while keeping live nav and unknown keys', () => {
    assert.equal(
      stripShareOnlyParams('?q=ai&t=dark&d=1&utm=keep'),
      '?q=ai&utm=keep',
    )
  })

  it('rebuilds href and keeps the previous hash when hash is omitted', () => {
    assert.equal(
      buildHref({
        origin: 'https://thomaslbohn.com',
        pathname: '/about/',
        search: '?q=1',
        previousHash: '#bio',
      }),
      'https://thomaslbohn.com/about/?q=1#bio',
    )
  })

  it('clears the hash when hash is an empty string', () => {
    assert.equal(
      buildHref({
        origin: 'https://thomaslbohn.com',
        pathname: '/about/',
        hash: '',
        previousHash: '#bio',
      }),
      'https://thomaslbohn.com/about/',
    )
  })
})

describe('parseUrlState allowlists', () => {
  it('accepts allowlisted values and flags illegal known keys', () => {
    const parsed = parseUrlState('?t=dark&view=cards&d=yes&show=all')
    assert.equal(parsed.t, 'dark')
    assert.equal(parsed.view, 'cards')
    assert.equal(parsed.show, 'all')
    assert.equal(parsed.d, false)
    assert.deepEqual(parsed.invalidKeys, ['d'])
    assert.equal(parsed.hasShareOnlyKeys, true)
  })

  it('ignores unknown keys', () => {
    const parsed = parseUrlState('?utm_source=x&ref=y')
    assert.equal(parsed.hasShareOnlyKeys, false)
    assert.deepEqual(parsed.invalidKeys, [])
  })
})

describe('validateShareSearch conflict rule', () => {
  it('returns none when there are no Share-only keys', () => {
    assert.deepEqual(validateShareSearch('?q=ai&topic=pm'), { ok: true, kind: 'none' })
  })

  it('conflicts when a Share-only key has an illegal value (all-or-nothing)', () => {
    assert.deepEqual(validateShareSearch('?t=neon&q=ai'), { ok: false, reason: 'conflict' })
  })

  it('conflicts when a non-dark theme carries Disco toys', () => {
    assert.deepEqual(validateShareSearch('?t=light&d=1'), { ok: false, reason: 'conflict' })
  })

  it('conflicts when a Xanga panel shares a bundle with a non-Xanga theme', () => {
    assert.deepEqual(validateShareSearch('?t=light&x=left'), { ok: false, reason: 'conflict' })
  })

  it('accepts a valid setup-only theme bundle', () => {
    const result = validateShareSearch('?t=xanga')
    assert.equal(result.ok, true)
    if (result.ok && result.kind !== 'none') {
      assert.equal(result.kind, 'setup')
      assert.equal(result.state.theme, 'xanga')
    }
  })

  it('accepts Xanga theme with a panel as setup', () => {
    const result = validateShareSearch('?t=xanga&x=left')
    assert.equal(result.ok, true)
    if (result.ok && result.kind !== 'none') {
      assert.equal(result.kind, 'setup')
      assert.equal(result.state.theme, 'xanga')
      assert.equal(result.state.xangaPanel, 'left')
    }
  })

  it('classifies disco flags as settings', () => {
    const result = validateShareSearch('?t=dark&d=1&s=winter')
    assert.equal(result.ok, true)
    if (result.ok && result.kind !== 'none') {
      assert.equal(result.kind, 'settings')
      assert.equal(result.state.disco, true)
      assert.equal(result.state.season, 'winter')
    }
  })

  it('conflicts on light theme with party lights (smoke)', () => {
    assert.deepEqual(validateShareSearch('?t=light&l=snow'), { ok: false, reason: 'conflict' })
  })

  it('conflicts on cross-season lights', () => {
    assert.deepEqual(validateShareSearch('?t=dark&d=1&s=winter&l=aliens'), {
      ok: false,
      reason: 'conflict',
    })
  })

  it('conflicts on a hat without Winter disco cues', () => {
    assert.deepEqual(validateShareSearch('?t=dark&s=winter&h=santa'), {
      ok: false,
      reason: 'conflict',
    })
  })

  it('conflicts on a hat in Space season', () => {
    assert.deepEqual(validateShareSearch('?t=dark&d=1&s=space&h=santa'), {
      ok: false,
      reason: 'conflict',
    })
  })

  it('accepts a Winter party settings link and drops unknown light ids', () => {
    const result = validateShareSearch('?t=dark&d=1&s=winter&l=snow,not-a-light,aurora&hide=1')
    assert.equal(result.ok, true)
    if (result.ok && result.kind === 'settings') {
      assert.deepEqual(result.state.lights, ['snow', 'aurora'])
      assert.equal(result.state.hideText, true)
      assert.equal(result.state.disco, true)
    }
  })

  it('accepts a Winter hat with disco on', () => {
    const result = validateShareSearch('?t=dark&d=1&s=winter&h=santa')
    assert.equal(result.ok, true)
    if (result.ok && result.kind === 'settings') {
      assert.equal(result.state.hat, 'santa')
      assert.equal(result.state.season, 'winter')
    }
  })

  it('conflicts when the track is not on the season playlist', () => {
    assert.deepEqual(validateShareSearch('?t=dark&d=1&s=winter&m=not-a-real-track'), {
      ok: false,
      reason: 'conflict',
    })
  })

  it('accepts a Winter track id on the winter playlist', () => {
    const result = validateShareSearch('?t=dark&d=1&s=winter&m=jingle-bell-rock')
    assert.equal(result.ok, true)
    if (result.ok && result.kind === 'settings') {
      assert.equal(result.state.trackId, 'jingle-bell-rock')
    }
  })
})

describe('setup/settings serialize stubs', () => {
  it('setup adds theme and keeps live nav + hash (omits default x=right)', () => {
    const withLeft = buildShareUrl('setup', {
      origin: 'https://thomaslbohn.com',
      pathname: '/projects/',
      search: '?q=ai&utm=1',
      hash: '#timeline',
      theme: 'dark',
      xangaPanel: 'left',
    })
    assert.equal(
      withLeft,
      'https://thomaslbohn.com/projects/?q=ai&utm=1&t=dark&x=left#timeline',
    )
    const withDefaultPanel = buildShareUrl('setup', {
      origin: 'https://thomaslbohn.com',
      pathname: '/',
      theme: 'xanga',
      xangaPanel: 'right',
    })
    assert.equal(withDefaultPanel, 'https://thomaslbohn.com/?t=xanga')
  })

  it('setup drops a leftover live x= when the snapshot has no panel', () => {
    const url = buildShareUrl('setup', {
      origin: 'https://thomaslbohn.com',
      pathname: '/',
      search: '?x=left&q=ai',
      theme: 'light',
    })
    assert.equal(url, 'https://thomaslbohn.com/?q=ai&t=light')
  })

  it('settings adds party keys and omits default preset / none hat', () => {
    const url = buildShareUrl('settings', {
      origin: 'https://thomaslbohn.com',
      pathname: '/',
      theme: 'dark',
      disco: true,
      season: 'winter',
      lights: ['snow', 'aurora'],
      hat: 'none',
      preset: 'default',
      hideText: true,
    })
    assert.equal(
      url,
      'https://thomaslbohn.com/?t=dark&d=1&s=winter&l=snow%2Caurora&hide=1',
    )
  })
})

describe('shareMessages config', () => {
  it('exposes editable banner copy and enables page + setup + settings for header', () => {
    assert.equal(typeof shareMessages.conflictTitle, 'string')
    assert.equal(bannerCopy('conflict').tone, 'conflict')
    assert.equal(shareMessages.dismissMs, 10000)
    assert.equal(shareMessages.bannerGapBelowHeaderPx, 20)
    assert.deepEqual(enabledShareScopes('header'), ['page', 'setup', 'settings'])
    assert.deepEqual(enabledShareScopes('stand'), ['settings'])
  })
})
