<template>
  <div class="tool">
    <svg viewBox="0 0 640 300" class="svg">
      <rect width="640" height="300" fill="#f4efe6" />
      <line x1="0" :y1="eyeY" x2="640" :y2="eyeY" stroke="#3b2f5c" stroke-dasharray="6 5" />
      <text x="634" :y="eyeY - 6" text-anchor="end" class="hz">{{ t('course.tools.ellipse.eye') }}</text>
      <!-- cup: rims change with distance from eye level -->
      <g>
        <path :d="`M ${cx - 70} ${topY} L ${cx - 56} ${botY} A 56 ${ryBot} 0 0 0 ${cx + 56} ${botY} L ${cx + 70} ${topY}`" fill="#e9d2ad" stroke="#3b2a20" stroke-width="2" />
        <ellipse :cx="cx" :cy="topY" rx="70" :ry="ryTop" fill="#c79f6c" stroke="#3b2a20" stroke-width="2" />
        <path :d="`M ${cx + 68} ${topY + 20} q 40 10 30 50 q -6 18 -36 18`" fill="none" stroke="#3b2a20" stroke-width="6" stroke-linecap="round" />
      </g>
      <!-- ellipse row -->
      <g v-for="(k, i) in [1, 0.75, 0.5, 0.28, 0.1, 0.02]" :key="i" :transform="`translate(${340 + i * 52} 150)`">
        <ellipse rx="22" :ry="22 * k" fill="none" stroke="#cf5230" stroke-width="2" />
        <text y="44" text-anchor="middle" class="sm">{{ Math.round(Math.asin(k) * 180 / Math.PI) }}°</text>
      </g>
      <text x="470" y="96" text-anchor="middle" class="sm">{{ t('course.tools.ellipse.row') }}</text>
    </svg>
    <div class="lab">{{ t('course.tools.ellipse.level') }}</div>
    <q-slider v-model="eyeY" :min="20" :max="280" color="secondary" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const eyeY = ref(40)
const cx = 150
const topY = 110
const botY = 230
const ry = (y) => Math.max(1.5, Math.min(70, Math.abs(y - eyeY.value) * 0.32))
const ryTop = computed(() => ry(topY))
const ryBot = computed(() => ry(botY) * 0.8)
</script>

<style scoped>
.svg { width: 100%; display: block; border-radius: 6px; box-shadow: var(--shadow-soft); }
.hz { font: 700 13px var(--serif-display); fill: #3b2f5c; }
.sm { font: 600 12px var(--serif-body); fill: #5e4f7a; }
.lab { font-family: var(--serif-display); font-weight: 700; margin-top: 6px; }
</style>
