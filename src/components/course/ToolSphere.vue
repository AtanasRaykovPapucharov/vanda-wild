<template>
  <div class="tool">
    <svg ref="svg" viewBox="0 0 600 340" class="svg" @pointermove="move" @pointerup="drag = false" @pointerleave="drag = false">
      <defs>
        <radialGradient id="sph" :fx="fx" :fy="fy" cx="0.5" cy="0.5" r="0.62">
          <stop offset="0" stop-color="#ffffff" />
          <stop offset="0.12" stop-color="#ececec" />
          <stop offset="0.5" stop-color="#9c9c9c" />
          <stop offset="0.8" stop-color="#3d3d3d" />
          <stop offset="1" stop-color="#6a6a6a" />
        </radialGradient>
        <radialGradient id="cast" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#000" stop-opacity=".75" />
          <stop offset="1" stop-color="#000" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="250" fill="#d9d4cc" />
      <rect y="250" width="600" height="90" fill="#bdb6aa" />
      <ellipse :cx="shadow.x" cy="262" :rx="shadow.rx" ry="16" fill="url(#cast)" />
      <circle cx="300" cy="190" r="70" fill="url(#sph)" />
      <!-- light source -->
      <g :transform="`translate(${L.x} ${L.y})`" class="sun" @pointerdown.prevent="drag = true">
        <circle r="22" fill="#ffd46b" opacity=".35" />
        <circle r="13" fill="#ffcf4a" stroke="#c8941b" stroke-width="2" />
      </g>
      <line :x1="L.x" :y1="L.y" x2="300" y2="190" stroke="#c8941b" stroke-dasharray="4 6" opacity=".6" />
      <g v-if="labels" class="lbls">
        <g v-for="lb in labelPos" :key="lb.k">
          <line :x1="lb.ax" :y1="lb.ay" :x2="lb.tx" :y2="lb.ty - 4" stroke="#7d1a14" />
          <circle :cx="lb.ax" :cy="lb.ay" r="3" fill="#7d1a14" />
          <text :x="lb.tx" :y="lb.ty" :text-anchor="lb.anchor" class="lbl">{{ t('course.tools.sphere.' + lb.k) }}</text>
        </g>
      </g>
    </svg>
    <div class="row items-center q-gutter-md q-mt-xs">
      <q-toggle v-model="labels" :label="t('course.tools.sphere.labels')" color="primary" />
      <span class="text-caption text-ink-soft"><q-icon name="pan_tool" /> {{ t('course.tools.sphere.drag') }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const svg = ref(null)
const L = ref({ x: 140, y: 60 })
const drag = ref(false)
const labels = ref(true)
function move (e) {
  if (!drag.value) return
  const r = svg.value.getBoundingClientRect()
  L.value = { x: Math.max(20, Math.min(580, (e.clientX - r.left) * 600 / r.width)), y: Math.max(20, Math.min(150, (e.clientY - r.top) * 340 / r.height)) }
}
const dir = computed(() => { const dx = L.value.x - 300; const dy = L.value.y - 190; const d = Math.hypot(dx, dy); return { x: dx / d, y: dy / d } })
const fx = computed(() => 0.5 + dir.value.x * 0.3)
const fy = computed(() => 0.5 + dir.value.y * 0.3)
const shadow = computed(() => {
  const h = Math.max(30, 260 - L.value.y)
  const len = 70 + 9000 / h * 0.6
  return { x: 300 - dir.value.x * len * 0.75, rx: Math.min(220, 60 + len * 0.45) }
})
const labelPos = computed(() => {
  const d = dir.value
  const hl = { x: 300 + d.x * 42, y: 190 + d.y * 42 }
  const fs = { x: 300 - d.x * 48, y: 190 - d.y * 40 }
  const rf = { x: 300 - d.x * 64, y: 190 + 50 }
  return [
    { k: 'highlight', ax: hl.x, ay: hl.y, tx: hl.x + (d.x < 0 ? -90 : 90), ty: hl.y - 40, anchor: d.x < 0 ? 'end' : 'start' },
    { k: 'form', ax: fs.x, ay: fs.y, tx: fs.x + (d.x < 0 ? 110 : -110), ty: fs.y - 30, anchor: d.x < 0 ? 'start' : 'end' },
    { k: 'reflected', ax: rf.x, ay: rf.y, tx: rf.x + (d.x < 0 ? 120 : -120), ty: 238, anchor: d.x < 0 ? 'start' : 'end' },
    { k: 'cast', ax: shadow.value.x, ay: 262, tx: shadow.value.x, ty: 320, anchor: 'middle' }
  ]
})
</script>

<style scoped>
.svg { width: 100%; display: block; border-radius: 6px; box-shadow: var(--shadow-soft); touch-action: none; }
.sun { cursor: grab; }
.lbl { font: 700 15px var(--serif-display); fill: #4a0f0c; paint-order: stroke; stroke: #f3eee6; stroke-width: 4px; }
</style>
