import { repoPath } from '@/lib/content'
import { readJsonFile } from '@/lib/json'
import { normalizeV2Me, type V2MeData } from '@/lib/v2meModel'

/** Build-time loader for the blank V2ME template, data/v2me.json. Types: lib/v2meModel.ts. */
const v2meFile = repoPath('data/v2me.json')

const emptyV2Me: V2MeData = {
  vision: {
    id: 'vision-1',
    title: 'Vision',
    description: '',
  },
  values: [],
  methods: [],
  obstacles: [],
  measures: [],
}

export function getV2Me(): V2MeData {
  return normalizeV2Me(readJsonFile<unknown>(v2meFile, emptyV2Me)) ?? emptyV2Me
}
