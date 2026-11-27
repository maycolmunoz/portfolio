<script setup lang="ts">
import { useTranslate } from '@/composables/useTranslate'

const { lang, toggle } = useTranslate()
</script>

<template>
  <button
    type="button"
    translate="no"
    class="btn size-10 justify-center p-0 font-mono text-xs notranslate"
    @click="toggle"
    :aria-label="lang === 'es' ? 'Traducir al inglés' : 'Volver a español'"
    :title="lang === 'es' ? 'Switch to English (EN)' : 'Cambiar a español (ES)'"
  >
    {{ lang.toUpperCase() }}
  </button>
</template>
