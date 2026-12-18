import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useHead } from '@unhead/vue'
import { site } from '@/features/profile'

type PageType = 'website' | 'article'

export function usePageMeta(
  title: MaybeRefOrGetter<string>,
  description: MaybeRefOrGetter<string>,
  options?: {
    path?: MaybeRefOrGetter<string | undefined>
    noindex?: MaybeRefOrGetter<boolean>
    type?: MaybeRefOrGetter<PageType>
  },
) {
  const pageTitle = computed(() => toValue(title))
  const pageDescription = computed(() => toValue(description))
  const path = computed(() => toValue(options?.path))
  const noindex = computed(() => toValue(options?.noindex) ?? false)
  const type = computed(() => toValue(options?.type) ?? 'website')
  const url = computed(() =>
    path.value ? new URL(path.value, `${site.url}/`).href : `${site.url}/`,
  )

  useHead({
    title: pageTitle,
    meta: [
      { name: 'description', content: pageDescription },
      {
        name: 'robots',
        content: computed(() => (noindex.value ? 'noindex, nofollow' : 'index, follow')),
      },
      { property: 'og:type', content: type },
      { property: 'og:title', content: pageTitle },
      { property: 'og:description', content: pageDescription },
      { property: 'og:url', content: url },
      { property: 'og:image', content: site.image },
      { property: 'og:locale', content: site.locale },
      { property: 'og:site_name', content: site.name },
      { name: 'twitter:card', content: site.twitterCard },
      { name: 'twitter:title', content: pageTitle },
      { name: 'twitter:description', content: pageDescription },
      { name: 'twitter:image', content: site.image },
    ],
    link: () => (noindex.value ? [] : [{ rel: 'canonical', href: url.value }]),
  })
}
