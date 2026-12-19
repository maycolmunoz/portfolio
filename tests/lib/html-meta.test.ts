import { describe, expect, it } from 'vitest'
import type { SiteMeta } from '../../src/features/profile/model'
import { applyHtmlMeta } from '../../vite/plugins/html-meta'

const meta: SiteMeta = {
  url: 'https://example.test',
  name: 'Ana </script><script>alert(1)</script>',
  title: 'Ana "Dev" & <Co> — Rol',
  description: 'Usa "comillas" & <etiquetas>',
  image: 'https://example.test/avatar.png?a=1&b=2',
  imageWidth: 400,
  imageHeight: 400,
  locale: 'es_CO',
  twitterCard: 'summary',
  jobTitle: 'Rol <Dev>',
  knowsAbout: ['C#', 'Vue <3'],
  social: {
    github: 'https://github.com/ana',
    linkedin: 'https://linkedin.com/in/ana',
    x: 'https://x.com/ana',
  },
}

const template = `<!DOCTYPE html>
<html>
  <head>
    <title>%SITE_TITLE%</title>
    <meta name="description" content="%SITE_DESCRIPTION%" />
    <meta property="og:title" content="%SITE_TITLE%" />
    <meta property="og:description" content="%SITE_DESCRIPTION%" />
    <meta property="og:image" content="%SITE_IMAGE%" />
    <meta property="og:image:width" content="%SITE_IMAGE_WIDTH%" />
    <meta property="og:image:height" content="%SITE_IMAGE_HEIGHT%" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="%SITE_LOCALE%" />
    <meta property="og:site_name" content="%SITE_NAME%" />
    <meta name="twitter:card" content="%SITE_TWITTER_CARD%" />
    <meta name="twitter:title" content="%SITE_TITLE%" />
    <meta name="twitter:description" content="%SITE_DESCRIPTION%" />
    <meta name="twitter:image" content="%SITE_IMAGE%" />
    <meta name="robots" content="%SITE_ROBOTS%" />
    <link rel="canonical" href="%SITE_CANONICAL%" />
    <meta property="og:url" content="%SITE_CANONICAL%" />
    <script type="application/ld+json">
      {
        "name": %SITE_NAME_JSON%,
        "url": %SITE_URL_JSON%,
        "image": %SITE_IMAGE_JSON%,
        "jobTitle": %SITE_JOB_TITLE_JSON%,
        "knowsAbout": %SITE_KNOWS_ABOUT_JSON%,
        "sameAs": %SITE_SAMEAS_JSON%
      }
    </script>
  </head>
</html>`

describe('applyHtmlMeta', () => {
  it('escapes attributes and JSON-LD while filling every placeholder', () => {
    const html = applyHtmlMeta(template, meta)

    expect(html).not.toContain('%SITE_')
    expect(html).toContain('<title>Ana &quot;Dev&quot; &amp; &lt;Co&gt; — Rol</title>')
    expect(html).toContain(
      '<meta name="description" content="Usa &quot;comillas&quot; &amp; &lt;etiquetas&gt;" />',
    )
    expect(html).toContain('<link rel="canonical" href="https://example.test/" />')
    expect(html).toContain('<meta property="og:url" content="https://example.test/" />')
    expect(html).toContain('<meta name="robots" content="index, follow" />')
    expect(html).not.toContain('</script><script>alert(1)</script>')

    const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1]
    expect(JSON.parse(json ?? '')).toMatchObject({
      name: meta.name,
      url: 'https://example.test/',
      jobTitle: meta.jobTitle,
      knowsAbout: meta.knowsAbout,
      sameAs: [meta.social.github, meta.social.linkedin, meta.social.x],
    })
  })
})
