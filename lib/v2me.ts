import { repoPath } from '@/lib/content'
import { readJsonFile } from '@/lib/json'
import { EMPTY_V2ME, normalizeV2Me, type V2MeData } from '@/lib/v2meModel'

/** Build-time loader for the blank V2ME template, data/v2me.json. Types: lib/v2meModel.ts. */
const v2meFile = repoPath('data/v2me.json')

export function getV2Me(): V2MeData {
  return normalizeV2Me(readJsonFile<unknown>(v2meFile, EMPTY_V2ME)) ?? EMPTY_V2ME
}
