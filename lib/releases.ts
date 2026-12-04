import path from 'path'
import { readJsonFile } from './json'
import type { ReleasesData } from './releaseModel'

export * from './releaseModel'

/** Build-time loader for data/releases.json (written by `npm run releases`). */
const EMPTY: ReleasesData = {
  generatedAt: '',
  totals: { prs: 0, releases: 0, firstMerge: '', lastMerge: '' },
  activity: [],
  eras: [],
  releases: [],
}

export function getReleasesData(): ReleasesData {
  return readJsonFile(path.join(process.cwd(), 'data', 'releases.json'), EMPTY)
}
