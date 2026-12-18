/**
 * The holiday card (/greetings/): the `?to=` name, its setup, and the page
 * scene that shows the party without saving it. Run: `npm test`
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { discoSeason } from '../discoSeasonModel'
import { GREETING, GREETING_PATH, greetingHeadline } from '../greetingModel'
import { greetingUrl, readRecipient } from '../greetingName'
import { enterScene, keepScene, leaveScene, readStorage, writeStorage } from '../localStore'
import { ALL_NAV_ITEMS, navItemByHref } from '../nav'
import { quickOutfit } from '../outfitModel'
import { GREETING_SCENE, THEME_INIT_SCRIPT, linkLook, lookParams, pageScene, sceneStorage, type PageScene } from '../sceneModel'
import { PARTY_SETTING_KEYS } from '../siteSettings'
import { stripShareOnlyParams } from '../urlState'

describe('readRecipient', () => {
  for (const name of ['Sarah', 'Mary Jo', "O'Brien", 'O’Brien', 'Anne-Marie', 'José', 'the Smith family', 'Sam & Alex', 'Dr. Lee', 'Analise', 'Cassandra', 'Hancock', 'Cumberbatch', 'Maria de la Cruz'])
    it(`keeps "${name}"`, () => assert.equal(readRecipient(name), name))

  it('tidies spaces', () => assert.equal(readRecipient('  Sarah   Jane '), 'Sarah Jane'))

  for (const raw of [null, '', '   ', '<script>alert(1)</script>', 'Sarah<b>', 'https://evil.example', '1234', "'Sarah", 'x'.repeat(33), 'Sam, Alex'])
    it(`drops ${JSON.stringify(raw)}`, () => assert.equal(readRecipient(raw), null))

  it('takes at most four words, and & only between two', () => {
    assert.equal(readRecipient('a b c d e'), null)
    assert.equal(readRecipient('& Sarah'), null)
    assert.equal(readRecipient('Sarah &'), null)
  })

  for (const raw of ['fuck', 'Shithead', 'f*ck you', 'sh1t', 'b i t c h', 'you are fired', 'Click to verify', 'Sarah the idiot', 'Bitcoin winner'])
    it(`screens out ${JSON.stringify(raw)}`, () => assert.equal(readRecipient(raw), null))
})

describe('greeting wording and links', () => {
  it('greets by name or everyone', () => {
    assert.equal(greetingHeadline('Sarah'), `${GREETING.headline}, Sarah!`)
    assert.equal(greetingHeadline(null), `${GREETING.headline}!`)
  })

  it('builds the card link, leaving out a bad name', () => {
    assert.equal(greetingUrl('https://x.com/', 'Mary Jo'), 'https://x.com/greetings/?to=Mary+Jo')
    assert.equal(greetingUrl('https://x.com', '<b>'), 'https://x.com/greetings/')
  })

  it('opens with Winter lights and a real outfit', () => {
    const winter = discoSeason('winter').lights.map((light) => light.id) as readonly string[]
    assert.ok(GREETING.openLights.length > 0)
    for (const id of GREETING.openLights) assert.ok(winter.includes(id), id)
    assert.notEqual(quickOutfit(GREETING_SCENE.outfit).hat, 'none')
  })

  it('suggests pages that exist, each with a hint of about the same length', () => {
    for (const { href, hint } of GREETING.explore) {
      assert.ok(navItemByHref(href), href)
      assert.ok(hint.length >= 60 && hint.length <= 120, `${href}: ${hint.length} characters`)
    }
  })

  it('is in the footer while the flag is on', () => {
    assert.ok(ALL_NAV_ITEMS.some((item) => item.href === GREETING_PATH))
  })

  it('keeps ?to= when Share-only keys are stripped', () => {
    assert.equal(stripShareOnlyParams('?to=Sarah&d=1&s=winter'), '?to=Sarah')
  })

  it("drops a link's own theme on the card (UrlStateHost strips the look on scene pages)", () => {
    assert.ok(pageScene(GREETING_PATH))
    assert.equal(stripShareOnlyParams('?t=light&to=Sam'), '?to=Sam')
  })
})

describe('page scene', () => {
  it('finds the card with or without the trailing slash', () => {
    assert.ok(pageScene('/greetings/'))
    assert.ok(pageScene('/greetings'))
    assert.equal(pageScene('/'), null)
    assert.equal(pageScene(null), null)
  })

  it('holds every party setting, so nothing on the card is saved', () => {
    const keys = Object.keys(sceneStorage(GREETING_SCENE))
    for (const key of [...PARTY_SETTING_KEYS, 'theme']) assert.ok(keys.includes(key), key)
  })

  it('paints the card dark before hydration, whatever is saved or linked', () => {
    const paint = (pathname: string, search: string, saved: string | null) => {
      let theme = 'unset'
      new Function('location', 'localStorage', 'document', THEME_INIT_SCRIPT)(
        { pathname, search },
        { getItem: () => saved },
        { documentElement: { setAttribute: (_: string, value: string) => void (theme = value) } },
      )
      return theme
    }
    assert.equal(paint('/greetings/', '', 'light'), 'dark')
    assert.equal(paint('/greetings', '?t=xanga', 'xanga'), 'dark')
    assert.equal(paint('/', '', 'light'), 'light')
  })

  it('shows its values without saving them, and leaves the saved ones as they were', () => {
    const scene = sceneStorage(GREETING_SCENE)
    writeStorage('theme', 'light')
    enterScene(scene)
    assert.equal(readStorage('theme'), 'dark')
    writeStorage('disco-party', '{"lights":["snow"]}')
    assert.equal(readStorage('disco-party'), '{"lights":["snow"]}')
    leaveScene()
    assert.equal(readStorage('theme'), 'light')
    assert.equal(readStorage('disco-party'), null)
  })

  it('keeps what the scene shows when asked', () => {
    enterScene(sceneStorage(GREETING_SCENE))
    writeStorage('disco-party', '{"lights":["santa"]}')
    keepScene()
    assert.equal(readStorage('theme'), 'dark')
    assert.equal(readStorage('disco-party'), '{"lights":["santa"]}')
    assert.equal(readStorage('winter-bio-hat'), quickOutfit(GREETING_SCENE.outfit).hat)
  })

  describe('a sent card in the sender\'s outfit', () => {
    const scene = GREETING_SCENE
    const santa = quickOutfit('santa')

    it('leaves the link short for the card\'s own outfit', () => {
      assert.deepEqual(lookParams(scene, santa), {})
      assert.deepEqual(lookParams(scene, { ...santa, accessories: [...santa.accessories].reverse() }), {})
      assert.equal(greetingUrl('https://x.com', 'Sam', lookParams(scene, santa)), 'https://x.com/greetings/?to=Sam')
    })

    it('adds the hat and accessories of any other look, none included', () => {
      const pirate = quickOutfit('pirate')
      const url = greetingUrl('https://x.com', 'Sam', lookParams(scene, pirate))
      assert.equal(url, 'https://x.com/greetings/?to=Sam&h=pirate&a=pirate%2Ceye-patch%2Cpirate-coat')
      assert.deepEqual(lookParams(scene, { hat: 'none', accessories: [] }), { h: 'none' })
      assert.equal(greetingUrl('https://x.com', null, { h: 'elf' }), 'https://x.com/greetings/?h=elf')
    })

    it('opens in the linked look, or the card\'s own when the link has none or only junk', () => {
      const storage = sceneStorage(scene, linkLook(scene, '?to=Sam&h=pirate&a=pirate,eye-patch'))
      assert.equal(storage['winter-bio-hat'], 'pirate')
      assert.equal(storage['winter-bio-accessories'], 'pirate,eye-patch')
      assert.equal(linkLook(scene, '?to=Sam'), null)
      assert.equal(linkLook(scene, '?h=crown&a=cape'), null)
      assert.equal(sceneStorage(scene, linkLook(scene, '?h=crown'))['winter-bio-hat'], santa.hat)
      assert.equal(linkLook({ ...scene, linkKeys: [] } satisfies PageScene, '?h=pirate'), null)
    })

    it('keeps the look in the address bar and drops the rest of a Share link', () => {
      assert.equal(stripShareOnlyParams('?to=Sam&t=light&h=elf&a=star-shades&d=1', scene.linkKeys), '?to=Sam&h=elf&a=star-shades')
    })
  })
})
