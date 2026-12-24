/** Home leads with real case studies, and nothing calls the open Projects pages restricted. */
import assert from 'node:assert/strict'
import { it } from 'node:test'
import { HERO_PROOF } from '../heroProof'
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

it('links each hero result to a page that states its figure', () => {
  const pages = new Map(getProjectPages().map((page) => [page.slug, page]))
  for (const { value, project } of HERO_PROOF) {
    const page = pages.get(project)
    const figure = value.replace(/[~+]/g, '')
    assert.ok(page && `${page.summary} ${page.contentHtml}`.includes(figure), `${project} should state ${figure}`)
  }
})
