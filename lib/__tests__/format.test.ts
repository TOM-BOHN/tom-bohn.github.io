import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { scriptJson } from '../format'
import { themeInitScript } from '../theme'

describe('scriptJson', () => {
  const tricky = { text: '</script><script>alert(1)</script> & \u2028\u2029' }

  it('leaves nothing that can close a script tag or break a line', () => {
    assert.doesNotMatch(scriptJson(tricky), /[<>&\u2028\u2029]/)
  })

  it('still parses back to the same value', () => {
    assert.deepEqual(JSON.parse(scriptJson(tricky)), tricky)
  })

  it('keeps a page path that tries to close the tag inside the theme script', () => {
    assert.doesNotMatch(themeInitScript({ '/</script>/': 'dark' }), /<\/script>/)
  })
})
