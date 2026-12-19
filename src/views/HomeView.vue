<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePageMeta } from '@/composables/usePageMeta'
import { homePageMeta } from '@/lib/page-meta'
import { contacts } from '@/features/profile'
import { IconArrowUpRight, IconFileCvFilled } from '@tabler/icons-vue'
import AboutMe from '@/components/home/AboutMe.vue'
import Stack from '@/components/home/Stack.vue'
import Projects from '@/components/home/Projects.vue'
import Education from '@/components/home/Education.vue'
import Experience from '@/components/home/Experience.vue'

defineOptions({ name: 'home' })

usePageMeta(homePageMeta())

const tabs = [
  { id: 'projects', label: 'Proyectos', component: Projects },
  { id: 'experience', label: 'Experiencia', component: Experience },
  { id: 'stack', label: 'Stack', component: Stack },
  { id: 'education', label: 'Educación', component: Education },
] as const

type TabId = (typeof tabs)[number]['id']

const activeTab = ref<TabId>('projects')
const activePanel = computed(
  () => tabs.find((tab) => tab.id === activeTab.value)?.component ?? Projects,
)
const panelRef = ref<HTMLElement | null>(null)

function selectTab(tab: (typeof tabs)[number] | undefined) {
  if (!tab) return
  activeTab.value = tab.id
  panelRef.value?.scrollTo(0, 0)
  document.getElementById(`tab-${tab.id}`)?.focus()
}

function onTabKeydown(event: KeyboardEvent, index: number) {
  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault()
    selectTab(event.key === 'Home' ? tabs[0] : tabs[tabs.length - 1])
    return
  }
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  const delta = event.key === 'ArrowRight' ? 1 : -1
  selectTab(tabs[(index + delta + tabs.length) % tabs.length])
}
</script>

<template>
  <div
    class="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 px-4 sm:px-6 lg:px-8 py-8 relative"
  >
    <aside class="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-8 self-start space-y-4">
      <AboutMe />
      <a
        :href="contacts.cv"
        target="_blank"
        rel="noopener noreferrer"
        class="card rounded-card-lg flex items-center gap-3 p-4 hover:bg-surface-muted"
        aria-label="Currículum (PDF, una página)"
      >
        <span
          class="sticker bg-carbon text-paper-white size-10 grid place-items-center shrink-0"
          aria-hidden="true"
        >
          <IconFileCvFilled class="size-5" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="font-display text-xl leading-none block">Currículum</span>
          <span class="text-xs text-carbon/60 truncate mt-1 block">PDF · una página</span>
        </span>
        <IconArrowUpRight class="size-5 shrink-0" aria-hidden="true" />
      </a>
    </aside>

    <section class="lg:col-span-7 xl:col-span-8 space-y-4">
      <div role="tablist" aria-label="Secciones del portafolio" class="flex flex-wrap gap-2">
        <button
          v-for="(tab, index) in tabs"
          :id="`tab-${tab.id}`"
          :key="tab.id"
          role="tab"
          :aria-selected="activeTab === tab.id"
          aria-controls="panel"
          :tabindex="activeTab === tab.id ? 0 : -1"
          @click="selectTab(tab)"
          @keydown="onTabKeydown($event, index)"
          class="btn"
          :class="
            activeTab === tab.id
              ? ''
              : 'bg-paper-white text-carbon hover:bg-carbon hover:text-paper-white'
          "
        >
          {{ tab.label }}
        </button>
      </div>

      <div
        id="panel"
        ref="panelRef"
        role="tabpanel"
        :aria-labelledby="`tab-${activeTab}`"
        tabindex="0"
        class="card rounded-card-lg p-6 md:p-10 lg:overflow-y-auto lg:h-[75vh] min-h-[420px]"
      >
        <component :is="activePanel" />
      </div>
    </section>
  </div>
</template>
