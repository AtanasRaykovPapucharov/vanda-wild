<template>
  <!-- grid for copying a picture onto paper or canvas, plus a ruler for angles and proportions -->
  <div class="tool">
    <div class="controls">
      <div class="ctl grow">
        <span class="lbl">{{ $t('studio.grid.cells', { n: cols }) }}</span>
        <q-slider v-model="cols" :min="2" :max="16" :step="1" color="primary" dense />
      </div>
      <q-toggle v-model="diag" :label="$t('studio.grid.diagonals')" color="primary" />
      <q-btn-toggle v-model="ink" no-caps unelevated rounded dense toggle-color="primary" color="deep-purple-1" text-color="deep-purple-4"
        :options="[{ label: $t('studio.grid.light'), value: 'light' }, { label: $t('studio.grid.dark'), value: 'dark' }]" />
    </div>
    <div class="controls">
      <div class="ctl">
        <span class="lbl">{{ $t('studio.grid.paper') }}</span>
        <q-input v-model.number="paperW" type="number" dense outlined suffix="cm" style="width: 92px" :min="5" :max="300" />
        <span>×</span>
        <span class="calc">{{ paperH }} cm</span>
      </div>
      <span class="hint">{{ $t('studio.grid.cellSize', { n: cellCm }) }}</span>
    </div>
    <div class="controls">
      <q-toggle v-model="ruler" :label="$t('studio.grid.ruler')" color="primary" icon="straighten" />
      <span v-if="ruler" class="hint">{{ $t('studio.grid.rulerHint') }}</span>
      <q-space />
      <q-btn v-if="lines.length" flat rounded no-caps color="secondary" icon="backspace" :label="$t('studio.grid.clear')" @click="lines = []; unit = 0" />
      <q-btn flat rounded no-caps color="primary" icon="print" :disable="!studioImg" :label="$t('studio.print')" @click="print" />
    </div>

    <div v-if="studioImg" class="canvas-box" :class="{ measuring: ruler }" @pointerdown="down" @pointermove="move" @pointerup="up">
      <canvas ref="cv" />
    </div>
    <div v-else class="empty-hint">{{ $t('studio.needImage') }}</div>

    <div v-if="lines.length" class="measures">
      <div v-for="(l, i) in lines" :key="i" class="measure">
        <span class="n">{{ i + 1 }}</span>
        <span>{{ $t('studio.grid.angle', { a: angle(l) }) }}</span>
        <span>{{ unit ? $t('studio.grid.times', { n: (len(l) / unit).toFixed(2) }) : $t('studio.grid.length', { n: Math.round(len(l) / diagLen * 100) }) }}</span>
        <q-btn flat dense no-caps size="sm" :color="unit === len(l) ? 'accent' : 'primary'" :label="$t('studio.grid.setUnit')" @click="unit = len(l)" />
      </div>
      <div class="hint">{{ $t('studio.grid.unitHint') }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { studioImg } from 'src/composables/studioImage'
import { printImage } from 'src/utils/printImage'

const { t } = useI18n()
const cols = ref(6)
const diag = ref(false)
const ink = ref('light')
const ruler = ref(false)
const paperW = ref(30)
const lines = ref([]) // [{ a: [x, y], b: [x, y] }] in canvas pixels
const unit = ref(0)
const cv = ref(null)
let drag = null

const rows = computed(() => { const img = studioImg.value; return img ? Math.max(1, Math.round(cols.value * img.naturalHeight / img.naturalWidth)) : cols.value })
const paperH = computed(() => { const img = studioImg.value; return img ? Math.round(paperW.value * img.naturalHeight / img.naturalWidth * 10) / 10 : 0 })
const cellCm = computed(() => Math.round(paperW.value / cols.value * 10) / 10)
const len = (l) => Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1])
const angle = (l) => { let a = -Math.atan2(l.b[1] - l.a[1], l.b[0] - l.a[0]) * 180 / Math.PI; if (a < 0) a += 180; return Math.round(a > 90 ? 180 - a : a) }
const diagLen = computed(() => { const c = cv.value; return c ? c.width : 1 })

function draw (scale = 1, target = cv.value) {
  const img = studioImg.value
  if (!img || !target) return
  const W = scale === 1 ? Math.min(1100, target.parentElement.clientWidth) : img.naturalWidth
  target.width = W; target.height = Math.round(img.naturalHeight * W / img.naturalWidth)
  const g = target.getContext('2d')
  g.drawImage(img, 0, 0, target.width, target.height)
  const cw = target.width / cols.value; const ch = target.height / rows.value
  g.lineWidth = Math.max(1, W / 700)
  g.strokeStyle = ink.value === 'light' ? 'rgba(255,255,255,.85)' : 'rgba(10,10,10,.8)'
  g.beginPath()
  for (let i = 1; i < cols.value; i++) { g.moveTo(i * cw, 0); g.lineTo(i * cw, target.height) }
  for (let j = 1; j < rows.value; j++) { g.moveTo(0, j * ch); g.lineTo(target.width, j * ch) }
  g.stroke()
  if (diag.value) {
    g.globalAlpha = 0.5; g.beginPath()
    for (let i = 0; i < cols.value; i++) for (let j = 0; j < rows.value; j++) { g.moveTo(i * cw, j * ch); g.lineTo((i + 1) * cw, (j + 1) * ch); g.moveTo((i + 1) * cw, j * ch); g.lineTo(i * cw, (j + 1) * ch) }
    g.stroke(); g.globalAlpha = 1
  }
  // numbers along the edges, to find the same square on the paper
  g.font = `${Math.max(10, Math.round(cw / 5))}px sans-serif`
  g.fillStyle = g.strokeStyle
  for (let i = 0; i < cols.value; i++) g.fillText(String(i + 1), i * cw + 4, Math.max(12, cw / 5) + 2)
  for (let j = 1; j < rows.value; j++) g.fillText(String.fromCharCode(65 + (j % 26)), 4, j * ch + Math.max(12, cw / 5) + 2)
  if (scale !== 1) return
  // ruler lines
  lines.value.forEach((l, i) => {
    g.strokeStyle = '#ffd27a'; g.lineWidth = 3; g.setLineDash([]); g.beginPath(); g.moveTo(...l.a); g.lineTo(...l.b); g.stroke()
    for (const p of [l.a, l.b]) { g.beginPath(); g.arc(p[0], p[1], 5, 0, Math.PI * 2); g.fillStyle = '#ffd27a'; g.fill() }
    g.fillStyle = '#24160a'; g.beginPath(); const mx = (l.a[0] + l.b[0]) / 2; const my = (l.a[1] + l.b[1]) / 2
    g.arc(mx, my, 11, 0, Math.PI * 2); g.fillStyle = '#ffd27a'; g.fill(); g.fillStyle = '#24160a'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), mx, my); g.textAlign = 'start'; g.textBaseline = 'alphabetic'
  })
  if (drag) { g.strokeStyle = '#ffd27a'; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(...drag.a); g.lineTo(...drag.b); g.stroke(); g.setLineDash([]) }
}
function pos (e) { const c = cv.value; const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height] }
function down (e) { if (!ruler.value) return; e.target.setPointerCapture?.(e.pointerId); const p = pos(e); drag = { a: p, b: p }; draw() }
function move (e) { if (!drag) return; drag.b = pos(e); draw() }
function up () { if (!drag) return; if (len(drag) > 8) lines.value.push(drag); drag = null; draw() }
function print () {
  const c = document.createElement('canvas'); draw(2, c)
  printImage(c.toDataURL('image/jpeg', 0.92), t('studio.tools.grid'))
}
watch([cols, diag, ink, lines], () => draw(), { deep: true })
watch(studioImg, () => { lines.value = []; unit.value = 0; nextTick(() => draw()) })
onMounted(() => nextTick(() => draw()))
</script>

<style scoped lang="scss">
@import './tool.scss';
.measuring { cursor: crosshair; touch-action: none; }
.calc { font-weight: 700; }
.measures { display: grid; gap: 6px; }
.measure { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding: 6px 10px; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--line);
  .n { width: 24px; height: 24px; border-radius: 50%; background: #ffd27a; color: #24160a; display: grid; place-items: center; font: 700 .75rem var(--sans); } }
</style>
