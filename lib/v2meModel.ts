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

/** localStorage key for the visitor's plan. */
export const V2ME_STORAGE_KEY = 'v2me-plan'

/** A plan with nothing in it, used when data/v2me.json is missing or broken. */
export const EMPTY_V2ME: V2MeData = { vision: DEFAULT_VISION, values: [], methods: [], obstacles: [], measures: [] }

/** Share (0–100) of the tracked items (methods and measures) that are checked off. */
export function progressOf(data: V2MeData): number {
  const items = LIST_SECTIONS.filter((section) => section.tracked).flatMap((section) => data[section.key] as V2MeListItem[])
  if (items.length === 0) return 0
  return Math.round((items.filter((item) => item.completed).length / items.length) * 100)
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const isId = (value: unknown): value is string => typeof value === 'string' && value !== ''

/** The vision used to be a plain string; wrap it in the object form. */
function normalizeVision(vision: unknown): V2MeVision | null {
  if (typeof vision === 'string') return { ...DEFAULT_VISION, description: vision }
  if (!isRecord(vision) || typeof vision.description !== 'string') return null
  return {
    id: isId(vision.id) ? vision.id : DEFAULT_VISION.id,
    title: typeof vision.title === 'string' ? vision.title : DEFAULT_VISION.title,
    description: vision.description,
  }
}

/**
 * The readable items of one list. An item is an object whose title and
 * description are text (or missing: then empty). Anything else is left out,
 * so one bad entry never costs the visitor the rest of the plan. Missing and
 * repeated ids get a new one, the same on every read (they key the list).
 */
function normalizeItems(raw: unknown[], { noun, tracked }: V2MeListSection): V2MeListItem[] {
  const readable = raw.filter(isRecord).flatMap(({ id, title = '', description = '', completed }) =>
    typeof title === 'string' && typeof description === 'string' ? [{ id, title, description, completed }] : [],
  )
  const taken = new Set(readable.map(({ id }) => id))
  const used = new Set<string>()
  let next = 1
  return readable.map(({ id, title, description, completed }) => {
    let itemId = isId(id) && !used.has(id) ? id : ''
    while (!itemId) {
      const candidate = `${noun}-${next++}`
      if (!taken.has(candidate) && !used.has(candidate)) itemId = candidate
    }
    used.add(itemId)
    return { id: itemId, title, description, ...(tracked ? { completed: completed === true } : {}) }
  })
}

/**
 * A V2ME plan from untrusted JSON (an upload, localStorage), or null when the
 * overall shape is wrong. Accepts the legacy string `vision`; list items that
 * can't be read are left out (countUnreadable says how many).
 */
export function normalizeV2Me(input: unknown): V2MeData | null {
  if (!isRecord(input)) return null
  const vision = normalizeVision(input.vision)
  if (!vision || !LIST_SECTIONS.every(({ key }) => Array.isArray(input[key]))) return null
  const lists = Object.fromEntries(
    LIST_SECTIONS.map((section) => [section.key, normalizeItems(input[section.key] as unknown[], section)]),
  ) as unknown as Omit<V2MeData, 'vision'>
  return { vision, ...lists }
}

/** How many list items of `input` normalizeV2Me left out of `plan`. */
export function countUnreadable(input: unknown, plan: V2MeData): number {
  if (!isRecord(input)) return 0
  return LIST_SECTIONS.reduce((sum, { key }) => sum + (input[key] as unknown[]).length - plan[key].length, 0)
}
