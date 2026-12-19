import { describe, expect, it } from 'vitest'
import { parsePost } from '@/features/blog/frontmatter'
import { getPost, sortedBlogPosts } from '@/features/blog'

const frontmatter = (fields: string) => `---\n${fields}\n---\n\nCuerpo\n`

describe('parsePost', () => {
  it('reads the fields and strips the frontmatter from the content', () => {
    const post = parsePost(
      'hola-mundo',
      frontmatter('title: Hola: mundo\ndate: 2026-01-02\ntags: Vue, Vitest\nexcerpt: Un resumen.'),
    )

    expect(post.meta).toEqual({
      slug: 'hola-mundo',
      title: 'Hola: mundo',
      date: '2026-01-02',
      tags: ['Vue', 'Vitest'],
      excerpt: 'Un resumen.',
    })
    expect(post.content).toBe('Cuerpo\n')
  })

  it('rejects a post without frontmatter', () => {
    expect(() => parsePost('sin-frontmatter', 'Solo texto\n')).toThrow('sin-frontmatter')
  })

  it('rejects a missing field', () => {
    expect(() => parsePost('x', frontmatter('title: T\ndate: 2026-01-02\ntags: a'))).toThrow(
      'excerpt',
    )
  })

  it('rejects an unknown field', () => {
    expect(() =>
      parsePost('x', frontmatter('title: T\ndate: 2026-01-02\ntags: a\nexcerpt: E\nauthor: yo')),
    ).toThrow('author')
  })

  it('rejects an invalid date', () => {
    expect(() =>
      parsePost('x', frontmatter('title: T\ndate: 2026-02-30\ntags: a\nexcerpt: E')),
    ).toThrow('2026-02-30')
  })

  it('rejects an empty tag list', () => {
    expect(() =>
      parsePost('x', frontmatter('title: T\ndate: 2026-01-02\ntags: ,\nexcerpt: E')),
    ).toThrow('tags')
  })

  it('rejects slugs that break URLs', () => {
    for (const slug of ['c#-basico', 'que?', 'Con Espacios', 'MAYUS']) {
      expect(() =>
        parsePost(slug, frontmatter('title: T\ndate: 2026-01-02\ntags: a\nexcerpt: E')),
      ).toThrow(/slug/i)
    }
  })
})

describe('blog posts', () => {
  it('parses every markdown file in src/features/blog/posts', () => {
    expect(sortedBlogPosts.length).toBeGreaterThan(0)

    for (const post of sortedBlogPosts) {
      const content = getPost(post.slug)?.content
      expect(post.title, post.slug).toBeTruthy()
      expect(post.tags.length, post.slug).toBeGreaterThan(0)
      expect(post.excerpt, post.slug).toBeTruthy()
      expect(content, post.slug).toBeTruthy()
      expect(content, post.slug).not.toContain('---\ntitle:')
    }
  })

  it('sorts posts newest first', () => {
    const dates = sortedBlogPosts.map((post) => post.date)
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)))
  })
})
