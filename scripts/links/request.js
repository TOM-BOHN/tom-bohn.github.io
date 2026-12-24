'use strict'

/** Asking addresses whether they still work, politely: one request at a time per host. */

const TIMEOUT_MS = 20_000
const HOSTS_AT_ONCE = 10
/** Says what it is; some sites refuse it, which counts as `unsure`, not broken. */
const HEADERS = { 'user-agent': 'Mozilla/5.0 (compatible; link-check/1.0)', accept: '*/*' }

/** Answers that mean "not to a script" (sign-in, bot walls, rate limits), so they say nothing about the page. */
const REFUSED = new Set([401, 403, 405, 406, 408, 425, 429, 451, 503, 999])
/** Network errors that mean nobody is there. Others (timeouts, resets) can be a bot wall. */
const NOBODY_THERE = new Set(['ENOTFOUND', 'ECONNREFUSED', 'CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID'])

/** A picture's address answering with a page or a message. Anything else may be a picture with a vague type, which browsers still show. */
const NOT_A_PICTURE = /^(text\/|application\/(json|xml|xhtml))/

/**
 * What an answer says about a link: { state: 'ok' | 'broken' | 'unsure', reason }.
 * @param {{ status?: number, type?: string, code?: string }} answer
 * @param {{ image?: boolean }} [link]
 */
function judge({ status, type = '', code }, { image = false } = {}) {
  if (code) return { state: NOBODY_THERE.has(code) ? 'broken' : 'unsure', reason: code }
  if (REFUSED.has(status)) return { state: 'unsure', reason: `HTTP ${status}` }
  if (!status || status >= 400) return { state: 'broken', reason: `HTTP ${status}` }
  if (image && NOT_A_PICTURE.test(type)) return { state: 'broken', reason: `not an image (${type})` }
  return { state: 'ok', reason: `HTTP ${status}` }
}

async function ask(link) {
  try {
    const response = await fetch(link.url, { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) })
    await response.body?.cancel()
    return judge({ status: response.status, type: response.headers.get('content-type') ?? '' }, link)
  } catch (error) {
    return judge({ code: error.cause?.code || error.name }, link)
  }
}

/** Every link with its `state` and `reason`. */
async function askAll(links) {
  const hosts = [...Map.groupBy(links, ({ url }) => new URL(url).host).values()]
  const results = []
  const worker = async () => {
    for (let host = hosts.shift(); host; host = hosts.shift())
      for (const link of host) results.push({ ...link, ...(await ask(link)) })
  }
  await Promise.all(Array.from({ length: HOSTS_AT_ONCE }, worker))
  return results
}

module.exports = { askAll, judge }
