import assert from 'node:assert/strict'
import { it } from 'node:test'
import { areaLabels, isHeadline, prCount, RELEASE_KIND_LABEL, RELEASE_TIER_LABEL, tierRank, type ReleaseInitiative, type ReleaseTier } from '../releaseModel'
import { getReleasesData } from '../releases'

const initiatives = getReleasesData().releases.flatMap((release) => release.initiatives)

it('ranks every tier, headline tiers highest', () => {
  const tiers = (Object.keys(RELEASE_TIER_LABEL) as ReleaseTier[]).sort((a, b) => tierRank(b) - tierRank(a))
  assert.ok(tiers.every((tier) => tierRank(tier) >= 0))
  const headlines = tiers.filter(isHeadline)
  assert.ok(headlines.length > 0)
  assert.deepEqual(tiers.slice(0, headlines.length), headlines)
})

it('counts pull requests across initiatives', () => {
  const pr = { number: 1, title: '', mergedAt: '', url: '' }
  assert.equal(prCount([{ prs: [pr, pr] }, { prs: [] }, { prs: [pr] }] as unknown as ReleaseInitiative[]), 3)
})

it('the generated data uses only known tiers, kinds and areas', () => {
  assert.ok(initiatives.length > 0)
  for (const it of initiatives) {
    assert.ok(tierRank(it.tier) >= 0 && it.kind in RELEASE_KIND_LABEL, it.id)
    assert.ok(areaLabels(it).every(Boolean), it.id)
  }
})
