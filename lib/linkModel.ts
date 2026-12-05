// No Node imports: link types shared by the Links and Hub pages.

/** One titled link tile (data/links.json, data/hub/hub.json). */
export interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
}

/** A group of link tiles, e.g. a workflow group on /links/. */
export interface LinkSectionData {
  id: string
  title: string
  links: LinkItem[]
}
