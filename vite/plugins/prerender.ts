import type { Plugin } from 'vite'
import type { BlogPostMeta } from '../../src/features/blog/frontmatter'
import {
  blogPageMeta,
  blogPostPageMeta,
  notFoundPageMeta,
  type PageMeta,
} from '../../src/lib/page-meta'
import { escapeHtml } from './html-meta'
import { loadBlogPosts } from './sitemap'

const canonicalLinkRe = /<link rel="canonical" href="[^"]*" \/>/

function replaceOrThrow(html: string, pattern: RegExp, replacement: string, label: string): string {
  if (!pattern.test(html)) throw new Error(`prerender: no se encontró ${label}`)
  return html.replace(pattern, () => replacement)
}

function replaceMeta(html: string, attr: 'name' | 'property', key: string, value: string): string {
  const pattern = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/>`)
  return replaceOrThrow(
    html,
    pattern,
    `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`,
    `${attr}="${key}"`,
  )
}

export function renderRouteHtml(html: string, meta: PageMeta): string {
  let out = replaceOrThrow(
    html,
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtml(meta.title)}</title>`,
    'title',
  )
  out = replaceMeta(out, 'name', 'description', meta.description)
  out = replaceMeta(out, 'name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow')
  out = replaceMeta(out, 'property', 'og:title', meta.title)
  out = replaceMeta(out, 'property', 'og:description', meta.description)
  out = replaceMeta(out, 'property', 'og:type', meta.type)
  out = replaceMeta(out, 'property', 'og:url', meta.url)
  out = replaceMeta(out, 'name', 'twitter:title', meta.title)
  out = replaceMeta(out, 'name', 'twitter:description', meta.description)
  out = meta.noindex
    ? replaceOrThrow(out, canonicalLinkRe, '', 'canonical')
    : replaceOrThrow(
        out,
        canonicalLinkRe,
        `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
        'canonical',
      )
  return out
}

export function routePages(
  html: string,
  posts: BlogPostMeta[],
): { fileName: string; source: string }[] {
  return [
    { fileName: 'blog.html', source: renderRouteHtml(html, blogPageMeta()) },
    ...posts.map((post) => ({
      fileName: `blog/${post.slug}.html`,
      source: renderRouteHtml(html, blogPostPageMeta(post)),
    })),
    { fileName: '404.html', source: renderRouteHtml(html, notFoundPageMeta()) },
  ]
}

export function routeRedirects(posts: BlogPostMeta[]): string {
  return (
    ['/blog', ...posts.map((post) => `/blog/${post.slug}`)]
      .flatMap((route) => [`${route} ${route}.html 200`, `${route}/ ${route}.html 200`])
      .join('\n') + '\n'
  )
}

export function prerender(): Plugin {
  return {
    name: 'prerender-pages',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html']
        if (!index || index.type !== 'asset') {
          throw new Error('prerender: index.html no está en el bundle')
        }
        const posts = loadBlogPosts().map((post) => post.meta)
        for (const page of routePages(String(index.source), posts)) {
          this.emitFile({ type: 'asset', fileName: page.fileName, source: page.source })
        }
        this.emitFile({ type: 'asset', fileName: '_redirects', source: routeRedirects(posts) })
      },
    },
  }
}
