import { describe, expect, it } from 'vitest'
import { renderSitemap } from '../../vite/plugins/sitemap'

describe('renderSitemap', () => {
  it('includes the home page, the blog and every post', () => {
    const xml = renderSitemap(['', 'blog', 'blog/foo'], 'https://mmunoz.netlify.app')

    expect(xml).toContain('<loc>https://mmunoz.netlify.app/</loc>')
    expect(xml).toContain('<loc>https://mmunoz.netlify.app/blog</loc>')
    expect(xml).toContain('<loc>https://mmunoz.netlify.app/blog/foo</loc>')
    expect(xml.match(/<url>/g)).toHaveLength(3)
  })
})
