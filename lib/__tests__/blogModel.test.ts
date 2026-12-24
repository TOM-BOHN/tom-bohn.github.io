import assert from 'node:assert/strict'
import { it } from 'node:test'
import { blogPostPath, fullPostTitle, readingMinutes, relatedPosts, splitTitle } from '../blogModel'

it('splits a title at its first colon and joins it again', () => {
  assert.deepEqual(splitTitle('Short: longer: text'), { title: 'Short', subtitle: 'Longer: text' })
  assert.deepEqual(splitTitle('No colon'), { title: 'No colon' })
  assert.deepEqual(splitTitle(': odd'), { title: ': odd' })
  assert.equal(fullPostTitle({ title: 'Short', subtitle: 'Longer' }), 'Short: Longer')
  assert.equal(fullPostTitle({ title: 'Short' }), 'Short')
})

it('reading time is at least a minute', () => {
  assert.equal(readingMinutes(0), 1)
  assert.ok(readingMinutes(2000) > readingMinutes(1000))
})

it('post paths cannot leave /blog/', () => {
  assert.equal(blogPostPath('a-post'), '/blog/a-post/')
  assert.equal(blogPostPath('../x'), '/blog/..%2Fx/')
})

it('related posts share the most topics, newest first on ties, without the post itself', () => {
  const post = (slug: string, tags: string[], date: string) => ({ slug, tags, date })
  const current = post('me', ['a', 'b'], '2026-01-01')
  const posts = [current, post('old', ['a'], '2025-01-01'), post('new', ['a'], '2026-02-01'), post('both', ['b', 'a'], '2024-01-01'), post('none', ['c'], '2026-03-01')]
  assert.deepEqual(relatedPosts(current, posts).map(({ slug }) => slug), ['both', 'new', 'old'])
  assert.deepEqual(relatedPosts(current, posts, { limit: 1, exclude: ['both'] }).map(({ slug }) => slug), ['new'])
})
