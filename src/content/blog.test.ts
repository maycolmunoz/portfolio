import { describe, expect, it } from 'vitest'
import { validateBlogContent } from '@/lib/blog-validation'
import { blogPosts, sortedBlogPosts } from './blog-meta'
import { blogSlugs, getPostContent } from './blog'

describe('blog content', () => {
  it('has a markdown file for every post', () => {
    for (const post of blogPosts) {
      expect(getPostContent(post.slug), post.slug).toBeTruthy()
    }
  })

  it('passes the build validation in both directions', () => {
    expect(validateBlogContent(blogPosts, blogSlugs)).toEqual([])
  })

  it('reports missing metadata, missing files, duplicate slugs and invalid dates', () => {
    expect(validateBlogContent([], ['orphan'])).toEqual(['missing metadata: orphan'])
    expect(validateBlogContent([{ slug: 'orphan', date: '2026-01-01' }], [])).toEqual([
      'missing markdown: orphan',
    ])
    expect(
      validateBlogContent(
        [
          { slug: 'a', date: '2026-01-01' },
          { slug: 'a', date: '2026-01-02' },
        ],
        ['a'],
      ),
    ).toEqual(['duplicate metadata: a'])
    expect(validateBlogContent([{ slug: 'a', date: '2026-02-30' }], ['a'])).toEqual([
      'invalid dates: a',
    ])
  })

  it('sorts posts newest first', () => {
    const dates = sortedBlogPosts.map((post) => post.date)
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)))
  })
})
