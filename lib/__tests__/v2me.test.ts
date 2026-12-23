/** V2ME plans from untrusted JSON: every item is checked, and one bad entry never costs the rest. */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import template from '../../data/v2me.json'
import { readV2MeFile } from '../v2meFile'
import { normalizeV2Me, progressOf } from '../v2meModel'

const vision = { id: 'v', title: 'Vision', description: 'Ship' }
const plan = (lists: Record<string, unknown> = {}) => ({ vision, values: [], methods: [], obstacles: [], measures: [], ...lists })
const good = { id: 'a', title: 'A', description: 'text' }

describe('normalizeV2Me', () => {
  it('keeps a valid plan as it is', () => {
    assert.deepEqual(normalizeV2Me(template), template)
  })

  it('refuses input that is not a plan', () => {
    for (const input of [null, 'plan', [], {}, plan({ values: 'none' }), { ...plan(), vision: null }]) {
      assert.equal(normalizeV2Me(input), null)
    }
  })

  it('accepts the legacy string vision and repairs a wrong-typed title or id', () => {
    assert.equal(normalizeV2Me({ ...plan(), vision: 'Ship' })?.vision.description, 'Ship')
    assert.deepEqual(normalizeV2Me({ ...plan(), vision: { id: 4, title: {}, description: 'Ship' } })?.vision, {
      id: 'vision-1',
      title: 'Vision',
      description: 'Ship',
    })
  })

  it('leaves out unreadable items and keeps the rest', () => {
    const values = [null, 'text', 7, [], { ...good, description: { x: 1 } }, { ...good, title: null }, good]
    assert.deepEqual(normalizeV2Me(plan({ values }))?.values, [good])
  })

  it('fills missing text with an empty string', () => {
    assert.deepEqual(normalizeV2Me(plan({ values: [{ id: 'a' }] }))?.values, [{ id: 'a', title: '', description: '' }])
  })

  it('gives missing and repeated ids a unique one, the same on every read', () => {
    const values = [good, good, { ...good, id: 3 }, { ...good, id: 'value-1' }, { title: 'x' }]
    const ids = () => normalizeV2Me(plan({ values }))!.values.map((item) => item.id)
    assert.equal(new Set(ids()).size, values.length)
    assert.equal(ids()[3], 'value-1')
    assert.deepEqual(ids(), ids())
  })

  it('counts only a real true as completed, and only on tracked lists', () => {
    const items = [{ ...good, completed: true }, { ...good, id: 'b', completed: 'no' }]
    const data = normalizeV2Me(plan({ methods: items, values: items }))!
    assert.deepEqual(data.methods.map((item) => item.completed), [true, false])
    assert.ok(data.values.every((item) => !('completed' in item)))
    assert.equal(progressOf(data), 50)
  })
})

describe('readV2MeFile', () => {
  const read = (text: string) => readV2MeFile(new File([text], 'plan.json'))

  it('says how many items were left out', async () => {
    const result = await read(JSON.stringify(plan({ values: [null, good], methods: ['x'] })))
    assert.equal(result.ok && result.skipped, 2)
  })

  it('refuses broken JSON and files that are not a plan', async () => {
    assert.equal((await read('{')).ok, false)
    assert.equal((await read('{}')).ok, false)
  })
})
