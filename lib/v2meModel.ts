/**
 * V2ME data shape, section table and validation. No Node imports, so the
 * page's client code (upload, saved-in-browser plans) and the build-time
 * loader share it.
 */

/** One entry of a plan: the vision, a value, a method, an obstacle or a measure. */
export interface V2MeItem {
  id: string
  title: string
  description: string
}

/** An item that can be checked off (methods and measures). */
export interface V2MeTrackedItem extends V2MeItem {
  completed: boolean
}

export type V2MeVision = V2MeItem

export interface V2MeData {
  vision: V2MeVision
  values: V2MeItem[]
  methods: V2MeTrackedItem[]
  obstacles: V2MeItem[]
  measures: V2MeTrackedItem[]
}

export type V2MeListKey = Exclude<keyof V2MeData, 'vision'>

/** A list item as the editor handles it: `completed` only on tracked lists. */
export type V2MeListItem = V2MeItem & { completed?: boolean }

export interface V2MeListSection {
  key: V2MeListKey
  title: string
  subtitle: string
  /** The longer wording in "What is a V2MOM?", when it differs from the subtitle. */
  definition?: string
  /** One item, lowercase ("value"); also the prefix of new items' ids. */
  noun: string
  /** Items can be checked off and count toward the overall progress. */
  tracked: boolean
}

export const VISION_SECTION: Pick<V2MeListSection, 'title' | 'subtitle' | 'definition'> = {
  title: 'Vision',
  subtitle: 'Defines what you want to do or achieve',
}

/** The four list sections, in page order. */
export const LIST_SECTIONS: readonly V2MeListSection[] = [
  { key: 'values', title: 'Values', subtitle: 'Principles and beliefs that help you pursue the vision', noun: 'value', tracked: false },
  { key: 'methods', title: 'Methods', subtitle: 'Actions and steps to take to get the job done', noun: 'method', tracked: true },
  {
    key: 'obstacles',
    title: 'Obstacles',
    subtitle: 'Challenges, problems, issues you have to overcome',
    definition: 'The challenges, problems, issues you have to overcome to achieve the vision',
    noun: 'obstacle',
    tracked: false,
  },
  { key: 'measures', title: 'Measures', subtitle: 'Measurable results you aim to achieve', noun: 'measure', tracked: true },
]

/** What an item is called on screen: its title, or "Untitled value" while it has none. */
export const itemLabel = (item: V2MeItem, noun: string) => item.title || `Untitled ${noun}`

export const DEFAULT_VISION: V2MeVision = { id: 'vision-1', title: 'Vision', description: '' }

/** A plan with nothing in it, used when data/v2me.json is missing or broken. */
export const EMPTY_V2ME: V2MeData = { vision: DEFAULT_VISION, values: [], methods: [], obstacles: [], measures: [] }

/** Share (0–100) of the tracked items (methods and measures) that are checked off. */
export function progressOf(data: V2MeData): number {
  const items = LIST_SECTIONS.filter((section) => section.tracked).flatMap((section) => data[section.key] as V2MeListItem[])
  if (items.length === 0) return 0
  return Math.round((items.filter((item) => item.completed).length / items.length) * 100)
}

/** The vision used to be a plain string; wrap it in the object form. */
function normalizeVision(vision: unknown): V2MeVision | null {
  if (typeof vision === 'string') return { ...DEFAULT_VISION, description: vision }
  if (vision && typeof vision === 'object' && typeof (vision as V2MeVision).description === 'string') {
    const v = vision as V2MeVision
    return { id: v.id || DEFAULT_VISION.id, title: v.title ?? DEFAULT_VISION.title, description: v.description }
  }
  return null
}

/**
 * A V2ME plan from untrusted JSON (an upload, localStorage), or null when the
 * shape is wrong. Accepts the legacy string `vision`.
 */
export function normalizeV2Me(input: unknown): V2MeData | null {
  if (!input || typeof input !== 'object') return null
  const data = input as Record<string, unknown>
  const vision = normalizeVision(data.vision)
  if (!vision || !LIST_SECTIONS.every(({ key }) => Array.isArray(data[key]))) return null
  return {
    vision,
    values: data.values as V2MeItem[],
    methods: data.methods as V2MeTrackedItem[],
    obstacles: data.obstacles as V2MeItem[],
    measures: data.measures as V2MeTrackedItem[],
  }
}
