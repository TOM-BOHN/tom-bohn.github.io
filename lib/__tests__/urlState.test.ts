/**
 * Unit tests for lib/urlState.ts (page serialize, merge, allowlists, conflict).
 * Run: `npm test` (node --test with TypeScript strip-types).
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  SHARE_SCOPES,
  buildHref,
  buildShareUrl,
  mergeSearchParams,
  parseUrlState,
  stripShareOnlyParams,
  validateShareSearch,
} from '../urlState'
import { bannerCopy, shareMessages, shareScopeOptions } from '../shareMessages'
import { DISCO_SEASONS } from '../discoSeasonModel'
import { getPlaylist } from '../playlists'
import { MAX_STARS } from '../starfieldModel'
import { encodeStars } from '../starsUrl'
import { THEME_INIT_SCRIPT } from '../sceneModel'
import { THEMES } from '../theme'
import { WINTER_HAT_IDS } from '../winterHatModel'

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

  it('reads the dress-up focus key as a live key that never sinks a Share link', () => {
    assert.equal(parseUrlState('?dress=full').dress, 'full')
    assert.equal(parseUrlState('?dress=full').hasShareOnlyKeys, false)
    const odd = parseUrlState('?dress=big&d=1&s=winter')
    assert.equal(odd.dress, null)
    assert.deepEqual(odd.invalidKeys, ['dress'])
    assert.equal(validateShareSearch('?dress=big&d=1&s=winter').ok, true)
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

  it('conflicts on accessories in Space season', () => {
    assert.deepEqual(validateShareSearch('?t=dark&d=1&s=space&a=monocle'), { ok: false, reason: 'conflict' })
  })

  it('conflicts on accessories without Disco cues', () => {
    assert.deepEqual(validateShareSearch('?t=dark&s=winter&a=monocle'), { ok: false, reason: 'conflict' })
  })

  it('conflicts on an accessory list with nothing known', () => {
    assert.deepEqual(validateShareSearch('?t=dark&d=1&s=winter&a=cape'), { ok: false, reason: 'conflict' })
  })

  it('accepts Winter accessories without a hat, one per slot', () => {
    const result = validateShareSearch('?t=dark&d=1&s=winter&a=monocle,santa-beard,glasses')
    assert.ok(result.ok && result.kind === 'settings')
    assert.deepEqual(result.state.accessories, ['santa-beard', 'monocle'])
    assert.equal(result.state.hat, 'none')
  })

  it('clears accessories when a Winter Disco link leaves out a', () => {
    const result = validateShareSearch('?t=dark&d=1&s=winter&h=elf')
    assert.ok(result.ok && result.kind === 'settings')
    assert.deepEqual(result.state.accessories, [])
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

  it('settings adds party keys and omits the none hat', () => {
    const url = buildShareUrl('settings', {
      origin: 'https://thomaslbohn.com',
      pathname: '/',
      theme: 'dark',
      disco: true,
      season: 'winter',
      lights: ['snow', 'aurora'],
      hat: 'none',
      hideText: true,
    })
    assert.equal(
      url,
      'https://thomaslbohn.com/?t=dark&d=1&s=winter&l=snow%2Caurora&hide=1',
    )
  })
})

/**
 * The rule behind "Everything you see": whatever a visitor has on (or left
 * over in storage), the link it builds is accepted and carries what's visible.
 */
describe('settings links always land', () => {
  const tracks = [undefined, getPlaylist('disco')[0].id, getPlaylist('winter')[0].id, 'gone-from-the-playlist']
  for (const theme of THEMES)
    for (const season of DISCO_SEASONS)
      for (const disco of [true, false])
        for (const hat of WINTER_HAT_IDS)
          for (const trackId of tracks)
            it(`${theme}, ${season.id}, disco ${disco}, hat ${hat}, track ${trackId}`, () => {
              const accessories = ['viking', 'star-shades'] as const
              const stars = disco ? encodeStars(MAX_STARS) : undefined
              const preset = disco ? undefined : ('default' as const)
              const url = buildShareUrl('settings', {
                origin: 'https://thomaslbohn.com',
                pathname: '/',
                theme,
                xangaPanel: theme === 'xanga' ? 'right' : undefined,
                disco,
                season: season.id,
                lights: ['snow', 'aliens'],
                hat,
                accessories,
                trackId,
                preset,
                stars,
                hideText: true,
              })
              const result = validateShareSearch(new URL(url).search)
              assert.ok(result.ok && result.kind !== 'none', url)
              const party = theme === 'dark' && disco
              assert.equal(result.state.theme, theme)
              assert.equal(result.state.disco, party ? true : undefined)
              assert.equal(result.state.season, party ? season.id : undefined)
              assert.deepEqual(result.state.lights, party ? [season.id === 'winter' ? 'snow' : 'aliens'] : undefined)
              assert.equal(result.state.hat, party && season.dressUp ? hat : undefined)
              assert.deepEqual(result.state.accessories, party && season.dressUp ? accessories : undefined)
              assert.equal(result.state.trackId, party && getPlaylist(season.playlist).some((t) => t.id === trackId) ? trackId : undefined)
              assert.equal(result.state.hideText, party ? true : undefined)
              // A plain dark link resets the stars, so the visitor's own Disco doesn't stay on.
              assert.equal(result.state.preset, theme === 'dark' && !disco ? 'default' : undefined)
              // The default panel isn't in the URL, but it's what the sender sees.
              assert.equal(result.state.xangaPanel, theme === 'xanga' ? 'right' : undefined)
            })

  it('opens links sent before the fix: a lone season on a light or Xanga link is ignored', () => {
    for (const theme of ['light', 'xanga'] as const) {
      const result = validateShareSearch(`?t=${theme}&s=winter`)
      assert.ok(result.ok && result.kind === 'setup')
      assert.equal(result.state.theme, theme)
      assert.equal(result.state.season, undefined)
    }
  })
})

/** The head script must pick the theme the validated link will apply, or the page flashes. */
describe('theme before first paint', () => {
  const paint = (search: string, saved: string | null) => {
    let theme = 'dark'
    new Function('location', 'localStorage', 'document', THEME_INIT_SCRIPT)(
      { search },
      { getItem: () => saved },
      { documentElement: { setAttribute: (_: string, value: string) => void (theme = value) } },
    )
    return theme
  }
  for (const search of ['', '?q=ai', '?t=light', '?t=light&s=winter', '?t=light&d=1', '?t=xanga&x=left', '?t=dark&p=default', '?d=1', '?p=high', '?s=winter', '?l=snow', '?d=1&a=goatee', '?hide=1'])
    it(`matches the validator for "${search}"`, () => {
      const result = validateShareSearch(search)
      const applied = result.ok && result.kind !== 'none' ? result.state.theme : undefined
      assert.equal(paint(search, 'light'), applied ?? 'light')
    })
})

describe('shareMessages config', () => {
  it('exposes editable banner copy and one menu row per scope', () => {
    assert.equal(typeof shareMessages.conflictTitle, 'string')
    assert.equal(bannerCopy('conflict').tone, 'conflict')
    assert.equal(shareMessages.dismissMs, 10000)
    assert.equal(shareMessages.bannerGapBelowHeaderPx, 20)
    assert.deepEqual(shareScopeOptions.map((option) => option.id), SHARE_SCOPES)
  })
})
