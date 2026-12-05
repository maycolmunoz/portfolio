import { readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import { validateBlogContent } from './src/lib/blog-validation'
import { blogPosts } from './src/content/blog-meta'
import { site } from './src/content/site'
import { renderSitemap } from './src/lib/sitemap'

const escapeHtml = (value: string | number) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

const toJson = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003C')

function htmlMeta(): Plugin {
  return {
    name: 'html-meta',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replaceAll('%SITE_TITLE%', escapeHtml(site.title))
          .replaceAll('%SITE_DESCRIPTION%', escapeHtml(site.description))
          .replaceAll('%SITE_NAME%', escapeHtml(site.name))
          .replaceAll('%SITE_IMAGE%', escapeHtml(site.image))
          .replaceAll('%SITE_IMAGE_WIDTH%', String(site.imageWidth))
          .replaceAll('%SITE_IMAGE_HEIGHT%', String(site.imageHeight))
          .replaceAll('%SITE_LOCALE%', escapeHtml(site.locale))
          .replaceAll('%SITE_TWITTER_CARD%', escapeHtml(site.twitterCard))
          .replaceAll('%SITE_URL_JSON%', toJson(`${site.url}/`))
          .replaceAll('%SITE_NAME_JSON%', toJson(site.name))
          .replaceAll('%SITE_IMAGE_JSON%', toJson(site.image))
          .replaceAll('%SITE_JOB_TITLE_JSON%', toJson(site.jobTitle))
          .replaceAll(
            '%SITE_SAMEAS_JSON%',
            toJson([site.social.github, site.social.linkedin, site.social.x]),
          )
      },
    },
  }
}

function sitemap(): Plugin {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const blogDir = fileURLToPath(new URL('./src/content/blog', import.meta.url))
      const files = readdirSync(blogDir)
        .filter((file) => file.endsWith('.md'))
        .map((file) => file.slice(0, -3))
        .sort()
      const errors = validateBlogContent(blogPosts, files)
      if (errors.length) throw new Error(`Blog content mismatch (${errors.join('; ')}).`)

      const metadata = blogPosts.map((post) => post.slug).sort()
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: renderSitemap(['', 'blog', ...metadata.map((slug) => `blog/${slug}`)], site.url),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss(), htmlMeta(), sitemap()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
