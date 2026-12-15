import type { Plugin } from 'vite'
import { site } from '../../src/features/profile/data'

const escapeHtml = (value: string | number) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

const toJson = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003C')

export function htmlMeta(): Plugin {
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
          .replaceAll('%SITE_KNOWS_ABOUT_JSON%', toJson(site.knowsAbout))
          .replaceAll(
            '%SITE_SAMEAS_JSON%',
            toJson([site.social.github, site.social.linkedin, site.social.x]),
          )
      },
    },
  }
}
