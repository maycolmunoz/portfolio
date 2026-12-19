import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Plugin } from 'vite'
import { parsePost, type ParsedPost } from '../../src/features/blog/frontmatter'
import { site } from '../../src/features/profile/data'

const blogDir = fileURLToPath(new URL('../../src/features/blog/posts', import.meta.url))

const escapeXml = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export function loadBlogPosts(): ParsedPost[] {
  return readdirSync(blogDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => parsePost(file.slice(0, -3), readFileSync(join(blogDir, file), 'utf8')))
}

export function renderSitemap(paths: string[], siteUrl: string): string {
  const urls = paths
    .map((path) => {
      const loc = escapeXml(new URL(path, `${siteUrl}/`).href)
      return `  <url>\n    <loc>${loc}</loc>\n  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function sitemap(): Plugin {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const slugs = loadBlogPosts()
        .map((post) => post.meta.slug)
        .sort()

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: renderSitemap(['', 'blog', ...slugs.map((slug) => `blog/${slug}`)], site.url),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
      })
    },
  }
}
