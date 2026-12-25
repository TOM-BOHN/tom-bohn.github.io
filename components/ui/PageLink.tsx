import Link from 'next/link'
import type { AnchorHTMLAttributes } from 'react'
import { isVipHref } from '@/lib/nav'

/**
 * A link to a page of this site: next/link, except to the VIP + Beta pages.
 * Those sit behind a Cloudflare sign-in on another host, which next/link's
 * background fetches can't follow, so they load as an ordinary page.
 */
export function PageLink({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return isVipHref(href) ? <a href={href} {...rest} /> : <Link href={href} {...rest} />
}
