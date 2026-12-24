import { repoPath } from '@/lib/content'
import { readJsonFile } from '@/lib/json'
import type { PrTitles, Release, ReleaseInitiative, ReleasesData } from './releaseModel'

/** data/releases.json as `npm run releases` writes it: fuller than what the page is sent. */
interface FileInitiative extends Omit<ReleaseInitiative, 'prs'> {
  prs: { number: number; title: string }[]
}
interface FileRelease extends Omit<Release, 'initiatives'> {
  commit?: string
  visual?: unknown
  initiatives: FileInitiative[]
}
type ReleasesFile = Omit<ReleasesData, 'releases'> & { releases: FileRelease[] }

const EMPTY: ReleasesFile = {
  generatedAt: '',
  totals: { prs: 0, releases: 0, firstMerge: '', lastMerge: '' },
  activity: [],
  eras: [],
  releases: [],
}

/** Build-time loader for data/releases.json. */
const readFile = () => readJsonFile(repoPath('data/releases.json'), EMPTY)

/** What the page is sent, in its HTML: leave out anything it doesn't show at first. */
export function getReleasesData(): ReleasesData {
  const data = readFile()
  return {
    ...data,
    releases: data.releases.map((release) => {
      const sent = {
        ...release,
        initiatives: release.initiatives.map((it) => ({ ...it, prs: it.prs.map((pr) => pr.number) })),
      }
      delete sent.commit
      delete sent.visual
      return sent
    }),
  }
}

export function getPrTitles(): PrTitles {
  const prs = readFile().releases.flatMap((release) => release.initiatives.flatMap((it) => it.prs))
  return Object.fromEntries(prs.map((pr) => [pr.number, pr.title]))
}
