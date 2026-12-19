import { describe, expect, it } from 'vitest'
import { renderRouteHtml, routePages, routeRedirects } from '../../vite/plugins/prerender'

const html = `<!DOCTYPE html>
<html>
  <head>
    <title>Home | Maycol Muñoz</title>
    <meta name="description" content="Descripción de la home" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://mmunoz.netlify.app/" />
    <meta property="og:title" content="Home | Maycol Muñoz" />
    <meta property="og:description" content="Descripción de la home" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://mmunoz.netlify.app/" />
    <meta name="twitter:title" content="Home | Maycol Muñoz" />
    <meta name="twitter:description" content="Descripción de la home" />
  </head>
  <body>
    <div id="app"></div>
  </body>
</html>`

describe('renderRouteHtml', () => {
  it('replaces the page metadata and canonical URL', () => {
    const out = renderRouteHtml(html, {
      title: 'A "B" & <C>',
      description: 'Desc "x" & <y>',
      url: 'https://mmunoz.netlify.app/blog/hola-mundo',
      type: 'article',
      noindex: false,
    })

    expect(out).toContain('<title>A &quot;B&quot; &amp; &lt;C&gt;</title>')
    expect(out).toContain(
      '<meta name="description" content="Desc &quot;x&quot; &amp; &lt;y&gt;" />',
    )
    expect(out).toContain('<meta name="robots" content="index, follow" />')
    expect(out).toContain(
      '<link rel="canonical" href="https://mmunoz.netlify.app/blog/hola-mundo" />',
    )
    expect(out).toContain('<meta property="og:type" content="article" />')
    expect(out).toContain(
      '<meta property="og:url" content="https://mmunoz.netlify.app/blog/hola-mundo" />',
    )
    expect(out).toContain('<meta name="twitter:title" content="A &quot;B&quot; &amp; &lt;C&gt;" />')
  })

  it('removes the canonical link and adds noindex for missing pages', () => {
    const out = renderRouteHtml(html, {
      title: 'Página no encontrada | Maycol Muñoz',
      description: 'La página que buscas no existe o fue movida.',
      url: 'https://mmunoz.netlify.app/',
      type: 'website',
      noindex: true,
    })

    expect(out).toContain('<meta name="robots" content="noindex, nofollow" />')
    expect(out).not.toContain('rel="canonical"')
  })
})

describe('routePages', () => {
  it('builds the blog list, every post and a 404 page', () => {
    const pages = routePages(html, [
      {
        slug: 'hola-mundo',
        title: 'Hola',
        date: '2026-01-02',
        tags: ['Vue'],
        excerpt: 'Resumen.',
      },
    ])

    expect(pages.map((page) => page.fileName)).toEqual([
      'blog.html',
      'blog/hola-mundo.html',
      '404.html',
    ])
    expect(pages[0]?.source).toContain('<title>Blog | Maycol Muñoz</title>')
    expect(pages[1]?.source).toContain('<meta property="og:type" content="article" />')
    expect(pages[2]?.source).toContain('<meta name="robots" content="noindex, nofollow" />')
  })
})

describe('routeRedirects', () => {
  it('rewrites the blog list and each post to its static HTML file', () => {
    expect(
      routeRedirects([
        {
          slug: 'hola-mundo',
          title: 'Hola',
          date: '2026-01-02',
          tags: ['Vue'],
          excerpt: 'Resumen.',
        },
      ]),
    ).toBe(
      '/blog /blog.html 200\n/blog/ /blog.html 200\n' +
        '/blog/hola-mundo /blog/hola-mundo.html 200\n/blog/hola-mundo/ /blog/hola-mundo.html 200\n',
    )
  })
})
