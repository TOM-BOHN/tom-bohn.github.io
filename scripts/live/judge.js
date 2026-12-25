'use strict'

/** What each answer from the live site means: null when fine, or the problem in words. */

/** GitHub and Cloudflare both renew about 30 days ahead, so under this many days a renewal has failed. */
const RENEW_DAYS = 21
const DAY_MS = 86_400_000

/** Cloudflare is up, but took the check for a bot: the page itself wasn't seen. */
const CHALLENGED = "couldn't be seen: Cloudflare's bot protection stopped this check"

/** A public page must answer 200 and be this site's. @param {{ status?: number, body?: string, code?: string, challenged?: boolean }} answer */
function pageProblem({ status, body = '', code, challenged }, expected) {
  if (code) return `no answer (${code})`
  if (challenged) return CHALLENGED
  if (status !== 200) return `answered HTTP ${status}`
  return body.includes(expected) ? null : `opened, but without "${expected}" on it`
}

/** A VIP page must send visitors to the Cloudflare sign-in. @param {{ status?: number, location?: string, code?: string, challenged?: boolean }} answer */
function lockProblem({ status, location = '', code, challenged }) {
  if (code) return `no answer (${code})`
  if (challenged) return CHALLENGED
  if (status === 200) return 'is open to anyone: the Cloudflare sign-in is off'
  const toSignIn = URL.canParse(location) && new URL(location).hostname.endsWith('.cloudflareaccess.com')
  return toSignIn ? null : `answered HTTP ${status} instead of the sign-in`
}

/** @param {{ expires?: string, error?: string, code?: string }} certificate */
function certificateProblem({ expires, error, code }, now = Date.now()) {
  if (code) return `couldn't be read (${code})`
  const days = Math.floor((Date.parse(expires) - now) / DAY_MS)
  if (days < 0) return `expired on ${expires}`
  if (error) return `is not valid (${error})`
  if (!(days >= RENEW_DAYS)) return `expires in ${days} days (${expires}) and should have renewed by now`
  return null
}

module.exports = { certificateProblem, lockProblem, pageProblem }
