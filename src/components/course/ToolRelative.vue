<template>
  <div class="tool">
    <svg viewBox="0 0 600 220" class="svg">
      <rect x="0" y="0" width="300" height="220" :fill="reveal ? '#8a8a8a' : '#fafafa'" class="bg" />
      <rect x="300" y="0" width="300" height="220" :fill="reveal ? '#8a8a8a' : '#111'" class="bg" />
      <rect x="110" y="70" width="80" height="80" fill="#8a8a8a" />
      <rect x="410" y="70" width="80" height="80" fill="#8a8a8a" />
      <rect v-if="reveal" x="190" y="100" width="220" height="20" fill="#8a8a8a" stroke="#e3a83c" stroke-dasharray="4 4" />
    </svg>
    <div class="row items-center q-gutter-md q-mt-sm">
      <q-toggle v-model="reveal" :label="t('course.tools.relative.reveal')" color="primary" />
      <span class="text-caption text-ink-soft">{{ t('course.tools.relative.hint') }}</span>
    </div>
    <div class="scale q-mt-md">
      <div v-for="i in 9" :key="i" class="sw" :style="{ background: `hsl(0 0% ${100 - (i - 1) * 12.5}%)` }"><span>{{ i }}</span></div>
    </div>
    <div class="text-caption text-ink-soft q-mt-xs">{{ t('course.tools.relative.scale') }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const reveal = ref(false)
</script>

<style scoped>
.svg { width: 100%; display: block; border-radius: 6px; box-shadow: var(--shadow-soft); }
.bg { transition: fill .6s; }
.scale { display: flex; border-radius: 4px; overflow: hidden; box-shadow: var(--shadow-soft); }
.sw { flex: 1; height: 40px; display: flex; align-items: flex-end; justify-content: center; font-size: .7rem; padding-bottom: 2px; }
.sw span { background: rgba(255,255,255,.7); color: #222; border-radius: 6px; padding: 0 4px; }
</style>
