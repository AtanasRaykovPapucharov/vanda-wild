<template>
  <div class="tool">
    <svg viewBox="0 0 640 150" class="svg">
      <text x="10" y="18" class="lbl">{{ t('course.tools.grades.hard') }}</text>
      <text x="630" y="18" text-anchor="end" class="lbl">{{ t('course.tools.grades.soft') }}</text>
      <g v-for="(g, i) in grades" :key="g.n" :transform="`translate(${10 + i * 44.6} 30)`" class="g" :class="{ pick: picks.includes(g.n), sel: sel === g.n }" @click="sel = g.n">
        <rect width="40" height="70" rx="4" :fill="g.c" />
        <path :d="stroke(i)" :stroke="g.c" :stroke-width="1 + i * 0.25" fill="none" stroke-linecap="round" transform="translate(0 78)" />
        <text x="20" y="114" text-anchor="middle" class="gn">{{ g.n }}</text>
      </g>
    </svg>
    <div class="row items-center q-gutter-sm q-mt-xs">
      <q-chip v-for="p in picks" :key="p" dense color="primary" text-color="white" icon="star">{{ p }}</q-chip>
      <span class="text-caption text-ink-soft">{{ t('course.tools.grades.hint') }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const names = ['6H', '4H', '2H', 'H', 'F', 'HB', 'B', '2B', '3B', '4B', '6B', '7B', '8B', '9B']
const grades = names.map((n, i) => {
  const v = Math.round(225 - i * (200 / (names.length - 1)))
  return { n, c: `rgb(${v},${v},${v})` }
})
const picks = ['4H', 'HB', '4B']
const sel = ref('HB')
const stroke = (i) => `M4 6 Q 12 ${-2 - (i % 3)} 20 6 T 36 6`
</script>

<style scoped>
.svg { width: 100%; height: auto; display: block; }
.lbl { font: 600 13px var(--serif-body); fill: var(--text-soft); }
.gn { font: 700 13px var(--serif-display); fill: var(--text); }
.g { cursor: pointer; }
.g.pick rect { stroke: var(--red); stroke-width: 3; }
.g.sel rect { stroke: #e3a83c; stroke-width: 4; }
</style>
