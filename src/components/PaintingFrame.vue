<template>
  <figure class="painting-frame" :class="{ tilt }">
    <div class="frame cursor-pointer" @click="open = true">
      <div class="mat">
        <img :src="p.src" :alt="info.title" loading="lazy">
      </div>
    </div>
    <figcaption v-if="caption" class="caption">
      <span class="display">{{ quote(info.title) }}</span>
      <span class="by"> · Vanda Wild</span>
      <button v-if="postcard && POSTCARDS.enabled" type="button" class="pc-link" :aria-label="$t('postcard.cta')" @click="postcardFor = id">
        <q-icon name="local_post_office" size="16px" />
        <q-tooltip>{{ $t('postcard.cta') }}</q-tooltip>
      </button>
    </figcaption>

    <q-dialog v-model="open" maximized transition-show="fade" transition-hide="fade">
      <div class="viewer" @click.self="open = false">
        <q-btn round flat icon="close" color="white" class="close" @click="open = false" />
        <div class="viewer-inner">
          <div class="stage-wrap">
            <!-- zoom: wheel or pinch; pan: drag; double tap: closer / back -->
            <div ref="stage" class="stage" :class="{ zoomed: z.s > 1 }"
              @wheel.prevent="onWheel" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @dblclick="onDbl">
              <div class="zoomable" :style="{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.s})` }">
                <img :src="p.src" :alt="info.title" draggable="false">
                <svg v-if="eye && path.length" class="eye" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <polyline :points="path.map(q => q[0] * 100 + ',' + q[1] * 100).join(' ')" class="eye-line" vector-effect="non-scaling-stroke" pathLength="100" />
                </svg>
                <template v-if="eye">
                  <span v-for="(q, i) in path" :key="i" class="eye-dot" :style="{ left: q[0] * 100 + '%', top: q[1] * 100 + '%', animationDelay: (i * 0.45) + 's', transform: `translate(-50%, -50%) scale(${1 / z.s})` }">{{ i + 1 }}</span>
                </template>
              </div>
            </div>
            <div class="tools">
              <q-btn flat round dense color="white" icon="remove" :disable="z.s <= 1" :aria-label="$t('viewer.zoomOut')" @click="zoomBy(1 / 1.5)" />
              <span class="zl">{{ Math.round(z.s * 100) }}%</span>
              <q-btn flat round dense color="white" icon="add" :disable="z.s >= MAX" :aria-label="$t('viewer.zoomIn')" @click="zoomBy(1.5)" />
              <q-btn flat round dense color="white" icon="fit_screen" :disable="z.s === 1" :aria-label="$t('viewer.reset')" @click="reset" />
              <q-btn v-if="path.length" flat dense no-caps rounded :color="eye ? 'amber-4' : 'white'" icon="visibility" :label="$t('viewer.eye')" @click="eye = !eye" />
            </div>
          </div>
          <div class="viewer-text">
            <div class="display title">{{ info.title }}</div>
            <div class="sub">Vanda Wild · {{ info.medium }}</div>
            <p v-if="info.vanda" class="quote">{{ quote(info.vanda) }}</p>
            <p v-if="info.look" class="look"><q-icon name="visibility" class="q-mr-xs" />{{ info.look }}</p>
            <p v-if="path.length" class="eye-hint">{{ $t('viewer.eyeHint') }}</p>
            <q-btn v-if="postcard && POSTCARDS.enabled" outline rounded no-caps color="amber-3" icon="local_post_office" class="q-mt-md" :label="$t('postcard.cta')" @click="open = false; postcardFor = id" />
          </div>
        </div>
      </div>
    </q-dialog>
  </figure>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { paintingById, EYE_PATHS } from 'src/content/structure'
import { useContent, useQuote } from 'src/content'
import { postcardFor } from 'src/composables/ui'
import { POSTCARDS } from 'src/config'

const props = defineProps({ id: String, caption: { type: Boolean, default: true }, tilt: Boolean, postcard: Boolean })
const content = useContent()
const quote = useQuote()
const p = computed(() => paintingById[props.id])
const info = computed(() => content.value.paintings[props.id] || {})
const open = ref(false)

// ── zoom and pan ──
const MAX = 6
const stage = ref(null)
const z = reactive({ s: 1, x: 0, y: 0 })
const eye = ref(false)
const path = computed(() => EYE_PATHS[props.id] || [])
watch(open, v => { if (v) { reset(); eye.value = false } })

function clamp () {
  const el = stage.value
  if (!el) return
  const w = el.clientWidth; const h = el.clientHeight
  z.s = Math.min(MAX, Math.max(1, z.s))
  z.x = Math.min(0, Math.max(w - w * z.s, z.x))
  z.y = Math.min(0, Math.max(h - h * z.s, z.y))
}
/** zoom by factor k around a point (px, py) inside the stage */
function zoomAt (k, px, py) {
  const s2 = Math.min(MAX, Math.max(1, z.s * k))
  const r = s2 / z.s
  z.x = px - (px - z.x) * r
  z.y = py - (py - z.y) * r
  z.s = s2
  clamp()
}
function zoomBy (k) { const el = stage.value; zoomAt(k, el.clientWidth / 2, el.clientHeight / 2) }
function reset () { z.s = 1; z.x = 0; z.y = 0 }
function local (e) { const r = stage.value.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
function onWheel (e) { const [x, y] = local(e); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, x, y) }
function onDbl (e) { const [x, y] = local(e); if (z.s > 1.2) reset(); else zoomAt(2.5, x, y) }

const pts = new Map()
let pinch = null
function onDown (e) {
  stage.value.setPointerCapture?.(e.pointerId)
  pts.set(e.pointerId, local(e))
  if (pts.size === 2) {
    const [a, b] = [...pts.values()]
    pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: z.s }
  }
}
function onMove (e) {
  if (!pts.has(e.pointerId)) return
  const prev = pts.get(e.pointerId)
  const cur = local(e)
  pts.set(e.pointerId, cur)
  if (pts.size === 2 && pinch) {
    const [a, b] = [...pts.values()]
    const d = Math.hypot(a[0] - b[0], a[1] - b[1])
    const k = (pinch.s * d / pinch.d) / z.s
    zoomAt(k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
  } else if (pts.size === 1 && z.s > 1) {
    z.x += cur[0] - prev[0]; z.y += cur[1] - prev[1]; clamp()
  }
}
function onUp (e) { pts.delete(e.pointerId); if (pts.size < 2) pinch = null }
</script>

<style scoped lang="scss">
.painting-frame { margin: 0; text-align: center; }
.painting-frame .frame { max-width: 100%; transition: transform .35s ease, box-shadow .35s; }
.painting-frame .frame:hover { transform: translateY(-3px) rotate(-.4deg); }
.tilt .frame { transform: rotate(-1.2deg); }
.caption { margin-top: 12px; font-size: 1.05rem; color: var(--text-soft); }
.caption .display { font-size: 1.25rem; font-weight: 700; color: var(--text); }
.caption .by { font-style: italic; font-size: .9rem; }
/* a quiet envelope: postcard with Vanda's autograph */
.pc-link {
  display: inline-grid; place-items: center; width: 36px; height: 36px; margin-left: 8px; vertical-align: middle;
  border: 1px solid var(--line); border-radius: 50%; background: transparent; color: var(--text-soft); cursor: pointer;
  transition: color .2s, border-color .2s, transform .2s;
  &:hover, &:focus-visible { color: var(--accent-text); border-color: var(--accent-text); transform: rotate(-8deg) scale(1.08); }
}
.viewer {
  background: rgba(18, 10, 10, .94);
  display: flex; align-items: center; justify-content: center;
  padding: 24px; overflow: auto;
}
.close { position: fixed; top: 12px; right: 12px; z-index: 2; }
.viewer-inner {
  display: flex; gap: 28px; align-items: center; max-width: 1200px; width: 100%;
}
.stage-wrap { flex: 0 1 62%; display: flex; flex-direction: column; align-items: center; min-width: 0; }
.stage {
  position: relative; overflow: hidden; touch-action: none; cursor: zoom-in;
  border: 10px solid #f7f1e6; box-shadow: 0 20px 60px rgba(0, 0, 0, .6); max-width: 100%;
  &.zoomed { cursor: grab; }
  &.zoomed:active { cursor: grabbing; }
}
.zoomable { position: relative; transform-origin: 0 0; will-change: transform;
  img { display: block; max-height: 78vh; max-width: 100%; user-select: none; -webkit-user-drag: none; }
}
.eye { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.eye-line {
  fill: none; stroke: #ffd27a; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 100; stroke-dashoffset: 100; animation: eye-draw 2.6s ease forwards;
  filter: drop-shadow(0 0 4px rgba(0, 0, 0, .8));
}
.eye-dot {
  position: absolute; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center;
  background: #ffd27a; color: #24160a; font: 700 .75rem var(--sans); box-shadow: 0 0 0 3px rgba(0, 0, 0, .45);
  opacity: 0; animation: eye-dot .4s ease forwards; pointer-events: none;
}
@keyframes eye-draw { to { stroke-dashoffset: 0; } }
@keyframes eye-dot { to { opacity: 1; } }
.tools { display: flex; align-items: center; gap: 2px; margin-top: 10px; color: #fff;
  .zl { min-width: 46px; text-align: center; font: 600 .8rem var(--sans); opacity: .85; } }
.eye-hint { font-size: .85rem; opacity: .7; font-style: italic; }
@media (prefers-reduced-motion: reduce) { .eye-line { animation: none; stroke-dashoffset: 0; } .eye-dot { animation: none; opacity: 1; } }
.viewer-text { color: #f3e7d3; }
.viewer-text .title { font-size: 2.4rem; color: #fff; }
.viewer-text .sub { opacity: .7; font-style: italic; margin: 6px 0 18px; }
.viewer-text .quote { font-family: var(--hand); font-size: 1.6rem; line-height: 1.25; color: #ffd8a8; }
.viewer-text .look { opacity: .85; line-height: 1.6; }
@media (max-width: 800px) {
  .viewer { align-items: flex-start; padding: 56px 12px 24px; }
  .viewer-inner { flex-direction: column; gap: 16px; }
  .stage-wrap { flex: none; width: 100%; }
  .zoomable img { max-height: 58vh; }
}
</style>
