import { onDemand } from '@/lib/onDemand'
import { PR_TITLES_PATH, type PrTitles } from '@/lib/releaseModel'

/** Pull request titles, downloaded when a list opens or a search starts. Until then, or if it fails, the numbers stand alone. */
export const prTitles = onDemand<PrTitles>(async () => {
  const response = await fetch(PR_TITLES_PATH)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
})
