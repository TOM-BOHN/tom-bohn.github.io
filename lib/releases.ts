import { repoPath } from '@/lib/content'
import { readJsonFile } from '@/lib/json'
import type { ReleasesData } from './releaseModel'

/** Build-time loader for data/releases.json (written by `npm run releases`). */
const EMPTY: ReleasesData = {
  generatedAt: '',
  totals: { prs: 0, releases: 0, firstMerge: '', lastMerge: '' },
  activity: [],
  eras: [],
  releases: [],
}

export function getReleasesData(): ReleasesData {
  return readJsonFile(repoPath('data/releases.json'), EMPTY)
}
