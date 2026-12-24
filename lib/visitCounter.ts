/**
 * Visit counts through GoatCounter (#413): one image request per page view,
 * built here instead of loading their script. It sends the page's path (never
 * its query, which can hold a shared look or a name), title, the site a
 * visitor came from and their screen size. No cookies, nothing stored in the
 * browser. Client-safe.
 */
import { SITE } from '@/lib/site'

/** The account: `<code>.goatcounter.com`. Empty: nothing is counted and the CSP allows no counter host. */
export const GOATCOUNTER_CODE: string = ''

/** The counter's origin, or undefined while there is no account. */
export const visitCounterOrigin = (code = GOATCOUNTER_CODE) => (code ? `https://${code}.goatcounter.com` : undefined)

export interface PageView {
  /** The address bar's host: only the live site counts, not local builds or checks. */
  host: string
  path: string
  title: string
  referrer: string
  screen: { width: number; height: number; scale: number }
}

/** The request that counts `view`, or undefined when it shouldn't count. */
export function visitUrl(view: PageView, code = GOATCOUNTER_CODE): string | undefined {
  const origin = visitCounterOrigin(code)
  if (!origin || view.host !== SITE.domain) return undefined
  const query = new URLSearchParams({
    p: view.path,
    t: view.title,
    s: `${view.screen.width},${view.screen.height},${view.screen.scale}`,
  })
  if (view.referrer && !view.referrer.startsWith(SITE.url)) query.set('r', view.referrer)
  return `${origin}/count?${query}`
}
