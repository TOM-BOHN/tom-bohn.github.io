import { normalizeV2Me, type V2MeData } from '@/lib/v2meModel'

/**
 * Moving a V2ME plan in and out of the browser as a JSON file. Browser-only
 * (Blob, FileReader); validation is normalizeV2Me in lib/v2meModel.ts.
 */

/** Saves the plan as v2me-YYYY-MM-DD.json. */
export function downloadV2Me(data: V2MeData) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `v2me-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export type V2MeFileResult = { ok: true; data: V2MeData } | { ok: false; error: string }

/** Reads an uploaded plan, with a visitor-facing message when it isn't one. */
export async function readV2MeFile(file: File): Promise<V2MeFileResult> {
  let parsed: unknown
  try {
    parsed = JSON.parse(await file.text())
  } catch {
    return { ok: false, error: `${file.name} isn't valid JSON.` }
  }
  const data = normalizeV2Me(parsed)
  return data
    ? { ok: true, data }
    : { ok: false, error: `${file.name} isn't a V2ME plan: it needs a vision and values, methods, obstacles, and measures lists.` }
}
