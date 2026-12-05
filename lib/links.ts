import { repoPath } from '@/lib/content'
import { readJsonFile } from '@/lib/json'
import type { LinkItem, LinkSectionData } from '@/lib/linkModel'

/** Build-time loader for data/links.json (workflow group title → links). Types: lib/linkModel.ts. */
const linksFile = repoPath('data/links.json')

export function getLinkSections(): LinkSectionData[] {
  const groups = readJsonFile<Record<string, LinkItem[]>>(linksFile, {})
  return Object.entries(groups).map(([title, links]) => ({ id: title, title, links }))
}
