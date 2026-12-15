<script setup lang="ts">
import { RouterView } from 'vue-router'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
</script>

<template>
  <div class="overflow-x-clip">
    <main class="min-h-screen relative">
      <RouterView v-slot="{ Component }">
        <KeepAlive include="home">
          <component :is="Component" />
        </KeepAlive>
      </RouterView>
    </main>
    <ThemeToggle class="fixed top-4 right-4 z-[10000]" />
  </div>
</template>
