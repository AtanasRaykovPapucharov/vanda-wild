<template>
  <div class="tool">
    <svg ref="svg" viewBox="0 0 640 400" class="svg" @pointermove="move" @pointerup="drag = null" @pointerleave="drag = null">
      <rect width="640" height="400" fill="#f4efe6" />
      <rect :y="horizon" width="640" :height="400 - horizon" fill="#e8dfcf" />
      <line x1="0" :y1="horizon" x2="640" :y2="horizon" stroke="#3b2f5c" stroke-width="2" />
      <text x="8" :y="horizon - 6" class="hz">{{ t('course.tools.persp.horizon') }}</text>

      <g v-if="mode === 1">
        <g v-for="(b, i) in boxes1" :key="i">
          <line v-for="(c, j) in b.front" :key="'c' + j" :x1="c[0]" :y1="c[1]" :x2="vp1" :y2="horizon" class="guide" />
          <polygon v-for="(f, j) in b.faces" :key="'f' + j" :points="f.pts" :fill="f.fill" stroke="#3b2a20" stroke-width="1.5" />
        </g>
      </g>

      <g v-else>
        <line v-for="(g, i) in guides2" :key="'g' + i" :x1="g[0]" :y1="g[1]" :x2="g[2]" :y2="g[3]" class="guide" />
        <polygon v-for="(f, j) in box2" :key="'b' + j" :points="f.pts" :fill="f.fill" stroke="#3b2a20" stroke-width="1.5" />
      </g>

      <g v-for="v in vps" :key="v.k" :transform="`translate(${v.x} ${horizon})`" class="vp" @pointerdown.prevent="drag = v.k">
        <circle r="11" fill="#cf5230" stroke="#fff" stroke-width="2" />
        <text y="-16" text-anchor="middle" class="vpl">{{ t('course.tools.persp.vp') }}</text>
      </g>
    </svg>
    <div class="row q-col-gutter-md q-mt-xs">
      <div class="col-12 col-sm-6"><div class="lab">{{ t('course.tools.persp.horizonLevel') }}</div><q-slider v-model="horizon" :min="60" :max="340" color="secondary" /></div>
      <div class="col-12 col-sm-6"><div class="lab">{{ t('course.tools.persp.depth') }}</div><q-slider v-model="depth" :min="0.1" :max="0.7" :step="0.01" color="secondary" /></div>
    </div>
    <div class="text-caption text-ink-soft"><q-icon name="pan_tool" /> {{ t('course.tools.persp.hint') }}</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
const props = defineProps({ mode: { type: Number, default: 1 } })
const { t } = useI18n()
const svg = ref(null)
const horizon = ref(170)
const depth = ref(0.35)
const vp1 = ref(320)
const vpl = ref(60)
const vpr = ref(590)
const drag = ref(null)
const vps = computed(() => props.mode === 1 ? [{ k: 'c', x: vp1.value }] : [{ k: 'l', x: vpl.value }, { k: 'r', x: vpr.value }])
function move (e) {
  if (!drag.value) return
  const r = svg.value.getBoundingClientRect()
  const x = Math.max(-200, Math.min(840, (e.clientX - r.left) * 640 / r.width))
  if (drag.value === 'c') vp1.value = Math.max(10, Math.min(630, x))
  if (drag.value === 'l') vpl.value = Math.min(x, 300)
  if (drag.value === 'r') vpr.value = Math.max(x, 340)
}
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const P = (arr) => arr.map(p => p.join(',')).join(' ')

const boxes1 = computed(() => {
  const V = [vp1.value, horizon.value]
  const fronts = [[60, 40, 110, 80], [250, horizon.value - 40, 120, 80], [450, 270, 130, 90]]
  return fronts.map(([x, y, w, h]) => {
    const f = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    const b = f.map(p => lerp(p, V, depth.value))
    const faces = []
    // side faces visible depending on VP position
    if (V[1] < y) faces.push({ pts: P([f[0], f[1], b[1], b[0]]), fill: '#e6c9a0' }) // top seen? (VP above box -> see top)
    if (V[1] > y + h) faces.push({ pts: P([f[3], f[2], b[2], b[3]]), fill: '#c7a983' })
    if (V[0] < x) faces.push({ pts: P([f[0], f[3], b[3], b[0]]), fill: '#d4b78f' })
    if (V[0] > x + w) faces.push({ pts: P([f[1], f[2], b[2], b[1]]), fill: '#d4b78f' })
    faces.push({ pts: P(f), fill: '#f2dcb6' })
    return { front: f, faces }
  })
})

function inter (a, b, c, d) {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0])
  if (Math.abs(den) < 1e-6) return a
  const px = ((a[0] * b[1] - a[1] * b[0]) * (c[0] - d[0]) - (a[0] - b[0]) * (c[0] * d[1] - c[1] * d[0])) / den
  const py = ((a[0] * b[1] - a[1] * b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] * d[1] - c[1] * d[0])) / den
  return [px, py]
}
const two = computed(() => {
  const VL = [vpl.value, horizon.value]; const VR = [vpr.value, horizon.value]
  const T = [320, 210]; const B = [320, 330]
  const k = depth.value
  const TL = lerp(T, VL, k); const BL = lerp(B, VL, k)
  const TR = lerp(T, VR, k); const BR = lerp(B, VR, k)
  const TB = inter(TL, VR, TR, VL); const BB = inter(BL, VR, BR, VL)
  return { VL, VR, T, B, TL, BL, TR, BR, TB, BB }
})
const guides2 = computed(() => {
  const g = two.value
  return [[...g.T, ...g.VL], [...g.B, ...g.VL], [...g.T, ...g.VR], [...g.B, ...g.VR], [...g.TL, ...g.VR], [...g.TR, ...g.VL], [...g.BL, ...g.VR], [...g.BR, ...g.VL]]
})
const box2 = computed(() => {
  const g = two.value
  const faces = [{ pts: P([g.T, g.TL, g.BL, g.B]), fill: '#d4b78f' }, { pts: P([g.T, g.TR, g.BR, g.B]), fill: '#e8cfa6' }]
  if (horizon.value < g.T[1]) faces.push({ pts: P([g.T, g.TL, g.TB, g.TR]), fill: '#f2dcb6' })
  if (horizon.value > g.B[1]) faces.push({ pts: P([g.B, g.BL, g.BB, g.BR]), fill: '#b89a74' })
  return faces
})
</script>

<style scoped>
.svg { width: 100%; display: block; border-radius: 6px; box-shadow: var(--shadow-soft); touch-action: none; }
.guide { stroke: var(--red); stroke-width: 1; stroke-dasharray: 4 5; opacity: .55; }
.vp { cursor: ew-resize; }
.vpl { font: 700 12px var(--serif-body); fill: var(--red); }
.hz { font: 700 13px var(--serif-display); fill: #3b2f5c; }
.lab { font-family: var(--serif-display); font-weight: 700; }
</style>
