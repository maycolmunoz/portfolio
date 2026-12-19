import { describe, expect, it } from 'vitest'
import {
  blogPageMeta,
  blogPostPageMeta,
  homePageMeta,
  notFoundPageMeta,
  resolvePageUrl,
} from '@/lib/page-meta'

describe('page metadata', () => {
  it('resolves canonical URLs from the site root', () => {
    expect(resolvePageUrl(undefined)).toBe('https://mmunoz.netlify.app/')
    expect(resolvePageUrl('blog')).toBe('https://mmunoz.netlify.app/blog')
    expect(resolvePageUrl('blog/hola-mundo')).toBe('https://mmunoz.netlify.app/blog/hola-mundo')
  })

  it('builds home and blog list metadata', () => {
    expect(homePageMeta()).toMatchObject({
      title: 'Maycol Muñoz — Desarrollador Full Stack',
      url: 'https://mmunoz.netlify.app/',
      type: 'website',
      noindex: false,
    })
    expect(blogPageMeta()).toMatchObject({
      title: 'Blog | Maycol Muñoz',
      description: 'Artículos sobre Laravel, Vue, Linux y desarrollo web.',
      url: 'https://mmunoz.netlify.app/blog',
      type: 'website',
      noindex: false,
    })
  })

  it('builds article metadata and falls back to noindex when the post is missing', () => {
    expect(
      blogPostPageMeta({
        slug: 'hola-mundo',
        title: 'Hola',
        date: '2026-01-02',
        tags: ['Vue'],
        excerpt: 'Resumen.',
      }),
    ).toEqual({
      title: 'Hola | Blog | Maycol Muñoz',
      description: 'Resumen.',
      url: 'https://mmunoz.netlify.app/blog/hola-mundo',
      type: 'article',
      noindex: false,
    })
    expect(blogPostPageMeta(undefined)).toMatchObject({
      title: 'Artículo no encontrado | Maycol Muñoz',
      url: 'https://mmunoz.netlify.app/',
      type: 'website',
      noindex: true,
    })
  })

  it('builds not found metadata with noindex', () => {
    expect(notFoundPageMeta()).toEqual({
      title: 'Página no encontrada | Maycol Muñoz',
      description: 'La página que buscas no existe o fue movida.',
      url: 'https://mmunoz.netlify.app/',
      type: 'website',
      noindex: true,
    })
  })
})
