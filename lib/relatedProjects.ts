import type { ProjectPage } from '@/lib/projectPages'

/**
 * "Related projects" for a project page: TF-IDF vectors over each page's title, summary,
 * stack and body, ranked by cosine similarity. Runs at build time on the handful of
 * project pages, so it needs no model, service or dependency.
 */

const STOP_WORDS = new Set(
  (
    'a about above after again against all also am an and any are as at be because been before being below ' +
    'between both but by can could did do does doing down during each few for from further had has have having ' +
    'he her here hers him his how i if in into is it its itself just more most my no nor not now of off on once ' +
    'only or other our ours out over own same she should so some such than that the their theirs them then there ' +
    'these they this those through to too under until up us very was we were what when where which while who ' +
    'whom why will with would you your yours one two three using used use via each per new well'
  ).split(' ')
)

/** How much each part of a page counts toward its vector. */
const FIELD_WEIGHTS = { title: 3, stack: 3, summary: 2, body: 1 } as const

/** Small nudge so ties go to projects in the same theme. */
const SAME_THEME_BONUS = 0.05

type Vector = Map<string, number>

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z][a-z0-9+#.-]*[a-z0-9+#]|[a-z]/g) ?? []).filter(
    (token) => token.length > 1 && !STOP_WORDS.has(token)
  )
}

function stripHtml(html: string): string {
  return html
    .replace(/<(script|style|figure)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
}

/** Weighted term counts for one page; each stack item also counts as a single whole term. */
function termCounts(page: ProjectPage): Vector {
  const counts: Vector = new Map()
  const add = (tokens: string[], weight: number) => {
    for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + weight)
  }
  add(tokenize(page.title), FIELD_WEIGHTS.title)
  add(tokenize(page.summary), FIELD_WEIGHTS.summary)
  add(tokenize(stripHtml(page.contentHtml)), FIELD_WEIGHTS.body)
  for (const item of page.stack) {
    add(tokenize(item), FIELD_WEIGHTS.stack)
    add([`stack:${item.toLowerCase()}`], FIELD_WEIGHTS.stack)
  }
  return counts
}

function buildVectors(pages: ProjectPage[]): Map<string, Vector> {
  const counts = pages.map(termCounts)
  const docFreq = new Map<string, number>()
  for (const doc of counts) for (const term of doc.keys()) docFreq.set(term, (docFreq.get(term) ?? 0) + 1)

  const vectors = new Map<string, Vector>()
  pages.forEach((page, i) => {
    const vector: Vector = new Map()
    let norm = 0
    for (const [term, count] of counts[i]) {
      // Sublinear tf, smoothed idf: long write-ups don't drown out short ones.
      const weight = (1 + Math.log(count)) * Math.log((1 + pages.length) / (1 + docFreq.get(term)!))
      if (weight <= 0) continue
      vector.set(term, weight)
      norm += weight * weight
    }
    norm = Math.sqrt(norm) || 1
    for (const [term, weight] of vector) vector.set(term, weight / norm)
    vectors.set(page.slug, vector)
  })
  return vectors
}

function cosine(a: Vector, b: Vector): number {
  const [small, large] = a.size < b.size ? [a, b] : [b, a]
  let dot = 0
  for (const [term, weight] of small) dot += weight * (large.get(term) ?? 0)
  return dot
}

let cache: { pages: ProjectPage[]; vectors: Map<string, Vector> } | null = null

/** The `limit` pages most similar to `page`, best first, excluding `page` itself and any `exclude` slugs. */
export function relatedProjects(
  page: ProjectPage,
  pages: ProjectPage[],
  { limit = 5, exclude = [] }: { limit?: number; exclude?: string[] } = {}
): ProjectPage[] {
  if (cache?.pages !== pages) cache = { pages, vectors: buildVectors(pages) }
  const { vectors } = cache
  const target = vectors.get(page.slug)
  if (!target) return []
  const skip = new Set([page.slug, ...exclude])

  return pages
    .filter((other) => !skip.has(other.slug))
    .map((other) => ({
      other,
      score: cosine(target, vectors.get(other.slug)!) + (other.theme === page.theme ? SAME_THEME_BONUS : 0),
    }))
    .sort((a, b) => b.score - a.score || a.other.title.localeCompare(b.other.title))
    .slice(0, limit)
    .map(({ other }) => other)
}
