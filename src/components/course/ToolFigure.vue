<template>
  <div class="tool">
    <svg viewBox="0 0 640 420" class="svg">
      <rect width="640" height="420" fill="#f4efe6" />
      <g v-for="i in Math.ceil(heads)" :key="'r' + i">
        <line x1="40" :y1="top + (i - 1) * u" x2="600" :y2="top + (i - 1) * u" stroke="#3b2f5c" stroke-opacity=".18" />
        <text x="30" :y="top + (i - 0.5) * u + 4" text-anchor="end" class="num">{{ i }}</text>
      </g>
      <line x1="40" :y1="top + heads * u" x2="600" :y2="top + heads * u" stroke="#3b2f5c" stroke-opacity=".35" />
      <g :transform="`translate(${child ? 400 : 240} 0)`" fill="#e9d2ad" stroke="#3b2a20" stroke-width="2" stroke-linejoin="round">
        <ellipse :cx="0" :cy="top + u / 2" :rx="u * 0.38" :ry="u / 2" />
        <path :d="body" />
      </g>
      <text :x="child ? 400 : 240" :y="top + heads * u + 26" text-anchor="middle" class="cap">{{ child ? t('course.tools.figure.child') : t('course.tools.figure.adult') }} · {{ heads }} {{ t('course.tools.figure.heads') }}</text>
    </svg>
    <q-btn-toggle v-model="child" class="q-mt-sm" no-caps rounded unelevated toggle-color="primary" color="deep-purple-1" text-color="deep-purple-4"
      :options="[{ label: t('course.tools.figure.adult'), value: false }, { label: t('course.tools.figure.child'), value: true }]" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const child = ref(false)
const heads = computed(() => child.value ? 5 : 7.5)
const top = 20
const u = computed(() => 360 / heads.value)
const body = computed(() => {
  const h = u.value; const y = (k) => top + k * h
  const c = child.value
  const sh = c ? 0.95 : 1.05 // half shoulder width in heads
  const hip = c ? 0.75 : 0.8
  const chin = y(1); const neck = y(1.2)
  const shoulder = y(c ? 1.35 : 1.5); const waist = y(c ? 2.1 : 3); const crotch = y(c ? 2.75 : 4)
  const knee = y(c ? 3.9 : 5.75); const foot = y(heads.value)
  const hand = y(c ? 2.9 : 4.4)
  return [
    `M ${-h * 0.15} ${chin} L ${-h * 0.15} ${neck} L ${-h * sh} ${shoulder} L ${-h * 0.62} ${waist} L ${-h * hip} ${crotch} L ${h * hip} ${crotch} L ${h * 0.62} ${waist} L ${h * sh} ${shoulder} L ${h * 0.15} ${neck} L ${h * 0.15} ${chin} Z`,
    `M ${-h * 0.55} ${crotch} L ${-h * 0.42} ${knee} L ${-h * 0.36} ${foot - h * 0.12} L ${-h * 0.7} ${foot} L ${-h * 0.12} ${foot} L ${-h * 0.12} ${knee} L ${-h * 0.05} ${crotch}`,
    `M ${h * 0.55} ${crotch} L ${h * 0.42} ${knee} L ${h * 0.36} ${foot - h * 0.12} L ${h * 0.7} ${foot} L ${h * 0.12} ${foot} L ${h * 0.12} ${knee} L ${h * 0.05} ${crotch}`,
    `M ${-h * sh} ${shoulder} L ${-h * (sh + 0.18)} ${waist} L ${-h * (sh + 0.1)} ${hand} L ${-h * (sh - 0.1)} ${hand} L ${-h * (sh - 0.08)} ${waist} L ${-h * (sh - 0.18)} ${shoulder + h * 0.3}`,
    `M ${h * sh} ${shoulder} L ${h * (sh + 0.18)} ${waist} L ${h * (sh + 0.1)} ${hand} L ${h * (sh - 0.1)} ${hand} L ${h * (sh - 0.08)} ${waist} L ${h * (sh - 0.18)} ${shoulder + h * 0.3}`
  ].join(' ')
})
</script>

<style scoped>
.svg { width: 100%; display: block; border-radius: 6px; box-shadow: var(--shadow-soft); }
.num { font: 700 14px var(--serif-display); fill: #3b2f5c; }
.cap { font: 700 16px var(--serif-display); fill: #1a1210; }
</style>
