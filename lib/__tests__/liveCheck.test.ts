/** The daily live check: what counts as down, unlocked, or a certificate that failed to renew. */
import assert from 'node:assert/strict'
import { it } from 'node:test'
import { certificateProblem, lockProblem, pageProblem } from '../../scripts/live/judge.js'

const NOW = Date.parse('2026-12-25T00:00:00Z')
const inDays = (days: number) => new Date(NOW + days * 86_400_000).toUTCString()

it('a public page must open and be this site', () => {
  assert.equal(pageProblem({ status: 200, body: '<title>Thomas Bohn' }, 'Thomas Bohn'), null)
  assert.match(pageProblem({ status: 526 }, 'Thomas Bohn')!, /526/)
  assert.match(pageProblem({ status: 200, body: 'Parked domain' }, 'Thomas Bohn')!, /without/)
  assert.match(pageProblem({ code: 'curl: (28) timed out' }, 'Thomas Bohn')!, /timed out/)
})

it('V2ME must lead to the Cloudflare sign-in', () => {
  assert.equal(lockProblem({ status: 302, location: 'https://team.cloudflareaccess.com/login' }), null)
  assert.match(lockProblem({ status: 200 })!, /open to anyone/)
  assert.match(lockProblem({ status: 302, location: 'https://example.com/?x=.cloudflareaccess.com' })!, /instead of the sign-in/)
  assert.match(lockProblem({ status: 404 })!, /404/)
})

it('a Cloudflare bot check is named, not mistaken for an outage or an open page', () => {
  assert.match(pageProblem({ status: 403, challenged: true }, 'Thomas Bohn')!, /bot protection/)
  assert.match(lockProblem({ status: 403, challenged: true })!, /bot protection/)
})

it('a certificate is a problem once it expires, is invalid, or misses its renewal', () => {
  assert.equal(certificateProblem({ expires: inDays(60) }, NOW), null)
  assert.match(certificateProblem({ expires: inDays(10) }, NOW)!, /in 10 days/)
  assert.match(certificateProblem({ expires: inDays(-2), error: 'CERT_HAS_EXPIRED' }, NOW)!, /^expired/)
  assert.match(certificateProblem({ expires: inDays(60), error: 'ERR_TLS_CERT_ALTNAME_INVALID' }, NOW)!, /not valid/)
  assert.match(certificateProblem({ code: 'ECONNREFUSED' }, NOW)!, /ECONNREFUSED/)
  assert.ok(certificateProblem({}, NOW))
})
