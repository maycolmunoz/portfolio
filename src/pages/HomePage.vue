<script setup lang="ts">
import { ref } from 'vue'
import { IconArrowUpRight, IconFileCvFilled } from '@tabler/icons-vue'
import { usePageMeta } from '@/composables/usePageMeta'
import { contacts } from '@/content/portfolio'
import { site } from '@/content/site'
import AboutMe from '@/components/sections/AboutMe.vue'
import Stack from '@/components/sections/Stack.vue'
import Projects from '@/components/sections/Projects.vue'
import Education from '@/components/sections/Education.vue'
import Experience from '@/components/sections/Experience.vue'

defineOptions({ name: 'home' })

usePageMeta(site.title, site.description)

const tabs = [
  { id: 'stack', label: 'Stack' },
  { id: 'experience', label: 'Experiencia' },
  { id: 'projects', label: 'Proyectos' },
  { id: 'education', label: 'Educación' },
] as const

type TabId = (typeof tabs)[number]['id']

const activeTab = ref<TabId>('stack')

function selectTab(tab: (typeof tabs)[number] | undefined) {
  if (!tab) return
  activeTab.value = tab.id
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
    <aside class="lg:col-span-4 lg:sticky lg:top-8 self-start space-y-6">
      <AboutMe />

      <div class="flex flex-col gap-4">
        <a
          :href="contacts.cv"
          target="_blank"
          rel="noopener noreferrer"
          class="card p-5 md:p-6 flex items-center gap-4 hover:bg-surface-muted"
          aria-label="Currículum"
        >
          <span class="sticker bg-carbon text-paper-white size-12 grid place-items-center shrink-0">
            <IconFileCvFilled class="size-6" />
          </span>
          <div class="min-w-0 flex-1">
            <h2 class="font-display text-2xl">Currículum</h2>
            <p class="text-sm text-carbon/70 truncate">PDF · una página</p>
          </div>
          <IconArrowUpRight class="size-5 shrink-0" />
        </a>
      </div>
    </aside>

    <section class="lg:col-span-8 space-y-4">
      <div role="tablist" aria-label="Secciones del portafolio" class="flex flex-wrap gap-2">
        <button
          v-for="(tab, index) in tabs"
          :id="`tab-${tab.id}`"
          :key="tab.id"
          role="tab"
          :aria-selected="activeTab === tab.id"
          aria-controls="panel"
          :tabindex="activeTab === tab.id ? 0 : -1"
          @click="activeTab = tab.id"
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
        role="tabpanel"
        :aria-labelledby="`tab-${activeTab}`"
        tabindex="0"
        class="card rounded-card-lg p-6 md:p-10 overflow-y-auto h-[70vh] min-h-[420px]"
      >
        <Stack v-show="activeTab === 'stack'" />
        <Experience v-show="activeTab === 'experience'" />
        <Projects v-show="activeTab === 'projects'" />
        <Education v-show="activeTab === 'education'" />
      </div>
    </section>
  </div>
</template>
