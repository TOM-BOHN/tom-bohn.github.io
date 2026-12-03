import { formatContentDate } from '@/lib/dates'

/**
 * Helpers for the "Sources" list on project pages: who published a link and
 * when it was archived.
 */

const PUBLISHERS: Record<string, string> = {
  'trailhead.salesforce.com': 'Trailhead',
  'help.salesforce.com': 'Salesforce Help',
  'engineering.salesforce.com': 'Salesforce Engineering',
  'tsia.com': 'TSIA',
  'youtube.com': 'YouTube',
  'medium.com': 'Medium',
  'salesforce.com': 'Salesforce',
  'salesforce.vidyard.com': 'Salesforce Video',
  'github.com': 'GitHub',
  'kaggle.com': 'Kaggle',
  'docs.google.com': 'Google Slides',
  'jmcauley.ucsd.edu': 'UC San Diego',
  'arxiv.org': 'arXiv',
  'edmcouncil.org': 'EDM Council',
  'salesforceben.com': 'Salesforce Ben',
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'this site'
  }
}

/** Publisher name for a source URL, e.g. "Trailhead"; falls back to the host. */
export function publisherOf(url: string): string {
  const host = hostOf(url)
  return PUBLISHERS[host] || host
}

/** "Dec 2, 2026" from a web.archive.org/web/<YYYYMMDDhhmmss>/ URL. */
export function waybackDate(url?: string): string | undefined {
  const stamp = /web\.archive\.org\/web\/(\d{4})(\d{2})(\d{2})/.exec(url || '')
  return stamp ? formatContentDate(`${stamp[1]}-${stamp[2]}-${stamp[3]}`, 'short') : undefined
}
