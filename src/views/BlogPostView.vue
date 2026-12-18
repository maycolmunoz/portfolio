<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { marked } from 'marked'
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-vue'
import { usePageMeta } from '@/composables/usePageMeta'
import { getPost, sortedBlogPosts } from '@/features/blog'
import { site } from '@/features/profile'
import { formatDate } from '@/lib/date'

const route = useRoute()
const slug = computed(() => (typeof route.params.slug === 'string' ? route.params.slug : ''))

const post = computed(() => getPost(slug.value))
const content = computed(() =>
  post.value ? marked.parse(post.value.content, { async: false }) : '',
)

const currentIndex = computed(() => sortedBlogPosts.findIndex((p) => p.slug === slug.value))
const prevPost = computed(() =>
  currentIndex.value >= 0 ? sortedBlogPosts[currentIndex.value + 1] : undefined,
)
const nextPost = computed(() =>
  currentIndex.value > 0 ? sortedBlogPosts[currentIndex.value - 1] : undefined,
)

usePageMeta(
  computed(() =>
    post.value
      ? `${post.value.meta.title} | Blog | ${site.name}`
      : `Artículo no encontrado | ${site.name}`,
  ),
  computed(() => post.value?.meta.excerpt ?? 'La página que buscas no existe o fue movida.'),
  {
    path: computed(() => (post.value ? `blog/${post.value.meta.slug}` : undefined)),
    noindex: computed(() => !post.value),
    type: computed(() => (post.value ? 'article' : 'website')),
  },
)
</script>

<template>
  <div class="bg-console-canvas py-10 min-h-screen">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <RouterLink to="/blog" class="inline-flex items-center gap-2 mb-8 pill">
        <IconArrowLeft class="size-4" />
        Volver al blog
      </RouterLink>

      <template v-if="post">
        <article class="card p-6 md:p-10 lg:p-12">
          <header class="mb-8 pb-6 border-b-2 border-carbon">
            <h1 class="font-display uppercase text-4xl md:text-5xl leading-[1.05] mb-4">
              {{ post.meta.title }}
            </h1>

            <p class="text-sm text-carbon/60 mb-3">{{ formatDate(post.meta.date) }}</p>

            <div class="flex flex-wrap gap-2">
              <span
                v-for="tag in post.meta.tags"
                :key="tag"
                class="pill bg-surface-muted text-carbon text-xs"
              >
                {{ tag }}
              </span>
            </div>
          </header>

          <div class="blog-content" v-html="content"></div>
        </article>

        <nav v-if="prevPost || nextPost" class="mt-8 flex items-center justify-between gap-4">
          <RouterLink v-if="prevPost" :to="`/blog/${prevPost.slug}`" class="pill min-w-0">
            <IconArrowLeft class="size-4 shrink-0" />
            <span class="truncate">{{ prevPost.title }}</span>
          </RouterLink>
          <RouterLink v-if="nextPost" :to="`/blog/${nextPost.slug}`" class="pill min-w-0 ml-auto">
            <span class="truncate">{{ nextPost.title }}</span>
            <IconArrowRight class="size-4 shrink-0" />
          </RouterLink>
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
