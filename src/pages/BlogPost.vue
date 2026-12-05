<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-vue'
import { usePageMeta } from '@/composables/usePageMeta'
import { getPost, getPostContent, sortedBlogPosts } from '@/content/blog'
import { site } from '@/content/site'
import { formatDate } from '@/lib/date'

const route = useRoute()
const slug = computed(() => route.params.slug as string)

const post = computed(() => getPost(slug.value))
const content = ref('')
const loading = ref(false)
const contentError = ref(false)

const currentIndex = computed(() => sortedBlogPosts.findIndex((p) => p.slug === slug.value))
const prevPost = computed(() => sortedBlogPosts[currentIndex.value + 1])
const nextPost = computed(() => sortedBlogPosts[currentIndex.value - 1])

let request = 0
watch(
  slug,
  async (value) => {
    const id = ++request
    loading.value = true
    contentError.value = false
    content.value = ''

    const md = getPostContent(value)
    if (md === null) {
      if (id === request) {
        contentError.value = true
        loading.value = false
      }
      return
    }

    try {
      const { marked } = await import('marked')
      if (id === request) content.value = marked.parse(md) as string
    } catch {
      if (id === request) contentError.value = true
    } finally {
      if (id === request) loading.value = false
    }
  },
  { immediate: true },
)

usePageMeta(
  computed(() =>
    post.value
      ? `${post.value.title} | Blog | ${site.name}`
      : `Artículo no encontrado | ${site.name}`,
  ),
  computed(() => post.value?.excerpt ?? 'La página que buscas no existe o fue movida.'),
  {
    path: computed(() => (post.value ? `blog/${post.value.slug}` : undefined)),
    noindex: computed(() => !post.value),
    type: computed(() => (post.value ? 'article' : 'website')),
  },
)
</script>

<template>
  <div class="bg-console-canvas py-10 min-h-screen">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <RouterLink
        to="/blog"
        class="inline-flex items-center gap-2 mb-8 pill hover:bg-carbon hover:text-paper-white"
      >
        <IconArrowLeft class="size-4" />
        Volver al blog
      </RouterLink>

      <template v-if="post">
        <article class="card p-6 md:p-10 lg:p-12" :aria-busy="loading">
          <header class="mb-8 pb-6 border-b-2 border-carbon">
            <h1 class="font-display uppercase text-4xl md:text-5xl leading-[1.05] mb-4">
              {{ post.title }}
            </h1>

            <p class="text-sm text-carbon/60 mb-3">{{ formatDate(post.date) }}</p>

            <div class="flex flex-wrap gap-2">
              <span
                v-for="tag in post.tags"
                :key="tag"
                class="pill bg-surface-muted text-carbon text-xs"
              >
                {{ tag }}
              </span>
            </div>
          </header>

          <p v-if="loading" class="text-carbon/60" aria-live="polite">Cargando artículo…</p>
          <p v-else-if="contentError" class="text-carbon/60" role="alert">
            No se pudo cargar el artículo. Intenta recargar la página.
          </p>
          <div v-else class="blog-content" v-html="content"></div>
        </article>

        <nav class="mt-12 pt-6 border-t-2 border-carbon flex flex-col gap-4">
          <div class="flex items-center justify-between gap-4">
            <RouterLink
              v-if="prevPost"
              :to="`/blog/${prevPost.slug}`"
              class="pill min-w-0 hover:bg-carbon hover:text-paper-white"
            >
              <IconArrowLeft class="size-4 shrink-0" />
              <span class="truncate">{{ prevPost.title }}</span>
            </RouterLink>
            <RouterLink
              v-if="nextPost"
              :to="`/blog/${nextPost.slug}`"
              class="pill min-w-0 ml-auto hover:bg-carbon hover:text-paper-white"
            >
              <span class="truncate">{{ nextPost.title }}</span>
              <IconArrowRight class="size-4 shrink-0" />
            </RouterLink>
          </div>

          <div class="flex items-center justify-between gap-4 border-t-2 border-carbon pt-4">
            <RouterLink to="/blog" class="btn">
              <IconArrowLeft class="size-4" />
              Todos los artículos
            </RouterLink>
          </div>
        </nav>
      </template>

      <div v-else class="text-center py-20">
        <h1 class="font-display text-3xl mb-6">Artículo no encontrado</h1>
        <RouterLink to="/blog" class="btn">
          <IconArrowLeft class="size-4" />
          Volver al blog
        </RouterLink>
      </div>
    </div>
  </div>
</template>
