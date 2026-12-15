<script setup lang="ts">
import { categorizedStack } from '@/features/profile'
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
    <div
      v-for="(category, categoryIndex) in categorizedStack"
      :key="category.title"
      class="space-y-4"
    >
      <h2
        class="font-display text-2xl md:text-3xl uppercase border-b-2 border-carbon pb-2 flex items-center gap-3"
      >
        <span
          class="sticker size-7 grid place-items-center shrink-0 font-mono text-xs font-bold"
          :class="
            categoryIndex % 2 === 0 ? 'bg-carbon text-paper-white' : 'bg-surface-muted text-carbon'
          "
          aria-hidden="true"
        >
          {{ String(categoryIndex + 1).padStart(2, '0') }}
        </span>
        {{ category.title }}
      </h2>

      <div class="flex flex-wrap gap-2">
        <div
          v-for="tech in category.items"
          :key="tech.name"
          class="pill bg-paper-white text-carbon hover:bg-carbon hover:text-paper-white"
        >
          <component :is="tech.icon" class="size-4" stroke-width="2" />
          <span class="uppercase">{{ tech.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
