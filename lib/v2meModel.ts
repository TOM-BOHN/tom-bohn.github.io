/**
 * V2ME data shape and validation. No Node imports, so the page's client code
 * (upload, saved-in-browser plans) and the build-time loader share it.
 */

export interface V2MeValue {
  id: string
  title: string
  description: string
}

export interface V2MeMethod {
  id: string
  title: string
  description: string
  completed: boolean
}

export interface V2MeObstacle {
  id: string
  title: string
  description: string
}

export interface V2MeMeasure {
  id: string
  title: string
  description: string
  completed: boolean
}

export interface V2MeVision {
  id: string
  title: string
  description: string
}

export interface V2MeData {
  vision: V2MeVision
  values: V2MeValue[]
  methods: V2MeMethod[]
  obstacles: V2MeObstacle[]
  measures: V2MeMeasure[]
}

/** The vision used to be a plain string; wrap it in the object form. */
function normalizeVision(vision: unknown): V2MeVision | null {
  if (typeof vision === 'string') return { id: 'vision-1', title: 'Vision', description: vision }
  if (vision && typeof vision === 'object' && typeof (vision as V2MeVision).description === 'string') {
    const v = vision as V2MeVision
    return { id: v.id || 'vision-1', title: v.title ?? 'Vision', description: v.description }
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
  const lists = ['values', 'methods', 'obstacles', 'measures'] as const
  if (!vision || !lists.every((key) => Array.isArray(data[key]))) return null
  return {
    vision,
    values: data.values as V2MeValue[],
    methods: data.methods as V2MeMethod[],
    obstacles: data.obstacles as V2MeObstacle[],
    measures: data.measures as V2MeMeasure[],
  }
}
