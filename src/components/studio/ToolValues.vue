<template>
  <!-- values: the picture in 2, 3 or 5 tones, to see the composition without colour -->
  <div class="tool">
    <div class="controls">
      <div class="ctl">
        <span class="lbl">{{ $t('studio.values.levels') }}</span>
        <q-btn-toggle v-model="levels" no-caps unelevated rounded dense toggle-color="primary" color="deep-purple-1" text-color="deep-purple-4"
          :options="[{ label: '2', value: 2 }, { label: '3', value: 3 }, { label: '5', value: 5 }]" />
      </div>
      <div class="ctl grow">
        <span class="lbl">{{ $t('studio.values.shift') }}</span>
        <q-slider v-model="shift" :min="-0.25" :max="0.25" :step="0.01" color="primary" dense />
      </div>
      <q-toggle v-model="squint" :label="$t('studio.values.squint')" color="primary" />
      <q-toggle v-model="split" :label="$t('studio.values.compare')" color="primary" />
    </div>
    <div v-if="studioImg" ref="box" class="canvas-box" @pointerdown="dragSplit" @pointermove="dragSplit">
      <canvas ref="cv" />
      <div v-if="split" class="split-line" :style="{ left: cut * 100 + '%' }"><span /></div>
    </div>
    <div v-else class="empty-hint">{{ $t('studio.needImage') }}</div>
    <div v-if="studioImg" class="swatches">
      <span v-for="(v, i) in tones" :key="i" class="tone" :style="{ background: v.css, color: v.ink }">{{ v.pct }}%</span>
      <span class="hint">{{ $t('studio.values.hint') }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import { studioImg } from 'src/composables/studioImage'

const levels = ref(3)
const shift = ref(0)
const squint = ref(false)
const split = ref(false)
const cut = ref(0.5)
const cv = ref(null)
const box = ref(null)
const tones = ref([])
let source = null // ImageData of the original, fitted

function fit () {
  const img = studioImg.value
  if (!img || !cv.value) return
  const W = Math.min(1100, box.value?.clientWidth || 800)
  const k = W / img.naturalWidth
  const c = cv.value
  c.width = W; c.height = Math.round(img.naturalHeight * k)
  const g = c.getContext('2d', { willReadFrequently: true })
  g.filter = squint.value ? `blur(${Math.max(2, W / 120)}px)` : 'none'
  g.drawImage(img, 0, 0, c.width, c.height)
  g.filter = 'none'
  source = g.getImageData(0, 0, c.width, c.height)
  draw()
}
function draw () {
  const c = cv.value
  if (!c || !source) return
  const g = c.getContext('2d')
  const out = new ImageData(new Uint8ClampedArray(source.data), source.width, source.height)
  const d = out.data
  const n = levels.value
  const greys = Array.from({ length: n }, (_, i) => Math.round(255 * i / (n - 1)))
  const counts = new Array(n).fill(0)
  const from = split.value ? Math.round(cut.value * source.width) : 0
  for (let i = 0; i < d.length; i += 4) {
    const x = (i / 4) % source.width
    let y = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255 + shift.value
    y = Math.min(0.9999, Math.max(0, y))
    const lv = Math.floor(y * n)
    counts[lv]++
    if (x < from) continue
    d[i] = d[i + 1] = d[i + 2] = greys[lv]
  }
  g.putImageData(out, 0, 0)
  const total = counts.reduce((a, b) => a + b, 0) || 1
  tones.value = greys.map((v, i) => ({ css: `rgb(${v},${v},${v})`, ink: v > 120 ? '#111' : '#fff', pct: Math.round(counts[i] / total * 100) }))
}
function dragSplit (e) {
  if (!split.value || (e.type === 'pointermove' && !e.buttons)) return
  const r = box.value.getBoundingClientRect()
  cut.value = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
}
watch([levels, shift, split, cut], draw)
watch([studioImg, squint], () => nextTick(fit))
onMounted(() => nextTick(fit))
</script>

<style scoped lang="scss">
@import './tool.scss';
.split-line { position: absolute; top: 0; bottom: 0; width: 2px; background: #ffd27a; pointer-events: none;
  span { position: absolute; top: 50%; left: -11px; width: 24px; height: 24px; border-radius: 50%; background: #ffd27a; box-shadow: 0 0 0 3px rgba(0, 0, 0, .4); } }
.canvas-box { touch-action: none; }
.tone { display: inline-grid; place-items: center; min-width: 52px; height: 32px; border-radius: 8px; font: 600 .75rem var(--sans); border: 1px solid var(--line); }
</style>
