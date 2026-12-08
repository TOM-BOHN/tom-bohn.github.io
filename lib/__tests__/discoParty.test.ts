/**
 * Disco party persistence helpers (useDiscoParty parse/serialize safety).
 * Run: `npm run test:url-state`
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  PARTY_OFF,
  normalizeParty,
  parsePartyRaw,
  serializeParty,
} from '../discoPartyModel'
import { PARTY_SETTING_KEYS, SITE_SETTING_KEYS } from '../siteSettings'

describe('normalizeParty / parsePartyRaw', () => {
  it('keeps known lights and drops unknown ids', () => {
    assert.deepEqual(
      normalizeParty({ hideText: true, lights: ['snow', 'not-a-light', 'aurora'] }),
      { hideText: true, lights: ['snow', 'aurora'] },
    )
  })

  it('returns PARTY_OFF for empty / invalid raw', () => {
    assert.equal(parsePartyRaw(null), PARTY_OFF)
    assert.equal(parsePartyRaw(''), PARTY_OFF)
    assert.equal(parsePartyRaw('{'), PARTY_OFF)
    assert.equal(parsePartyRaw(JSON.stringify({ hideText: false, lights: [] })), PARTY_OFF)
  })

  it('parses a persisted winter light list', () => {
    const party = parsePartyRaw(JSON.stringify({ hideText: false, lights: ['aurora', 'elves'] }))
    assert.notEqual(party, PARTY_OFF)
    assert.deepEqual(party, { hideText: false, lights: ['aurora', 'elves'] })
  })
})

describe('serializeParty', () => {
  it('clears storage when party is off', () => {
    assert.equal(serializeParty(PARTY_OFF), null)
    assert.equal(serializeParty({ hideText: false, lights: [] }), null)
  })

  it('writes hideText and lights when anything is on', () => {
    assert.equal(
      serializeParty({ hideText: true, lights: ['snow'] }),
      JSON.stringify({ hideText: true, lights: ['snow'] }),
    )
  })

  it('round-trips through parsePartyRaw', () => {
    const raw = serializeParty({ hideText: false, lights: ['santa', 'trees'] })
    assert.ok(raw)
    assert.deepEqual(parsePartyRaw(raw), { hideText: false, lights: ['santa', 'trees'] })
  })
})

describe('site settings reset keys', () => {
  it('party scope is a subset of site scope and never includes v2me-plan', () => {
    for (const key of PARTY_SETTING_KEYS) {
      assert.ok((SITE_SETTING_KEYS as readonly string[]).includes(key))
    }
    assert.ok(!(SITE_SETTING_KEYS as readonly string[]).includes('v2me-plan'))
    assert.ok((SITE_SETTING_KEYS as readonly string[]).includes('disco-party'))
    assert.ok((SITE_SETTING_KEYS as readonly string[]).includes('starfield'))
  })
})
