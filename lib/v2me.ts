import path from 'path'
import { readJsonFile } from '@/lib/json'
import { normalizeV2Me, type V2MeData } from '@/lib/v2meModel'

export type {
  V2MeData,
  V2MeMeasure,
  V2MeMethod,
  V2MeObstacle,
  V2MeValue,
  V2MeVision,
} from '@/lib/v2meModel'

const v2meFile = path.join(process.cwd(), 'data/v2me.json')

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

export async function getV2Me(): Promise<V2MeData> {
  return normalizeV2Me(readJsonFile<unknown>(v2meFile, emptyV2Me)) ?? emptyV2Me
}
