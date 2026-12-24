import assert from 'node:assert/strict'
import { test } from 'node:test'
import { onDemand } from '@/lib/onDemand'

const settle = () => new Promise((resolve) => setTimeout(resolve))

test('a part downloads once, on the first load, and tells its listeners', async () => {
  let downloads = 0
  let told = 0
  const part = onDemand(async () => ({ id: ++downloads }))
  part.subscribe(() => told++)
  assert.equal(downloads, 0)
  assert.equal(part.current(), null)

  part.load()
  part.load()
  await settle()
  part.load()
  await settle()
  assert.deepEqual(part.current(), { id: 1 })
  assert.equal(downloads, 1)
  assert.equal(told, 1)
})

test('a failed download leaves the part out, and the next load tries again', async (t) => {
  t.mock.method(console, 'warn', () => {})
  let tries = 0
  const part = onDemand(async () => {
    if (++tries === 1) throw new Error('offline')
    return 'here'
  })
  part.load()
  await settle()
  assert.equal(part.current(), null)
  part.load()
  await settle()
  assert.equal(part.current(), 'here')
})
