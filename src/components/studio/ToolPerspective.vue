<template>
  <!-- perspective helper: a horizon and 1, 2 or 3 vanishing points you move with a finger -->
  <div class="tool">
    <div class="controls">
      <q-btn-toggle v-model="mode" no-caps unelevated rounded dense toggle-color="primary" color="deep-purple-1" text-color="deep-purple-4"
        :options="[1, 2, 3].map(n => ({ label: $t('studio.persp.points', { n }, n), value: n }))" />
      <div class="ctl grow">
        <span class="lbl">{{ $t('studio.persp.density') }}</span>
        <q-slider v-model="density" :min="6" :max="40" :step="1" color="primary" dense />
      </div>
      <q-toggle v-if="studioImg" v-model="usePhoto" :label="$t('studio.persp.onPhoto')" color="primary" />
      <q-btn flat rounded no-caps color="primary" icon="print" :label="$t('studio.print')" @click="print" />
    </div>
    <div ref="box" class="canvas-box persp" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up">
      <canvas ref="cv" />
    </div>
    <p class="hint">{{ $t('studio.persp.hint') }}</p>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { studioImg } from 'src/composables/studioImage'
import { printImage } from 'src/utils/printImage'

const { t } = useI18n()
const mode = ref(2)
const density = ref(16)
const usePhoto = ref(!!studioImg.value)
const cv = ref(null)
const box = ref(null)
// positions from 0 to 1 over the canvas
const P = reactive({ horizon: 0.42, c: 0.5, v1: 0.12, v2: 0.88, v3x: 0.5, v3y: 1.6 })
let dragging = null

function size (c, W) {
  const img = usePhoto.value && studioImg.value
  c.width = W
  c.height = Math.round(img ? W * img.naturalHeight / img.naturalWidth : W * 0.66)
}
function pts (c) {
  const W = c.width; const H = c.height; const hy = P.horizon * H
  if (mode.value === 1) return [[P.c * W, hy]]
  const list = [[P.v1 * W, hy], [P.v2 * W, hy]]
  if (mode.value === 3) list.push([P.v3x * W, P.v3y * H])
  return list
}
function rays (g, [x, y], W, H, n) {
  const R = Math.hypot(W, H) * 3
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.stroke()
  }
}
function draw (c = cv.value, W = Math.min(1100, box.value?.clientWidth || 800), handles = true) {
  if (!c) return
  size(c, W)
  const g = c.getContext('2d')
  const H = c.height
  g.fillStyle = '#fbf7ef'; g.fillRect(0, 0, W, H)
  const img = usePhoto.value && studioImg.value
  if (img) { g.globalAlpha = 0.85; g.drawImage(img, 0, 0, W, H); g.globalAlpha = 1 }
  const vps = pts(c)
  const colors = ['rgba(207,82,48,.9)', 'rgba(40,70,160,.9)', 'rgba(30,120,70,.9)']
  g.lineWidth = Math.max(1.2, W / 700)
  // a thin light halo, so the lines show on a busy photo too
  if (img) { g.shadowColor = 'rgba(255,255,255,.95)'; g.shadowBlur = 3 }
  vps.forEach((v, i) => { g.strokeStyle = colors[i]; rays(g, v, W, H, density.value * 2) })
  if (mode.value === 1) {
    // one point: also the flat lines facing us
    g.strokeStyle = 'rgba(60,60,60,.25)'
    const step = W / density.value
    for (let x = step; x < W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
  } else if (mode.value === 2) {
    g.strokeStyle = 'rgba(60,60,60,.3)'
    const step = W / density.value
    for (let x = step; x < W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
  }
  g.shadowBlur = 0
  // horizon = eye level
  g.strokeStyle = '#1b1416'; g.lineWidth = Math.max(2, W / 450); g.beginPath(); g.moveTo(0, P.horizon * H); g.lineTo(W, P.horizon * H); g.stroke()
  g.fillStyle = '#1b1416'; g.font = `${Math.max(12, W / 70)}px sans-serif`; g.fillText(t('studio.persp.horizon'), 8, P.horizon * H - 8)
  if (!handles) return
  vps.forEach((v, i) => {
    const vx = Math.min(W - 14, Math.max(14, v[0])); const vy = Math.min(H - 14, Math.max(14, v[1]))
    g.beginPath(); g.arc(vx, vy, 13, 0, Math.PI * 2); g.fillStyle = colors[i].replace('.9)', '1)'); g.fill()
    g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke()
    g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), vx, vy); g.textAlign = 'start'; g.textBaseline = 'alphabetic'
  })
}
function pos (e) { const c = cv.value; const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height] }
function down (e) {
  const c = cv.value; const [x, y] = pos(e); const W = c.width; const H = c.height
  const vps = pts(c).map(v => [Math.min(W - 14, Math.max(14, v[0])), Math.min(H - 14, Math.max(14, v[1]))])
  const hit = vps.findIndex(v => Math.hypot(v[0] - x, v[1] - y) < 26)
  if (hit >= 0) dragging = 'v' + (hit + 1)
  else if (Math.abs(y - P.horizon * H) < 18) dragging = 'h'
  else return
  e.target.setPointerCapture?.(e.pointerId)
}
function move (e) {
  if (!dragging) return
  const c = cv.value; const [x, y] = pos(e)
  const nx = x / c.width; const ny = y / c.height
  if (dragging === 'h') P.horizon = Math.min(0.95, Math.max(0.05, ny))
  else if (dragging === 'v1' || dragging === 'v2') {
    // the vanishing points of the ground always sit on the horizon: moving one moves the horizon too
    if (mode.value === 1) P.c = nx; else P[dragging] = nx
    P.horizon = Math.min(0.95, Math.max(0.05, ny))
  } else if (dragging === 'v3') { P.v3x = nx; P.v3y = ny }
  draw()
}
function up () { dragging = null }
function print () { const c = document.createElement('canvas'); draw(c, 2000, false); printImage(c.toDataURL('image/png'), t('studio.tools.perspective')) }
watch([mode, density, usePhoto], () => draw())
watch(studioImg, v => { if (v) usePhoto.value = true; nextTick(() => draw()) })
const onResize = () => draw()
onMounted(() => { nextTick(() => draw()); window.addEventListener('resize', onResize) })
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<style scoped lang="scss">
@import './tool.scss';
.persp { touch-action: none; cursor: grab; }
</style>
