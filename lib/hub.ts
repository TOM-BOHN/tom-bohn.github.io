import { repoPath } from '@/lib/content'
import { readJsonFile } from '@/lib/json'
import type { HubSectionData, LearningData } from '@/lib/hubModel'

/** Build-time loaders for data/hub/hub.json and data/learning/learning.json. Types: lib/hubModel.ts. */
const hubFile = repoPath('data/hub/hub.json')
const learningFile = repoPath('data/learning/learning.json')

export function getHubSections(): HubSectionData[] {
  return readJsonFile<{ sections?: HubSectionData[] }>(hubFile, {}).sections ?? []
}

export function getLearningData(): LearningData {
  return readJsonFile<LearningData>(learningFile, { accomplished: [], planning: [] })
}
