import type { Plugin } from 'vite'
import { site } from '../../src/features/profile/data'
import type { SiteMeta } from '../../src/features/profile/model'

export const escapeHtml = (value: string | number) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

const toJson = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003C')

export function applyHtmlMeta(html: string, meta: SiteMeta): string {
  const canonical = `${meta.url}/`
  return html
    .replaceAll('%SITE_TITLE%', escapeHtml(meta.title))
    .replaceAll('%SITE_DESCRIPTION%', escapeHtml(meta.description))
    .replaceAll('%SITE_NAME%', escapeHtml(meta.name))
    .replaceAll('%SITE_IMAGE%', escapeHtml(meta.image))
    .replaceAll('%SITE_IMAGE_WIDTH%', String(meta.imageWidth))
    .replaceAll('%SITE_IMAGE_HEIGHT%', String(meta.imageHeight))
    .replaceAll('%SITE_LOCALE%', escapeHtml(meta.locale))
    .replaceAll('%SITE_TWITTER_CARD%', escapeHtml(meta.twitterCard))
    .replaceAll('%SITE_CANONICAL%', escapeHtml(canonical))
    .replaceAll('%SITE_ROBOTS%', 'index, follow')
    .replaceAll('%SITE_URL_JSON%', toJson(canonical))
    .replaceAll('%SITE_NAME_JSON%', toJson(meta.name))
    .replaceAll('%SITE_IMAGE_JSON%', toJson(meta.image))
    .replaceAll('%SITE_JOB_TITLE_JSON%', toJson(meta.jobTitle))
    .replaceAll('%SITE_KNOWS_ABOUT_JSON%', toJson(meta.knowsAbout))
    .replaceAll(
      '%SITE_SAMEAS_JSON%',
      toJson([meta.social.github, meta.social.linkedin, meta.social.x]),
    )
}

export function htmlMeta(): Plugin {
  return {
    name: 'html-meta',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return applyHtmlMeta(html, site)
      },
    },
  }
}
