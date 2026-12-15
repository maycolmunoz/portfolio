import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Plugin } from 'vite'
import { parsePost } from '../../src/features/blog/frontmatter'
import { renderSitemap } from '../../src/lib/sitemap'
import { site } from '../../src/features/profile/data'

const blogDir = fileURLToPath(new URL('../../src/features/blog/posts', import.meta.url))

export function sitemap(): Plugin {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const slugs = readdirSync(blogDir)
        .filter((file) => file.endsWith('.md'))
        .map(
          (file) =>
            parsePost(file.slice(0, -3), readFileSync(join(blogDir, file), 'utf8')).meta.slug,
        )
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
