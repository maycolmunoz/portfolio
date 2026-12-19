import type { BlogPostMeta } from '../features/blog/frontmatter'
import { site } from '../features/profile/data'

export type PageType = 'website' | 'article'

export interface PageMeta {
  title: string
  description: string
  url: string
  type: PageType
  noindex: boolean
}

export function resolvePageUrl(path?: string): string {
  return path ? new URL(path, `${site.url}/`).href : `${site.url}/`
}

export function homePageMeta(): PageMeta {
  return {
    title: site.title,
    description: site.description,
    url: resolvePageUrl(),
    type: 'website',
    noindex: false,
  }
}

export function blogPageMeta(): PageMeta {
  return {
    title: `Blog | ${site.name}`,
    description: 'Artículos sobre Laravel, Vue, Linux y desarrollo web.',
    url: resolvePageUrl('blog'),
    type: 'website',
    noindex: false,
  }
}

export function blogPostPageMeta(post?: BlogPostMeta): PageMeta {
  if (!post) {
    return {
      title: `Artículo no encontrado | ${site.name}`,
      description: 'La página que buscas no existe o fue movida.',
      url: resolvePageUrl(),
      type: 'website',
      noindex: true,
    }
  }
  return {
    title: `${post.title} | Blog | ${site.name}`,
    description: post.excerpt,
    url: resolvePageUrl(`blog/${post.slug}`),
    type: 'article',
    noindex: false,
  }
}

export function notFoundPageMeta(): PageMeta {
  return {
    title: `Página no encontrada | ${site.name}`,
    description: 'La página que buscas no existe o fue movida.',
    url: resolvePageUrl(),
    type: 'website',
    noindex: true,
  }
}
