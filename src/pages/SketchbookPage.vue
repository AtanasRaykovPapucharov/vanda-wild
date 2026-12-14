<template>
  <q-page class="page-wrap sketch-page" @keydown="onKey" tabindex="-1">
    <h2 class="page-title q-mb-md"><span class="brush-underline">{{ $t('sketch.title') }}</span>
      <span class="sub">{{ $t('sketch.intro') }}</span>
    </h2>

    <div v-if="tag" class="q-mb-md">
      <q-chip color="secondary" text-color="white" icon="school" removable @remove="$router.replace({ query: {} })">
        {{ $t('sketch.forLesson') }}: {{ tag.title }}
      </q-chip>
    </div>

    <!-- tool strip -->
    <div class="paper-card strip q-pa-sm q-mb-md">
      <div class="tool-row">
        <q-btn v-for="tl in BRUSHES" :key="tl.id" :icon="tl.icon" round flat dense size="md"
          :class="{ on: tool === tl.id }" :aria-label="$t('sketch.t_' + tl.id)" @click="setTool(tl.id)">
          <q-tooltip>{{ $t('sketch.t_' + tl.id) }}</q-tooltip>
        </q-btn>
        <q-separator vertical class="q-mx-xs" />
        <q-btn v-for="tl in SHAPES" :key="tl.id" :icon="tl.icon" round flat dense size="md"
          :class="{ on: tool === tl.id }" :aria-label="$t('sketch.t_' + tl.id)" @click="setTool(tl.id)">
          <q-tooltip>{{ $t('sketch.t_' + tl.id) }}</q-tooltip>
        </q-btn>
        <q-space />
        <q-btn round flat dense icon="undo" :disable="!undoStack.length" @click="undo"><q-tooltip>{{ $t('sketch.undo') }}</q-tooltip></q-btn>
        <q-btn round flat dense icon="redo" :disable="!redoStack.length" @click="redo"><q-tooltip>{{ $t('sketch.redo') }}</q-tooltip></q-btn>
        <q-btn round flat dense icon="delete_sweep" @click="askClear"><q-tooltip>{{ $t('sketch.clear') }}</q-tooltip></q-btn>
      </div>
    </div>

    <div class="row q-col-gutter-lg">
      <!-- left panel -->
      <div class="col-12 col-md-3 sk-panel">
        <div class="paper-card q-pa-md panel">
          <!-- pencil grade and colour: drop-downs showing the current choice -->
          <template v-if="tool === 'pencil'">
            <div class="tool-label">{{ $t('sketch.grade') }}</div>
            <button type="button" class="dd" :aria-label="$t('sketch.grade')">
              <span class="lead lg" :style="{ background: grade ? gradeInfo(grade).color : color }" />
              <span class="dd-val">{{ grade || '–' }}</span>
              <q-icon name="expand_more" size="20px" class="dd-caret" />
              <q-menu anchor="bottom left" self="top left" :offset="[0, 6]" class="dd-menu" max-width="300px">
                <div class="q-pa-sm">
                  <div class="grades">
                    <button v-for="g in GRADE_NAMES" :key="g" v-close-popup type="button" class="grade" :class="{ on: grade === g }" :aria-pressed="grade === g" @click="applyGrade(g)">
                      <span class="lead" :style="{ background: gradeInfo(g).color }" />{{ g }}
                    </button>
                  </div>
                  <div class="text-caption text-ink-soft q-px-xs">{{ $t('sketch.gradeHint') }}</div>
                </div>
              </q-menu>
            </button>
          </template>

          <div class="tool-label" :class="{ 'q-mt-md': tool === 'pencil' }">{{ $t('sketch.color') }}</div>
          <button type="button" class="dd" :aria-label="$t('sketch.color')">
            <span class="dd-swatch" :style="{ background: color }" />
            <span class="dd-val mono">{{ color.toUpperCase() }}</span>
            <q-icon name="expand_more" size="20px" class="dd-caret" />
            <q-menu anchor="bottom left" self="top left" :offset="[0, 6]" class="dd-menu" max-width="300px">
              <div class="q-pa-sm" style="width: 268px">
                <div class="swatches">
                  <button v-for="c in COLORS" :key="c" v-close-popup class="swatch" :class="{ on: color === c }" :style="{ background: c }" :aria-label="c" @click="pickColor(c)" />
                </div>
                <div class="values q-mt-sm">
                  <button v-for="g in GRAYS" :key="g" v-close-popup class="val" :class="{ on: color === g }" :style="{ background: g }" :aria-label="g" @click="pickColor(g)" />
                </div>
                <div class="text-caption text-ink-soft">{{ $t('sketch.values') }}</div>
                <div v-if="recent.length" class="q-mt-sm">
                  <div class="text-caption text-ink-soft">{{ $t('sketch.recent') }}</div>
                  <div class="row q-gutter-xs">
                    <button v-for="c in recent" :key="'r' + c" v-close-popup class="swatch sm" :style="{ background: c }" :aria-label="c" @click="pickColor(c)" />
                  </div>
                </div>
                <div class="text-caption text-ink-soft q-mt-sm">{{ $t('sketch.custom') }}</div>
                <q-color v-model="color" no-header-tabs no-footer default-view="spectrum" format-model="hex" class="dd-color" @update:model-value="grade = null" />
              </div>
            </q-menu>
          </button>

          <div class="tool-label q-mt-md">{{ $t('sketch.size') }} · {{ size }}</div>
          <q-slider v-model="size" :min="1" :max="60" color="primary" />
          <div class="tool-label">{{ $t('sketch.opacity') }} · {{ Math.round(opacity * 100) }}%</div>
          <q-slider v-model="opacity" :min="0.05" :max="1" :step="0.05" color="primary" />

          <div class="tool-label">{{ $t('sketch.paper') }}</div>
          <div class="row q-gutter-xs q-mb-md">
            <button v-for="p in PAPERS" :key="p" class="swatch paper" :class="{ on: paper === p }" :style="{ background: p }" @click="setPaper(p)" />
          </div>

          <q-separator class="q-my-sm" />
          <div class="tool-label">{{ $t('sketch.options') }}</div>
          <q-toggle v-model="symmetry" dense :label="$t('sketch.symmetry')" color="primary" class="q-mb-xs" />
          <q-select v-model="guide" dense outlined emit-value map-options :options="GUIDES.map(g => ({ value: g, label: $t('sketch.g_' + g) }))" :label="$t('sketch.guides')" class="q-mb-sm" />
          <div class="tool-label q-mt-sm">{{ $t('sketch.view') }}</div>
          <q-toggle v-model="squint" dense :label="$t('sketch.squint')" color="secondary" />
          <q-toggle v-model="mirrorView" dense :label="$t('sketch.mirror')" color="secondary" />

          <q-separator class="q-my-md" />
          <div class="tool-actions">
            <q-btn class="btn-paint" color="primary" unelevated icon="bookmark_add" :label="$t('sketch.save')" @click="saveCanvas" />
            <q-btn class="btn-paint" color="secondary" outline icon="add_a_photo" :label="$t('sketch.upload')" @click="fileInput.click()" />
            <q-btn flat color="deep-purple-4" icon="download" no-caps :label="$t('sketch.download')" @click="downloadCanvas" />
          </div>
          <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onUpload">
          <div class="text-caption text-ink-soft q-mt-sm gt-sm">{{ $t('sketch.shortcuts') }}</div>
        </div>
      </div>

      <!-- canvas + reference -->
      <div class="col-12 col-md-9 sk-canvas">
        <div class="row q-col-gutter-md">
          <div :class="refSrc && refMode === 'side' ? 'col-12 col-lg-8' : 'col-12'">
            <div class="easel">
              <div class="canvas-box" :class="{ squint, flipped: mirrorView }" :style="{ background: paper }">
                <canvas ref="main" :width="W" :height="H" class="cv" />
                <img v-if="refSrc && refMode === 'trace'" :src="refSrc" class="trace" :style="{ opacity: traceOpacity }" alt="">
                <canvas ref="mirror" :width="W" :height="H" class="cv mirror-cv" :style="liveStyle" v-show="symmetry" />
                <canvas ref="live" :width="W" :height="H" class="cv live" :style="liveStyle" :class="'cur-' + tool"
                  @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @pointerleave="up" />
                <svg v-if="guide !== 'none'" class="guides" viewBox="0 0 1200 900" preserveAspectRatio="none">
                  <g stroke="#4e7fe0" stroke-opacity=".55" stroke-width="2" fill="none">
                    <template v-if="guide === 'thirds'"><line x1="400" y1="0" x2="400" y2="900" /><line x1="800" y1="0" x2="800" y2="900" /><line x1="0" y1="300" x2="1200" y2="300" /><line x1="0" y1="600" x2="1200" y2="600" /></template>
                    <template v-if="guide === 'grid'"><line v-for="i in 3" :key="'v' + i" :x1="i * 300" y1="0" :x2="i * 300" y2="900" /><line v-for="i in 3" :key="'h' + i" x1="0" :y1="i * 225" x2="1200" :y2="i * 225" /></template>
                    <template v-if="guide === 'center'"><line x1="600" y1="0" x2="600" y2="900" /><line x1="0" y1="450" x2="1200" y2="450" /><circle cx="600" cy="450" r="12" /></template>
                    <template v-if="guide === 'persp'"><line x1="0" y1="405" x2="1200" y2="405" stroke="#b3261e" /><line v-for="a in 24" :key="'p' + a" x1="600" y1="405" :x2="600 + Math.cos(a * Math.PI / 12) * 1500" :y2="405 + Math.sin(a * Math.PI / 12) * 1500" /></template>
                  </g>
                </svg>
              </div>
            </div>
          </div>
          <div v-if="refSrc && refMode === 'side'" class="col-12 col-lg-4">
            <div class="ref-side paper-card q-pa-sm"><img :src="refSrc" alt=""></div>
          </div>
        </div>

        <!-- reference & gesture timer -->
        <div class="row q-col-gutter-md q-mt-sm">
          <div class="col-12 col-sm-7">
            <div class="paper-card q-pa-md">
              <div class="tool-label"><q-icon name="image" class="q-mr-xs" />{{ $t('sketch.reference') }}</div>
              <q-btn-toggle v-model="refKind" no-caps dense unelevated rounded toggle-color="primary" color="deep-purple-1" text-color="deep-purple-4" class="q-mb-sm ref-toggle"
                :options="[{ value: 'none', label: $t('sketch.refNone') }, { value: 'painting', label: $t('sketch.refPainting') }, { value: 'upload', label: $t('sketch.refUpload') }]" @update:model-value="onRefKind" />
              <div v-if="refKind === 'painting'" class="thumbs q-mb-sm">
                <img v-for="(p, i) in PAINTINGS" :key="p.id" :src="p.src" :class="{ on: refIndex === i }" :title="content.paintings[p.id].title" alt="" @click="refIndex = i">
              </div>
              <template v-if="refKind !== 'none'">
                <q-option-group v-model="refMode" inline dense :options="[{ value: 'side', label: $t('sketch.side') }, { value: 'trace', label: $t('sketch.trace') }]" color="primary" />
                <div v-if="refMode === 'trace'" class="q-mt-xs"><div class="text-caption">{{ $t('sketch.traceOpacity') }}</div><q-slider v-model="traceOpacity" :min="0.05" :max="0.8" :step="0.05" color="primary" /></div>
              </template>
              <input ref="refInput" type="file" accept="image/*" class="hidden" @change="onRefUpload">
            </div>
          </div>
          <div class="col-12 col-sm-5">
            <div class="paper-card q-pa-md gesture">
              <div class="tool-label"><q-icon name="timer" class="q-mr-xs" />{{ $t('sketch.gesture') }}</div>
              <div class="text-caption text-ink-soft q-mb-sm">{{ $t('sketch.gestureHint') }}</div>
              <div class="row items-center q-gutter-sm">
                <q-btn-toggle v-model="gestureSec" dense unelevated rounded toggle-color="secondary" color="deep-purple-1" text-color="deep-purple-4" :options="[{ value: 30, label: '30s' }, { value: 60, label: '1m' }, { value: 120, label: '2m' }]" :disable="running" />
                <q-btn :color="running ? 'negative' : 'secondary'" unelevated rounded :icon="running ? 'stop' : 'play_arrow'" :label="running ? $t('sketch.stop') : $t('sketch.start')" @click="toggleGesture" />
              </div>
              <div v-if="running || poses" class="timer display q-mt-sm">
                <span :class="{ low: remaining <= 5 && running }">{{ fmt(remaining) }}</span>
                <span class="poses">· {{ poses }} {{ $t('sketch.poses') }}</span>
              </div>
              <q-linear-progress v-if="running" :value="remaining / gestureSec" color="secondary" rounded class="q-mt-xs" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- gallery -->
    <h3 class="display q-mt-xl q-mb-md gallery-h">{{ $t('sketch.gallery') }} <span class="text-ink-soft">· {{ sketch.sketches.length }}/{{ MAX_SKETCHES }}</span></h3>
    <div v-if="!sketch.sketches.length" class="paper-card q-pa-lg text-center text-ink-soft hand empty">{{ $t('sketch.empty') }}</div>
    <div v-else class="row q-col-gutter-md">
      <div v-for="(s, i) in sketch.sketches" :key="s.id" class="col-6 col-sm-4 col-md-3">
        <div class="polaroid" :style="{ transform: `rotate(${(i % 5 - 2) * 0.8}deg)` }" @click="view = s">
          <img :src="s.dataUrl" alt="">
          <div class="cap hand">
            {{ new Date(s.date).toLocaleDateString(locale) }}<span v-if="tagTitle(s)"> · {{ tagTitle(s) }}</span>
          </div>
        </div>
      </div>
    </div>

    <q-dialog :model-value="!!view" @update:model-value="v => !v && (view = null)">
      <q-card v-if="view" class="paper-card" style="max-width: 900px; width: 95vw">
        <img :src="view.dataUrl" style="width: 100%; display: block" alt="">
        <q-card-actions align="between">
          <q-btn flat color="negative" icon="delete" :label="$t('sketch.delete')" @click="del(view)" />
          <div>
            <q-btn flat icon="download" :label="$t('sketch.download')" @click="downloadUrl(view.dataUrl)" />
            <q-btn flat color="primary" :label="$t('common.close')" v-close-popup />
          </div>
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useSketchStore, MAX_SKETCHES } from 'stores/sketch'
import { useGameStore } from 'stores/game'
import { useCourseStore } from 'stores/course'
import { useContent } from 'src/content'
import { useCourseContent } from 'src/content/course'
import { PAINTINGS } from 'src/content/structure'
import { sketchDraft } from 'src/composables/ui'
import { GRADE_NAMES, gradeInfo, pencilStroke } from 'src/utils/pencils'

const $q = useQuasar()
const { t, locale } = useI18n()
const route = useRoute()
const sketch = useSketchStore()
const game = useGameStore()
const course = useCourseStore()
const c = useContent()
const cc = useCourseContent()
const content = computed(() => c.value)

// ── what this drawing is for (story lesson or course lesson) ──
const tag = computed(() => {
  if (route.query.lesson && content.value.lessons[route.query.lesson]) return { kind: 'lesson', id: route.query.lesson, title: content.value.lessons[route.query.lesson].title }
  if (route.query.course && cc.value.lessons[route.query.course]) return { kind: 'course', id: route.query.course, title: cc.value.lessons[route.query.course].title }
  return null
})
const tagTitle = (s) => s.lesson ? content.value.lessons[s.lesson]?.title : s.course ? cc.value.lessons[s.course]?.title : ''

// ── constants ──
const W = 1200
const H = 900
const BRUSHES = [
  { id: 'pencil', icon: 'edit' }, { id: 'pen', icon: 'history_edu' }, { id: 'marker', icon: 'border_color' },
  { id: 'charcoal', icon: 'gesture' }, { id: 'water', icon: 'water_drop' }, { id: 'spray', icon: 'grain' },
  { id: 'hatch', icon: 'texture' }, { id: 'eraser', icon: 'auto_fix_normal' }
]
const SHAPES = [{ id: 'line', icon: 'horizontal_rule' }, { id: 'rect', icon: 'crop_square' }, { id: 'ellipse', icon: 'radio_button_unchecked' }, { id: 'fill', icon: 'format_color_fill' }, { id: 'picker', icon: 'colorize' }]
const COLORS = ['#231c1a', '#7d1a14', '#b3261e', '#e0563a', '#c8541b', '#e1a33b', '#f3d9a4', '#e8b48a', '#3e5b3a', '#7a9a5a', '#8fb3d9', '#2a5ca8', '#1f3f78', '#5b3a6e', '#fffdf7']
const GRAYS = Array.from({ length: 9 }, (_, i) => { const v = Math.round(255 - i * 29); const h = v.toString(16).padStart(2, '0'); return `#${h}${h}${h}` })
const PAPERS = ['#fffdf7', '#f3e6cc', '#e9eef6', '#d9c7a7', '#1d1a22']
const GUIDES = ['none', 'thirds', 'grid', 'center', 'persp']

// ── state ──
const main = ref(null)
const live = ref(null)
const mirror = ref(null)
const fileInput = ref(null)
const refInput = ref(null)
const tool = ref('pencil')
// pencil grade (6H … 9B): sets the graphite tone, the width and how grainy the line is
const grade = ref(null)
function applyGrade (g) {
  const info = gradeInfo(g)
  if (!info) return
  grade.value = g
  tool.value = 'pencil'
  color.value = info.color
  size.value = info.size
  opacity.value = 1
}
const prevTool = ref('pencil')
const color = ref('#231c1a')
const recent = ref([])
const size = ref(6)
const opacity = ref(1)
const paper = ref('#fffdf7')
const symmetry = ref(false)
const guide = ref('none')
const squint = ref(false)
const mirrorView = ref(false)
const undoStack = ref([])
const redoStack = ref([])
const view = ref(null)
// reference
const refKind = ref('none')
const refIndex = ref(0)
const refUpload = ref(null)
const refMode = ref('side')
const traceOpacity = ref(0.3)
const refSrc = computed(() => refKind.value === 'painting' ? PAINTINGS[refIndex.value].src : refKind.value === 'upload' ? refUpload.value : null)
// gesture timer
const gestureSec = ref(30)
const running = ref(false)
const remaining = ref(30)
const poses = ref(0)
let timer = null

let ctxM, ctxL, ctxR
let drawing = false
let pts = []
let start = null
let lastW = 0
let lastT = 0
let hatchAcc = 0

const isMultiply = computed(() => ['marker', 'water'].includes(tool.value))
const liveStyle = computed(() => ({
  opacity: tool.value === 'eraser' ? 1 : opacity.value * (tool.value === 'marker' ? 0.7 : 1),
  mixBlendMode: isMultiply.value ? 'multiply' : 'normal'
}))

onMounted(() => {
  ctxM = main.value.getContext('2d', { willReadFrequently: true })
  ctxL = live.value.getContext('2d')
  ctxR = mirror.value.getContext('2d')
  if (sketchDraft.paper) paper.value = sketchDraft.paper
  fillPaper()
  if (sketchDraft.dataUrl) {
    const img = new Image()
    img.onload = () => ctxM.drawImage(img, 0, 0, W, H)
    img.src = sketchDraft.dataUrl
  }
  window.addEventListener('keydown', onKey)
})
// opened from the "Pencils" lesson: start with the pencil it had chosen
watch(() => route.query.grade, (g) => { if (g) applyGrade(String(g)) }, { immediate: true })
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearInterval(timer)
  try { sketchDraft.dataUrl = main.value.toDataURL('image/png'); sketchDraft.paper = paper.value } catch (e) { /* ignore */ }
})

function fillPaper () {
  ctxM.save(); ctxM.globalAlpha = 1; ctxM.globalCompositeOperation = 'source-over'
  ctxM.fillStyle = paper.value; ctxM.fillRect(0, 0, W, H); ctxM.restore()
}

function setTool (id) {
  if (id === 'picker') prevTool.value = tool.value
  tool.value = id
}
function pickColor (c) {
  color.value = c
  grade.value = null
  if (tool.value === 'eraser' || tool.value === 'picker') tool.value = prevTool.value === 'picker' ? 'pencil' : prevTool.value
}
function rememberColor () {
  recent.value = [color.value, ...recent.value.filter(x => x !== color.value)].slice(0, 8)
}

function setPaper (p) {
  pushUndo()
  const img = ctxM.getImageData(0, 0, W, H)
  const o = hexToRgb(paper.value); const n = hexToRgb(p); const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    if (Math.abs(d[i] - o[0]) < 4 && Math.abs(d[i + 1] - o[1]) < 4 && Math.abs(d[i + 2] - o[2]) < 4) { d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2] }
  }
  ctxM.putImageData(img, 0, 0)
  paper.value = p
  if (p === '#1d1a22' && color.value === '#231c1a') color.value = '#fffdf7'
}
function hexToRgb (h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }

function pos (e) {
  const r = live.value.getBoundingClientRect()
  let x = (e.clientX - r.left) * (W / r.width)
  if (mirrorView.value) x = W - x
  return { x, y: (e.clientY - r.top) * (H / r.height), t: e.timeStamp || performance.now(), p: e.pressure || 0.5 }
}

// ── history ──
function pushUndo () {
  undoStack.value.push(ctxM.getImageData(0, 0, W, H))
  if (undoStack.value.length > 15) undoStack.value.shift()
  redoStack.value = []
}
function undo () {
  const img = undoStack.value.pop(); if (!img) return
  redoStack.value.push(ctxM.getImageData(0, 0, W, H))
  ctxM.putImageData(img, 0, 0)
}
function redo () {
  const img = redoStack.value.pop(); if (!img) return
  undoStack.value.push(ctxM.getImageData(0, 0, W, H))
  ctxM.putImageData(img, 0, 0)
}

// ── pointer ──
function down (e) {
  e.preventDefault()
  const p = pos(e)
  if (tool.value === 'picker') {
    const d = ctxM.getImageData(Math.round(p.x), Math.round(p.y), 1, 1).data
    color.value = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('')
    tool.value = prevTool.value === 'picker' ? 'pencil' : prevTool.value
    return
  }
  if (tool.value === 'fill') {
    pushUndo(); floodFill(Math.round(p.x), Math.round(p.y)); rememberColor()
    return
  }
  live.value.setPointerCapture?.(e.pointerId)
  drawing = true
  pts = [p]; start = p; lastW = size.value; lastT = p.t; hatchAcc = 0
  pushUndo()
  ctxL.clearRect(0, 0, W, H)
  stamp(p, p)
  syncMirror()
}

function move (e) {
  if (!drawing) return
  const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]
  for (const ev of list) {
    const p = pos(ev)
    const last = pts[pts.length - 1]
    pts.push(p)
    stamp(last, p)
  }
  syncMirror()
}

function up () {
  if (!drawing) return
  drawing = false
  ctxM.save()
  ctxM.globalAlpha = tool.value === 'eraser' ? 1 : opacity.value * (tool.value === 'marker' ? 0.7 : 1)
  ctxM.globalCompositeOperation = isMultiply.value ? 'multiply' : 'source-over'
  ctxM.drawImage(live.value, 0, 0)
  if (symmetry.value) { ctxM.translate(W, 0); ctxM.scale(-1, 1); ctxM.drawImage(live.value, 0, 0) }
  ctxM.restore()
  ctxL.clearRect(0, 0, W, H)
  ctxR.clearRect(0, 0, W, H)
  if (tool.value !== 'eraser') rememberColor()
  pts = []
}

function syncMirror () {
  if (!symmetry.value) return
  ctxR.clearRect(0, 0, W, H)
  ctxR.save(); ctxR.translate(W, 0); ctxR.scale(-1, 1); ctxR.drawImage(live.value, 0, 0); ctxR.restore()
}

// ── brushes ──
function pathRedraw (width, col, cap = 'round') {
  ctxL.clearRect(0, 0, W, H)
  ctxL.lineCap = cap; ctxL.lineJoin = 'round'; ctxL.strokeStyle = col; ctxL.fillStyle = col; ctxL.lineWidth = width
  if (pts.length < 3) { ctxL.beginPath(); ctxL.arc(pts[0].x, pts[0].y, width / 2, 0, Math.PI * 2); ctxL.fill(); return }
  ctxL.beginPath(); ctxL.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2; const my = (pts[i].y + pts[i + 1].y) / 2
    ctxL.quadraticCurveTo(pts[i].x, pts[i].y, mx, my)
  }
  ctxL.stroke()
}

function along (a, b, step, fn) {
  const d = Math.hypot(b.x - a.x, b.y - a.y)
  const n = Math.max(1, Math.ceil(d / step))
  for (let i = 0; i <= n; i++) fn(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, d)
}

function stamp (a, b) {
  const s = size.value
  const col = color.value
  ctxL.globalCompositeOperation = 'source-over'
  switch (tool.value) {
    case 'pencil': {
      const soft = grade.value ? gradeInfo(grade.value).soft : 0.45
      pencilStroke(ctxL, a, b, s, soft, col)
      break
    }
    case 'pen': {
      const dt = Math.max(1, b.t - lastT); const v = Math.hypot(b.x - a.x, b.y - a.y) / dt
      const target = s * Math.min(1.6, Math.max(0.3, 1.5 - v * 0.6))
      const w = lastW + (target - lastW) * 0.35
      ctxL.strokeStyle = col; ctxL.lineCap = 'round'; ctxL.lineWidth = w
      ctxL.beginPath(); ctxL.moveTo(a.x, a.y); ctxL.lineTo(b.x, b.y); ctxL.stroke()
      lastW = w; lastT = b.t
      break
    }
    case 'marker':
      pathRedraw(s * 1.6, col, 'square')
      break
    case 'eraser':
      pathRedraw(s * 2.5, paper.value)
      break
    case 'charcoal': {
      ctxL.fillStyle = col
      along(a, b, Math.max(1, s * 0.3), (x, y) => {
        const n = Math.ceil(s * 2)
        for (let i = 0; i < n; i++) {
          ctxL.globalAlpha = 0.08 + Math.random() * 0.25
          ctxL.fillRect(x + (Math.random() - 0.5) * s * 1.4, y + (Math.random() - 0.5) * s * 0.5, 1 + Math.random() * 2, 1 + Math.random() * 2)
        }
      })
      ctxL.globalAlpha = 1
      break
    }
    case 'water': {
      const rgb = hexToRgb(col)
      along(a, b, Math.max(2, s * 0.35), (x, y) => {
        const r = s * 1.6
        const g = ctxL.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, `rgba(${rgb},0.10)`); g.addColorStop(0.7, `rgba(${rgb},0.06)`); g.addColorStop(1, `rgba(${rgb},0)`)
        ctxL.fillStyle = g; ctxL.beginPath(); ctxL.arc(x, y, r, 0, Math.PI * 2); ctxL.fill()
      })
      break
    }
    case 'spray': {
      ctxL.fillStyle = col
      const n = Math.ceil(s * 2.5)
      for (let i = 0; i < n; i++) {
        const r = Math.random() * s * 1.8; const an = Math.random() * Math.PI * 2
        ctxL.fillRect(b.x + Math.cos(an) * r, b.y + Math.sin(an) * r, 1.4, 1.4)
      }
      break
    }
    case 'hatch': {
      ctxL.strokeStyle = col; ctxL.lineCap = 'round'; ctxL.lineWidth = Math.max(1, s * 0.18)
      const gap = Math.max(4, s * 0.7)
      hatchAcc += Math.hypot(b.x - a.x, b.y - a.y)
      if (a === b || hatchAcc >= gap) {
        hatchAcc = 0
        const L = s * 2.2
        ctxL.beginPath(); ctxL.moveTo(b.x - L * 0.7, b.y + L * 0.7); ctxL.lineTo(b.x + L * 0.7, b.y - L * 0.7); ctxL.stroke()
      }
      break
    }
    case 'line': case 'rect': case 'ellipse': {
      ctxL.clearRect(0, 0, W, H)
      ctxL.strokeStyle = col; ctxL.lineWidth = Math.max(1, s * 0.5); ctxL.lineCap = 'round'
      ctxL.beginPath()
      if (tool.value === 'line') { ctxL.moveTo(start.x, start.y); ctxL.lineTo(b.x, b.y) }
      if (tool.value === 'rect') ctxL.rect(Math.min(start.x, b.x), Math.min(start.y, b.y), Math.abs(b.x - start.x), Math.abs(b.y - start.y))
      if (tool.value === 'ellipse') ctxL.ellipse((start.x + b.x) / 2, (start.y + b.y) / 2, Math.abs(b.x - start.x) / 2 || 1, Math.abs(b.y - start.y) / 2 || 1, 0, 0, Math.PI * 2)
      ctxL.stroke()
      break
    }
  }
}

// ── flood fill (scanline, with tolerance) ──
function floodFill (sx, sy) {
  if (sx < 0 || sy < 0 || sx >= W || sy >= H) return
  const img = ctxM.getImageData(0, 0, W, H); const d = img.data
  const i0 = (sy * W + sx) * 4
  const target = [d[i0], d[i0 + 1], d[i0 + 2]]
  const fill = hexToRgb(color.value)
  const a = opacity.value
  const tol = 48
  const same = (i) => Math.abs(d[i] - target[0]) + Math.abs(d[i + 1] - target[1]) + Math.abs(d[i + 2] - target[2]) <= tol
  if (Math.abs(fill[0] - target[0]) + Math.abs(fill[1] - target[1]) + Math.abs(fill[2] - target[2]) < 3) return
  const seen = new Uint8Array(W * H)
  const stack = [[sx, sy]]
  while (stack.length) {
    let [x, y] = stack.pop()
    let idx = y * W + x
    while (x >= 0 && !seen[idx] && same(idx * 4)) { x--; idx-- }
    x++; idx++
    let up = false; let dn = false
    while (x < W && !seen[idx] && same(idx * 4)) {
      seen[idx] = 1
      const k = idx * 4
      d[k] = d[k] * (1 - a) + fill[0] * a; d[k + 1] = d[k + 1] * (1 - a) + fill[1] * a; d[k + 2] = d[k + 2] * (1 - a) + fill[2] * a
      if (y > 0) { const u = idx - W; if (!seen[u] && same(u * 4)) { if (!up) { stack.push([x, y - 1]); up = true } } else up = false }
      if (y < H - 1) { const v = idx + W; if (!seen[v] && same(v * 4)) { if (!dn) { stack.push([x, y + 1]); dn = true } } else dn = false }
      x++; idx++
    }
  }
  ctxM.putImageData(img, 0, 0)
}

// ── keyboard ──
function onKey (e) {
  if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return
  const k = e.key.toLowerCase()
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return }
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (k === '[') size.value = Math.max(1, size.value - 2)
  if (k === ']') size.value = Math.min(60, size.value + 2)
  if (k === 'b') setTool('pencil')
  if (k === 'e') setTool('eraser')
}

// ── reference ──
function onRefKind (v) {
  if (v === 'upload') refInput.value.click()
}
function onRefUpload (e) {
  const f = e.target.files?.[0]
  if (!f) { if (!refUpload.value) refKind.value = 'none'; return }
  const img = new Image()
  img.onload = () => { refUpload.value = shrink(img, 1200, 0.85); URL.revokeObjectURL(img.src) }
  img.src = URL.createObjectURL(f)
  e.target.value = ''
}

// ── gesture timer ──
function toggleGesture () {
  if (running.value) { running.value = false; clearInterval(timer); return }
  if (refKind.value !== 'painting') { refKind.value = 'painting'; refMode.value = 'side' }
  poses.value = 0
  remaining.value = gestureSec.value
  running.value = true
  timer = setInterval(() => {
    remaining.value--
    if (remaining.value <= 0) {
      poses.value++
      refIndex.value = (refIndex.value + 1) % PAINTINGS.length
      remaining.value = gestureSec.value
      $q.notify({ message: t('sketch.timeUp'), icon: 'timer', color: 'secondary', classes: 'vw-toast', timeout: 1500 })
    }
  }, 1000)
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
watch(gestureSec, v => { if (!running.value) remaining.value = v })

// ── save / upload / download ──
function askClear () {
  $q.dialog({ message: t('sketch.confirmClear'), cancel: { label: t('common.cancel'), flat: true }, ok: { label: t('common.yes'), color: 'primary' } })
    .onOk(() => { pushUndo(); fillPaper() })
}

function shrink (source, maxW, quality = 0.8) {
  const ratio = Math.min(1, maxW / source.width)
  const cv = document.createElement('canvas')
  cv.width = Math.round(source.width * ratio); cv.height = Math.round(source.height * ratio)
  const cx = cv.getContext('2d')
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height)
  cx.drawImage(source, 0, 0, cv.width, cv.height)
  return cv.toDataURL('image/jpeg', quality)
}

function store (dataUrl, kind) {
  const tg = tag.value
  const res = sketch.add({ dataUrl, lesson: tg?.kind === 'lesson' ? tg.id : null, course: tg?.kind === 'course' ? tg.id : null, kind })
  if (res === 'ok') {
    $q.notify({ message: t('sketch.saved'), icon: 'bookmark_added', color: 'positive', classes: 'vw-toast' })
    if (tg?.kind === 'lesson' && game.s.lessons[tg.id] && !game.s.lessons[tg.id].task) game.lessonStep(tg.id, 'task')
    if (tg?.kind === 'course') course.step(tg.id, 'task')
  } else {
    $q.notify({ message: t('sketch.' + res, { n: MAX_SKETCHES }), icon: 'warning', color: 'negative', classes: 'vw-toast' })
  }
}

function saveCanvas () { store(shrink(main.value, 900, 0.78), 'drawing') }

function onUpload (e) {
  const f = e.target.files?.[0]
  if (!f) return
  const img = new Image()
  img.onload = () => { store(shrink(img, 1000, 0.78), 'photo'); URL.revokeObjectURL(img.src) }
  img.src = URL.createObjectURL(f)
  e.target.value = ''
}

function downloadUrl (url) {
  const a = document.createElement('a')
  a.href = url
  a.download = 'vanda-wild-sketch-' + Date.now() + (url.startsWith('data:image/png') ? '.png' : '.jpg')
  a.click()
}
function downloadCanvas () { downloadUrl(main.value.toDataURL('image/png')) }

function del (s) {
  $q.dialog({ message: t('sketch.confirmDelete'), cancel: { label: t('common.cancel'), flat: true }, ok: { label: t('common.yes'), color: 'negative' } })
    .onOk(() => { sketch.removeSketch(s.id); view.value = null })
}
</script>

<style scoped lang="scss">
.dd {
  display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 6px 10px 6px 8px;
  border-radius: 12px; border: 1px solid var(--line); background: rgba(127, 127, 127, .06); color: var(--text);
  cursor: pointer; font: 600 .95rem var(--sans); text-align: left;
  &:hover, &[aria-expanded='true'] { border-color: var(--accent-text); }
  &:focus-visible { outline: 2px solid var(--accent-text); outline-offset: 2px; }
}
.dd-val { flex: 1 1 auto; min-width: 0; }
.dd-val.mono { font-variant-numeric: tabular-nums; letter-spacing: .02em; }
.dd-caret { opacity: .7; }
.dd-swatch { width: 28px; height: 28px; border-radius: 8px; flex: none; box-shadow: inset 0 0 0 1px rgba(127, 127, 127, .45); }
.lead.lg { width: 18px; height: 18px; margin-left: 5px; flex: none; border-radius: 50%; box-shadow: 0 0 0 1px rgba(127, 127, 127, .5); }
.dd-color { width: 100%; max-width: none; box-shadow: none; margin-top: 4px; }
.grades { display: flex; flex-wrap: wrap; gap: 4px; margin: 4px 0 6px; }
.grade {
  display: inline-flex; align-items: center; gap: 4px; min-height: 32px; padding: 3px 9px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--line); background: transparent; color: var(--text); font: 600 .74rem var(--sans);
  .lead { width: 10px; height: 10px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(255, 255, 255, .35); }
  &:hover { border-color: var(--accent-text); }
  &.on { border-color: var(--accent-text); background: hsla(var(--ah), 70%, 55%, .16); box-shadow: inset 0 0 0 1px var(--accent-text); }
}
.sketch-page:focus { outline: none; }
.strip { position: sticky; top: 4px; z-index: 5; }
.tool-row { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; }
.tool-row .q-btn { color: var(--text-soft); }
.tool-row .q-btn.on { background: var(--red); color: #fff; }
.panel { position: sticky; top: 70px; }
.tool-label { font-family: var(--serif-display); font-weight: 700; font-size: 1rem; margin-bottom: 6px; }
.swatches { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.swatch {
  width: 100%; aspect-ratio: 1; border-radius: 50%; cursor: pointer;
  border: 2px solid var(--line); outline: 1px solid hsla(var(--nh), 40%, 80%, .18); outline-offset: -1px; box-shadow: inset 0 -2px 0 rgba(0, 0, 0, .15);
  transition: transform .15s;
  &.on { transform: scale(1.15); border: 3px solid var(--ochre); }
  &.paper { width: 32px; border-radius: 6px; }
  &.sm { width: 22px; height: 22px; aspect-ratio: auto; }
}
.values { display: flex; border-radius: 4px; overflow: hidden; border: 1px solid var(--line); }
.val { flex: 1; height: 22px; border: 0; cursor: pointer; }
.val.on { outline: 3px solid var(--ochre); outline-offset: -3px; }
.cur { border: 2px solid var(--line); color: #fff; text-shadow: 0 0 2px #000; }
.tool-actions { display: flex; flex-direction: column; gap: 8px; }
.tool-actions .btn-paint { font-size: 1rem; }
.easel { padding: 14px; background: linear-gradient(135deg, #6e4f37, #3b2a20); border-radius: 6px; box-shadow: var(--shadow-lift); }
.canvas-box {
  position: relative; width: 100%; aspect-ratio: 4 / 3; border-radius: 2px; overflow: hidden;
  box-shadow: inset 0 0 20px rgba(0, 0, 0, .12); transition: filter .3s, transform .3s;
  &.squint { filter: grayscale(1) blur(5px) contrast(1.2); }
  &.flipped { transform: scaleX(-1); }
}
.cv { position: absolute; inset: 0; width: 100%; height: 100%; }
.trace { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
.mirror-cv { pointer-events: none; }
.cv.live { touch-action: none; cursor: crosshair; }
.cv.cur-fill { cursor: cell; }
.cv.cur-picker { cursor: copy; }
.guides { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.ref-side img { display: block; width: 100%; max-height: 70vh; object-fit: contain; }
.thumbs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; }
.thumbs img { width: 56px; height: 56px; object-fit: cover; border-radius: 4px; cursor: pointer; opacity: .7; border: 2px solid transparent; flex: none; }
.thumbs img.on { opacity: 1; border-color: var(--red); }
.timer { font-size: 2rem; font-weight: 700; color: var(--blue-text); }
.timer .low { color: var(--red-hi); }
.timer .poses { font-size: 1rem; color: var(--text-soft); font-weight: 400; }
.gallery-h { font-size: 1.8rem; }
.empty { font-size: 1.6rem; }
.polaroid {
  background: #fff; padding: 8px 8px 30px; cursor: pointer; box-shadow: var(--shadow-soft);
  transition: transform .2s, box-shadow .2s; position: relative;
  img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; background: #eee; }
  .cap { position: absolute; left: 10px; right: 10px; bottom: 4px; font-size: 1.05rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #5e4f7a; }
  &:hover { transform: rotate(0) translateY(-3px) !important; box-shadow: var(--shadow-lift); }
}
@media (max-width: 1023px) {
  .sk-panel { order: 2; }
  .sk-canvas { order: 1; }
  .panel { position: static; }
  .tool-row { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
  .tool-row .q-btn { flex: none; }
  .easel { padding: 6px; }
}
@media (max-width: 599px) {
  .tool-row { flex-wrap: wrap; overflow: visible; justify-content: center; gap: 4px; }
  .tool-row .q-btn { width: 42px; height: 42px; padding: 0; }
  .tool-row > .q-separator, .tool-row > .q-space { display: none; }
  .strip { position: static; }
}
.ref-toggle { max-width: 100%; flex-wrap: wrap; :deep(.q-btn) { white-space: nowrap; } }
</style>
