import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useHead } from '@unhead/vue'
import type { PageMeta } from '@/lib/page-meta'

export function usePageMeta(meta: MaybeRefOrGetter<PageMeta>) {
  const page = computed(() => toValue(meta))
  const pageTitle = computed(() => page.value.title)
  const pageDescription = computed(() => page.value.description)
  const noindex = computed(() => page.value.noindex)
  const type = computed(() => page.value.type)
  const url = computed(() => page.value.url)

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
      { name: 'twitter:title', content: pageTitle },
      { name: 'twitter:description', content: pageDescription },
    ],
    link: () => (noindex.value ? [] : [{ rel: 'canonical', href: url.value }]),
  })
}
