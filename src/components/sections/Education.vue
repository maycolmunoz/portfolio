<script setup lang="ts">
import { IconSchool } from '@tabler/icons-vue'
import { education } from '@/content/portfolio'
</script>

<template>
  <div class="space-y-6">
    <div v-for="(item, index) in education" :key="item.title" class="card p-5">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-3">
          <span
            class="sticker size-8 shrink-0 grid place-items-center text-sm font-bold bg-carbon text-paper-white font-mono"
            aria-hidden="true"
          >
            {{ index + 1 }}
          </span>
          <h2 class="font-display text-2xl">{{ item.title }}</h2>
          <span class="pill bg-surface-muted text-carbon font-mono text-xs">
            {{ item.period }}
          </span>
        </div>

        <div class="flex items-center gap-1.5 text-sm text-carbon/75">
          <IconSchool class="size-4 shrink-0" />
          <span>{{ item.institution }}</span>
        </div>

        <p class="text-base leading-relaxed text-carbon/75 max-w-2xl">
          {{ item.description }}
        </p>
      </div>
    </div>
  </div>
</template>
