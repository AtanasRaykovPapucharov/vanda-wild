<template>
  <div class="tool">
    <div class="grades-scroll">
    <svg viewBox="0 0 640 150" class="svg" role="group" :aria-label="t('course.tools.grades.pick')">
      <text x="10" y="18" class="lbl">{{ t('course.tools.grades.hard') }}</text>
      <text x="630" y="18" text-anchor="end" class="lbl">{{ t('course.tools.grades.soft') }}</text>
      <g v-for="(g, i) in grades" :key="g.name" :transform="`translate(${10 + i * 44.6} 30)`" class="g" :class="{ pick: picks.includes(g.name), sel: sel === g.name }"
        role="button" tabindex="0" :aria-pressed="sel === g.name" :aria-label="g.name" @click="sel = g.name" @keydown.enter.space.prevent="sel = g.name">
        <rect width="40" height="70" rx="4" :fill="g.color" />
        <path :d="stroke(i)" :stroke="g.color" :stroke-width="1 + i * 0.25" fill="none" stroke-linecap="round" transform="translate(0 78)" />
        <text x="20" y="114" text-anchor="middle" class="gn">{{ g.name }}</text>
      </g>
    </svg>
    </div>
    <div class="row items-center q-gutter-sm q-mt-xs">
      <q-chip v-for="p in picks" :key="p" dense color="primary" text-color="white" icon="star" clickable @click="sel = p">{{ p }}</q-chip>
      <span class="text-caption text-ink-soft">{{ t('course.tools.grades.hint') }}</span>
    </div>

    <!-- a strip of paper to scribble on with the chosen pencil -->
    <div class="pad-head row items-center q-mt-md">
      <q-icon name="edit" class="q-mr-xs" />
      <span class="col">{{ t('course.tools.grades.pad', { g: sel }) }}</span>
      <q-btn flat dense no-caps icon="layers_clear" :label="t('course.tools.grades.clear')" @click="clearPad" />
    </div>
    <canvas ref="pad" class="pad" :width="PW" :height="PH" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @pointerleave="up" />
    <div class="row items-center q-gutter-sm q-mt-sm">
      <q-btn class="btn-paint" color="primary" unelevated no-caps icon="brush" :label="t('course.tools.grades.open')"
        :to="{ name: 'sketchbook', query: { course: 'pencils', grade: sel } }" />
      <span class="text-caption text-ink-soft">{{ t('course.tools.grades.openHint') }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { GRADE_NAMES, gradeInfo, pencilStroke } from 'src/utils/pencils'
const { t } = useI18n()
const grades = GRADE_NAMES.map(gradeInfo)
const picks = ['4H', 'HB', '4B']
const sel = ref('HB')
const stroke = (i) => `M4 6 Q 12 ${-2 - (i % 3)} 20 6 T 36 6`

const PW = 1280
const PH = 260
const pad = ref(null)
let ctx = null
let last = null

function paper () {
  ctx.globalAlpha = 1
  ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, PW, PH)
  // faint paper tooth
  ctx.fillStyle = '#e9e1d2'
  for (let i = 0; i < 900; i++) { ctx.globalAlpha = 0.25; ctx.fillRect(Math.random() * PW, Math.random() * PH, 1, 1) }
  ctx.globalAlpha = 1
}
onMounted(() => { ctx = pad.value.getContext('2d'); paper() })
function clearPad () { paper() }

function at (e) {
  const r = pad.value.getBoundingClientRect()
  return { x: (e.clientX - r.left) * PW / r.width, y: (e.clientY - r.top) * PH / r.height }
}
function down (e) {
  pad.value.setPointerCapture?.(e.pointerId)
  last = at(e)
  draw(last, last, e)
}
function move (e) {
  if (!last) return
  const p = at(e)
  draw(last, p, e)
  last = p
}
function up () { last = null }
function draw (a, b, e) {
  const g = gradeInfo(sel.value)
  // a pen or a stylus: pressing harder makes the line wider
  const press = e.pointerType === 'pen' && e.pressure ? 0.5 + e.pressure : 1
  pencilStroke(ctx, a, b, g.size * 1.6 * press, g.soft, g.color)
}
</script>

<style scoped>
.grades-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: thin; }
.svg { width: 100%; min-width: 600px; height: auto; display: block; }
.lbl { font: 600 13px var(--serif-body); fill: var(--text-soft); }
.gn { font: 700 13px var(--serif-display); fill: var(--text); }
.g { cursor: pointer; outline: none; }
.g:focus-visible rect { stroke: var(--accent-text); stroke-width: 3; }
.g.pick rect { stroke: var(--red); stroke-width: 3; }
.g.sel rect { stroke: #e3a83c; stroke-width: 4; }
.pad-head { font: 600 .9rem var(--sans); color: var(--text); }
.pad {
  display: block; width: 100%; height: auto; aspect-ratio: 1280 / 260; margin-top: 6px;
  border-radius: 10px; border: 1px solid var(--line); cursor: crosshair; touch-action: none;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, .12);
}
</style>
