<script setup lang="ts">
import { IconSchool } from '@tabler/icons-vue'
import { education } from '@/features/profile'
</script>

<template>
  <div class="space-y-6">
    <div v-for="item in education" :key="item.title" class="card p-5">
      <div class="space-y-3">
        <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b-2 border-carbon pb-2">
          <h2 class="mr-auto font-display text-2xl">{{ item.title }}</h2>
          <span
            class="font-mono text-xs font-medium tracking-[0.032em] text-carbon whitespace-nowrap"
          >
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
