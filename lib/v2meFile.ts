import { countUnreadable, normalizeV2Me, type V2MeData } from '@/lib/v2meModel'

/**
 * Moving a V2ME plan in and out of the browser as a JSON file. Browser-only
 * (Blob, FileReader); validation is normalizeV2Me in lib/v2meModel.ts.
 */

/** Saves the plan as v2me-YYYY-MM-DD.json. */
export const downloadV2Me = (data: V2MeData) => downloadV2MeText(JSON.stringify(data, null, 2))

/** The same for a plan's raw JSON, which crash recovery saves without reading it. */
export function downloadV2MeText(json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `v2me-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** `skipped`: list items that couldn't be read and were left out. */
export type V2MeFileResult = { ok: true; data: V2MeData; skipped: number } | { ok: false; error: string }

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
    ? { ok: true, data, skipped: countUnreadable(parsed, data) }
    : { ok: false, error: `${file.name} isn't a V2ME plan: it needs a vision and values, methods, obstacles, and measures lists.` }
}

/** Asks before clearing the saved plan. */
export const confirmStartOver = () =>
  window.confirm('Clear your edits and start from the blank template? Download first if you want a copy.')
