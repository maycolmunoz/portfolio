<script setup lang="ts">
import { ref } from 'vue'
import ContactBar from './ContactBar.vue'
import { contacts, personalInfo } from '@/content/portfolio'
import {
  IconArrowUpRight,
  IconClock,
  IconFileCvFilled,
  IconUserCircle,
} from '@tabler/icons-vue'

const avatarError = ref(false)
const handleAvatarError = () => {
  avatarError.value = true
}
</script>

<template>
  <div class="card rounded-card-lg overflow-hidden flex flex-col">
    <div
      class="w-full bg-surface-muted border-b-2 border-carbon flex items-center gap-3 px-5 py-2.5 overflow-hidden shrink-0"
    >
      <span
        class="sticker bg-carbon text-paper-white size-7 grid place-items-center shrink-0 font-mono"
        aria-hidden="true"
      >
        <span class="text-sm leading-none font-bold">//</span>
      </span>
      <p class="label truncate">
        {{ personalInfo.role }}
      </p>
    </div>

    <div class="p-5 md:p-6 space-y-6 flex-1">
      <div class="flex items-center gap-4 sm:gap-5">
        <img
          v-if="!avatarError"
          class="size-20 md:size-24 object-cover rounded-full border-2 border-carbon grayscale shrink-0"
          :src="personalInfo.avatar"
          :alt="personalInfo.name + ' ' + personalInfo.lastName"
          fetchpriority="high"
          @error="handleAvatarError"
        />
        <div
          v-else
          class="size-20 md:size-24 rounded-full border-2 border-carbon bg-surface-muted flex items-center justify-center text-carbon shrink-0"
        >
          <IconUserCircle class="size-10 md:size-12" />
        </div>
        <div class="min-w-0 flex-1">
          <h1
            class="font-display text-5xl sm:text-6xl uppercase text-carbon leading-[0.95] tracking-normal"
          >
            <span class="block">{{ personalInfo.name }}</span>
            <span class="block mt-1">{{ personalInfo.lastName }}</span>
          </h1>
        </div>
      </div>

      <dl class="grid grid-cols-[6.5rem_1fr] items-baseline gap-x-4 gap-y-3">
        <template v-for="fact in personalInfo.facts" :key="fact.label">
          <dt class="label text-carbon/60">{{ fact.label }}</dt>
          <dd class="text-sm font-medium leading-snug">
            {{ fact.value }}
            <span
              v-if="fact.ongoing"
              class="inline-flex align-middle text-carbon/60"
              title="En curso"
            >
              <IconClock class="size-3.5" aria-hidden="true" />
              <span class="sr-only">En curso</span>
            </span>
          </dd>
        </template>
      </dl>

      <a
        :href="contacts.cv"
        target="_blank"
        rel="noopener noreferrer"
        class="flex items-center gap-3 border-2 border-carbon rounded-card p-2.5 hover:bg-surface-muted"
        aria-label="Currículum"
      >
        <span class="sticker bg-carbon text-paper-white size-10 grid place-items-center shrink-0">
          <IconFileCvFilled class="size-5" />
        </span>
        <div class="min-w-0 flex-1">
          <h2 class="font-display text-xl leading-none">Currículum</h2>
          <p class="text-xs text-carbon/60 truncate mt-1">PDF · una página</p>
        </div>
        <IconArrowUpRight class="size-5 shrink-0" />
      </a>
    </div>

    <div class="border-t-2 border-carbon bg-surface-muted px-5 py-3 shrink-0">
      <ContactBar />
    </div>
  </div>
</template>
