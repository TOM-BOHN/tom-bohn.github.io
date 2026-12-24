/** Home leads with real case studies, and nothing calls the open Projects pages restricted. */
import assert from 'node:assert/strict'
import { it } from 'node:test'
import { isVipHref } from '../nav'
import { getProjectPages } from '../projectPages'

it('features at least two Salesforce case studies on Home', () => {
  const salesforce = getProjectPages().filter((page) => page.featured && page.theme === 'customer-success-score')
  assert.ok(salesforce.length >= 2)
})

it('keeps Projects out of the VIP + Beta program', () => {
  assert.equal(isVipHref('/projects/'), false)
  assert.equal(isVipHref('/v2me/'), true)
})
