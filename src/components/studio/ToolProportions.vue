<template>
  <!-- proportions: where the eyes, nose and mouth sit on a face; how many heads tall a figure is -->
  <div class="tool">
    <div class="controls">
      <q-btn-toggle v-model="kind" no-caps unelevated rounded dense toggle-color="primary" color="deep-purple-1" text-color="deep-purple-4"
        :options="[{ label: $t('studio.prop.face'), value: 'face' }, { label: $t('studio.prop.figure'), value: 'figure' }]" />
      <q-toggle v-if="studioImg" v-model="usePhoto" :label="$t('studio.persp.onPhoto')" color="primary" />
      <q-space />
      <q-btn flat rounded no-caps color="primary" icon="print" :label="$t('studio.print')" @click="print" />
    </div>
    <div ref="box" class="canvas-box prop" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up">
      <canvas ref="cv" />
    </div>
    <p class="hint">{{ kind === 'face' ? $t('studio.prop.faceHint') : $t('studio.prop.figureHint') }}</p>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { studioImg } from 'src/composables/studioImage'
import { printImage } from 'src/utils/printImage'

const { t } = useI18n()
const kind = ref('face')
const usePhoto = ref(!!studioImg.value)
const cv = ref(null)
const box = ref(null)
const B = reactive({ x: 0.5, top: 0.1, bottom: 0.9 }) // 0..1 over the canvas
let drag = null

const FACE = [['hairline', 0.13], ['brows', 0.42], ['eyes', 0.5], ['nose', 0.71], ['mouth', 0.8], ['chin', 1]]
const FIGURE = [['chin', 1], ['chest', 2], ['navel', 3], ['hips', 4], ['thigh', 5], ['knees', 6], ['calf', 7], ['feet', 8]]

function draw (c = cv.value, W = Math.min(1100, box.value?.clientWidth || 800), handles = true) {
  if (!c) return
  const img = usePhoto.value && studioImg.value
  c.width = W; c.height = Math.round(img ? W * img.naturalHeight / img.naturalWidth : W * 0.75)
  const g = c.getContext('2d'); const H = c.height
  g.fillStyle = '#fbf7ef'; g.fillRect(0, 0, W, H)
  if (img) { g.drawImage(img, 0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, W, H) }
  const top = B.top * H; const bot = B.bottom * H; const h = bot - top; const cx = B.x * W
  const ink = '#d23c18'; const soft = 'rgba(210,60,24,.75)'
  if (img) { g.shadowColor = 'rgba(255,255,255,.95)'; g.shadowBlur = 4 }
  g.lineWidth = Math.max(2, W / 500); g.font = `${Math.max(11, W / 75)}px sans-serif`
  const label = (txt, y) => { g.fillStyle = 'rgba(255,255,255,.85)'; const w = g.measureText(txt).width + 10; const lx = Math.min(W - w - 4, cx + h * (kind.value === 'face' ? 0.42 : 0.28) + 8); g.fillRect(lx, y - 9, w, 18); g.fillStyle = '#7a1f12'; g.fillText(txt, lx + 5, y + 4) }
  if (kind.value === 'face') {
    const fw = h * 0.72
    g.strokeStyle = ink; g.beginPath(); g.ellipse(cx, top + h * 0.5, fw / 2, h / 2, 0, 0, Math.PI * 2); g.stroke()
    g.strokeStyle = soft; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, bot); g.stroke()
    FACE.forEach(([k, f]) => { const y = top + h * f; g.strokeStyle = k === 'eyes' ? ink : soft; g.beginPath(); g.moveTo(cx - fw * 0.55, y); g.lineTo(cx + fw * 0.55, y); g.stroke(); label(t('studio.prop.' + k), y) })
    // five eye-widths across the eye line
    const ey = top + h * 0.5
    for (let i = 0; i <= 5; i++) { const x = cx - fw / 2 + fw * i / 5; g.strokeStyle = ink; g.beginPath(); g.moveTo(x, ey - 8); g.lineTo(x, ey + 8); g.stroke() }
    // ears between brows and nose
    g.strokeStyle = soft
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * fw * 0.53, top + h * 0.57, fw * 0.06, h * 0.14, 0, 0, Math.PI * 2); g.stroke() }
  } else {
    const u = h / 8
    g.strokeStyle = soft; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, bot); g.stroke()
    g.strokeStyle = ink; g.beginPath(); g.ellipse(cx, top + u / 2, u * 0.36, u / 2, 0, 0, Math.PI * 2); g.stroke()
    // shoulders about two heads wide, hips a little less
    g.beginPath(); g.moveTo(cx - u, top + u * 1.45); g.lineTo(cx + u, top + u * 1.45); g.stroke()
    g.beginPath(); g.moveTo(cx - u * 0.8, top + u * 4); g.lineTo(cx + u * 0.8, top + u * 4); g.stroke()
    FIGURE.forEach(([k, n]) => { const y = top + u * n; g.strokeStyle = soft; g.beginPath(); g.moveTo(cx - u * 1.2, y); g.lineTo(cx + u * 1.2, y); g.stroke(); label(n + ' · ' + t('studio.prop.' + k), y) })
  }
  g.shadowBlur = 0
  if (!handles) return
  for (const y of [top, bot]) { g.beginPath(); g.arc(cx, y, 11, 0, Math.PI * 2); g.fillStyle = '#ffd27a'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#24160a'; g.stroke() }
}
function pos (e) { const c = cv.value; const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] }
function down (e) {
  const [x, y] = pos(e); const c = cv.value; const tol = 26 / c.getBoundingClientRect().height
  if (Math.abs(y - B.top) < tol && Math.abs(x - B.x) < 0.08) drag = { k: 'top' }
  else if (Math.abs(y - B.bottom) < tol && Math.abs(x - B.x) < 0.08) drag = { k: 'bottom' }
  else if (y > B.top && y < B.bottom) drag = { k: 'move', dx: x - B.x, dy: y - B.top, h: B.bottom - B.top }
  else return
  e.target.setPointerCapture?.(e.pointerId)
}
function move (e) {
  if (!drag) return
  const [x, y] = pos(e)
  if (drag.k === 'top') B.top = Math.min(B.bottom - 0.05, Math.max(0, y))
  else if (drag.k === 'bottom') B.bottom = Math.max(B.top + 0.05, Math.min(1, y))
  else { B.x = Math.min(1, Math.max(0, x - drag.dx)); B.top = Math.min(1 - drag.h, Math.max(0, y - drag.dy)); B.bottom = B.top + drag.h }
  draw()
}
function up () { drag = null }
function print () { const c = document.createElement('canvas'); draw(c, 2000, false); printImage(c.toDataURL('image/png'), t('studio.tools.proportions')) }
watch([kind, usePhoto], () => draw())
watch(kind, k => { if (k === 'figure') { B.top = 0.04; B.bottom = 0.96 } else { B.top = 0.12; B.bottom = 0.88 } })
watch(studioImg, v => { if (v) usePhoto.value = true; nextTick(() => draw()) })
const onResize = () => draw()
onMounted(() => { nextTick(() => draw()); window.addEventListener('resize', onResize) })
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<style scoped lang="scss">
@import './tool.scss';
.prop { touch-action: none; cursor: grab; }
</style>
