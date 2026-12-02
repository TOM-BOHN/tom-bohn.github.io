/** `#` and empty URLs are placeholders in site data, not destinations. */
export function isRealUrl(url?: string): url is string {
  return Boolean(url && !url.startsWith('#'))
}
