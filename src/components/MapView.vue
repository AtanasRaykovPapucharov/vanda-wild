<template>
  <div class="map-wrap">
    <svg viewBox="0 0 1000 700" class="map-svg" role="img" :aria-label="$t('map.title')">
      <defs>
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
        </filter>
        <filter id="paperGrain">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 .4  0 0 0 0 .25  0 0 0 0 .1  0 0 0 .09 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#e9dcc3" />
          <stop offset="1" stop-color="#f3e8d4" />
        </linearGradient>
        <linearGradient id="mount" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7f97bd" />
          <stop offset="1" stop-color="#c7d2e2" />
        </linearGradient>
        <radialGradient id="lakeG" cx=".4" cy=".4" r=".7">
          <stop offset="0" stop-color="#5f8fd0" />
          <stop offset="1" stop-color="#3b2f5c" />
        </radialGradient>
        <linearGradient id="cartSun" x1="0" x2="1">
          <stop offset="0" stop-color="#9c3a20" /><stop offset=".45" stop-color="#cf5230" /><stop offset="1" stop-color="#e3a83c" />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0" stop-color="#e3a83c" stop-opacity=".7" />
          <stop offset="1" stop-color="#e3a83c" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect width="1000" height="700" fill="url(#sky)" />

      <!-- distant mountains -->
      <path filter="url(#rough)" fill="url(#mount)" opacity=".75"
        d="M0 300 L90 220 L170 250 L260 170 L330 200 L420 120 L500 70 L560 38 L620 80 L700 120 L780 110 L860 170 L930 150 L1000 200 L1000 420 L0 420 Z" />
      <path filter="url(#rough)" fill="#f8f2e6" opacity=".85" d="M520 60 L560 38 L600 66 L585 72 L570 60 L555 74 L540 66 Z" />

      <!-- the bowl: concentric hills -->
      <g filter="url(#rough)">
        <ellipse v-for="(r, i) in rings" :key="'r' + i" cx="500" cy="500" :rx="r.rx" :ry="r.ry" :fill="r.fill" stroke="#8a6a44" stroke-opacity=".35" stroke-width="1.5" />
      </g>

      <!-- river -->
      <path filter="url(#rough)" d="M330 160 C 340 230 290 280 315 330 S 280 420 330 470 S 380 560 392 600" fill="none" stroke="#4f7cc0" stroke-width="5" stroke-linecap="round" opacity=".7" />

      <!-- lake -->
      <g filter="url(#rough)">
        <ellipse cx="395" cy="612" rx="78" ry="28" fill="url(#lakeG)" />
        <path d="M350 608 q8 -4 16 0 t16 0 M395 618 q8 -4 16 0 t16 0 M368 624 q6 -3 12 0" stroke="#cfe0f5" stroke-width="1.6" fill="none" opacity=".8" />
      </g>

      <!-- forests -->
      <g>
        <path v-for="(tr, i) in trees" :key="'t' + i" :d="`M${tr.x} ${tr.y - tr.s * 2.2} L${tr.x - tr.s} ${tr.y} L${tr.x + tr.s} ${tr.y} Z`" :fill="tr.c" opacity=".9" />
      </g>

      <!-- ridge line -->
      <path filter="url(#rough)" d="M600 330 C 650 290 700 270 760 250 S 880 220 960 230" fill="none" stroke="#6b4a2c" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7" />

      <!-- town houses -->
      <g>
        <g v-for="(h, i) in houses" :key="'h' + i" :transform="`translate(${h.x} ${h.y})`">
          <rect x="-7" y="-6" width="14" height="10" :fill="h.wall" stroke="#5b4636" stroke-width=".8" />
          <path d="M-9 -6 L0 -14 L9 -6 Z" :fill="h.roof" stroke="#5b4636" stroke-width=".8" />
        </g>
      </g>

      <!-- trails -->
      <g fill="none" stroke-linecap="round">
        <path v-for="(tr, i) in trailPaths" :key="'p' + i" :d="tr.d" :stroke="tr.known ? '#9c3a20' : '#a493c2'" :stroke-opacity="tr.known ? .65 : .35" stroke-width="2.4" stroke-dasharray="1 7" />
      </g>

      <!-- cartouche -->
      <g transform="translate(22 22)">
        <rect :width="cartW" height="76" rx="10" fill="#ffffff" fill-opacity=".94" stroke="#cf5230" stroke-opacity=".45" stroke-width="1.5" />
        <rect :width="cartW" height="6" rx="3" fill="url(#cartSun)" />
        <text ref="cartTitle" x="18" y="38" class="cart-title">{{ $t('map.title') }}</text>
        <text ref="cartSub" x="18" y="60" class="cart-sub">{{ $t('map.subtitle') }}</text>
      </g>

      <!-- compass -->
      <g transform="translate(935 620)" opacity=".75">
        <circle r="30" fill="#fbf6ec" stroke="#9c3a20" stroke-opacity=".35" />
        <path d="M0 -26 L6 0 L0 26 L-6 0 Z" fill="#cf5230" />
        <path d="M-26 0 L0 5 L26 0 L0 -5 Z" fill="#3b2f5c" opacity=".7" />
        <text y="-34" text-anchor="middle" class="compass-n">N</text>
      </g>

      <!-- markers -->
      <g v-for="m in markers" :key="m.id" :transform="`translate(${m.x} ${m.y})`"
        :class="['marker', { known: m.known, current: m.current, option: m.option, done: m.done, clickable: m.clickable }]"
        :role="m.clickable ? 'button' : null" :tabindex="m.clickable ? 0 : null"
        @click="onClick(m)" @keydown.enter="onClick(m)">
        <circle v-if="m.option" r="44" fill="url(#glow)" class="glow" />
        <circle v-if="m.current" r="26" class="pulse" />
        <circle r="21" class="dot" />
        <text v-if="m.known" class="mi" text-anchor="middle" dominant-baseline="central" y="1">{{ m.icon }}</text>
        <text v-else class="q" text-anchor="middle" dominant-baseline="central" y="2">?</text>
        <text :y="m.id === 'monastery' ? -32 : 40" text-anchor="middle" class="label">{{ m.label }}</text>
        <g v-if="m.done" transform="translate(16 -16)">
          <circle r="8" fill="#2e9e6a" />
          <path d="M-4 0 L-1 3 L4 -3" stroke="#fff" stroke-width="2" fill="none" />
        </g>
      </g>
    </svg>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { LOCATIONS, TRAILS } from 'src/content/structure'
import { useContent } from 'src/content'

const props = defineProps({
  visited: { type: Array, default: () => [] },
  current: { type: String, default: null },
  options: { type: Array, default: () => [] }, // hub: locations you can go to
  done: { type: Array, default: () => [] }, // hub: already visited today
  selectable: { type: Boolean, default: false }
})
const emit = defineEmits(['select'])
const { t, locale } = useI18n()

// the cartouche grows with its (translated) text so it never overflows
const cartTitle = ref(null)
const cartSub = ref(null)
const cartW = ref(320)
function measure () {
  nextTick(() => {
    try {
      const w = Math.max(cartTitle.value?.getComputedTextLength() || 0, cartSub.value?.getComputedTextLength() || 0)
      if (w) cartW.value = Math.ceil(w + 36)
    } catch (e) { /* not rendered yet */ }
  })
}
onMounted(() => { measure(); document.fonts?.ready?.then(measure) })
watch(locale, measure)
const content = useContent()
const byId = Object.fromEntries(LOCATIONS.map(l => [l.id, l]))

// deterministic pseudo-random
function rng (seed) {
  let x = seed
  return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646 }
}

const rings = (() => {
  const fills = ['#a9b48c', '#b8c097', '#c7c9a2', '#d6d2ad', '#e2d8b6', '#ebdfc0', '#f1e6cc']
  return fills.map((fill, i) => {
    const rx = 560 - i * 70
    return { rx, ry: rx * 0.52, fill }
  })
})()

const trees = (() => {
  const r = rng(42)
  const out = []
  const zones = [
    { cx: 150, cy: 360, w: 170, h: 150, n: 55 },
    { cx: 250, cy: 250, w: 150, h: 90, n: 30 },
    { cx: 690, cy: 330, w: 140, h: 70, n: 22 },
    { cx: 880, cy: 330, w: 120, h: 80, n: 22 },
    { cx: 470, cy: 230, w: 120, h: 60, n: 18 },
    { cx: 760, cy: 560, w: 140, h: 60, n: 16 }
  ]
  const greens = ['#3e5b3a', '#4d6b45', '#5d7a4f', '#2f4a33']
  for (const z of zones) {
    for (let i = 0; i < z.n; i++) {
      const x = z.cx + (r() - 0.5) * z.w * 2
      const y = z.cy + (r() - 0.5) * z.h * 2
      // keep trees off the markers
      if (LOCATIONS.some(l => Math.hypot(l.x - x, l.y - y) < 42)) continue
      out.push({ x, y, s: 5 + r() * 5, c: greens[Math.floor(r() * greens.length)] })
    }
  }
  return out.sort((a, b) => a.y - b.y)
})()

const houses = (() => {
  const r = rng(9)
  const out = []
  const roofs = ['#cf5230', '#9c3a20', '#e8873a', '#9c3a20']
  const walls = ['#f6ecd9', '#efe0c4', '#f9f1e2']
  for (let i = 0; i < 60 && out.length < 26; i++) {
    const a = r() * Math.PI * 2
    const d = 40 + r() * 110
    const x = 500 + Math.cos(a) * d * 1.35
    const y = 500 + Math.sin(a) * d * 0.55
    if (LOCATIONS.some(l => Math.hypot(l.x - x, l.y - y) < 36)) continue
    if (out.some(h => Math.hypot(h.x - x, h.y - y) < 20)) continue
    out.push({ x, y, roof: roofs[Math.floor(r() * roofs.length)], wall: walls[Math.floor(r() * walls.length)] })
  }
  return out.sort((a, b) => a.y - b.y)
})()

const trailPaths = computed(() => TRAILS.map(([a, b], i) => {
  const A = byId[a]; const B = byId[b]
  const mx = (A.x + B.x) / 2 + (i % 2 ? 30 : -30)
  const my = (A.y + B.y) / 2 + (i % 3 ? -18 : 18)
  return { d: `M${A.x} ${A.y} Q ${mx} ${my} ${B.x} ${B.y}`, known: props.visited.includes(a) && props.visited.includes(b) }
}))

const markers = computed(() => LOCATIONS.map(l => {
  const known = props.visited.includes(l.id) || props.options.includes(l.id)
  const option = props.options.includes(l.id) && !props.done.includes(l.id)
  return {
    ...l,
    known,
    current: props.current === l.id,
    option,
    done: props.done.includes(l.id),
    clickable: option || (props.selectable && known),
    label: known ? (content.value.locations[l.id]?.name || l.id) : t('map.unknown')
  }
}))

function onClick (m) {
  if (m.clickable) emit('select', m.id)
}
</script>

<style scoped lang="scss">
.map-wrap {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--shadow-lift);
  border: 6px solid #fbf6ec;
  outline: 1px solid rgba(184, 29, 22, .25);
  background: #f1e6cc;
}
.map-svg { display: block; width: 100%; height: auto; user-select: none; }
.cart-title { font-family: var(--serif-display); font-weight: 700; font-size: 25px; fill: var(--red-deep); }
.cart-sub { font-family: var(--serif-body); font-style: italic; font-size: 14px; fill: #5e4f7a; }
.compass-n { font-family: var(--serif-display); font-weight: 700; font-size: 16px; fill: var(--red-deep); }

.marker {
  .dot { fill: #efe8f7; stroke: #a493c2; stroke-width: 2; stroke-dasharray: 4 4; transition: all .25s; }
  .q { font-family: var(--serif-display); font-weight: 700; font-size: 22px; fill: #a493c2; }
  .mi { font-family: 'Material Icons'; font-size: 22px; fill: #fff8ea; pointer-events: none; }
  .label {
    font-family: var(--serif-display); font-weight: 700; font-size: 19px; fill: #3b2a20;
    paint-order: stroke; stroke: #fbf6ec; stroke-width: 5px; stroke-linejoin: round;
  }
  &.known .dot { fill: var(--red); stroke: #fbf6ec; stroke-width: 3; stroke-dasharray: none; }
  &.option .dot { fill: #3b2f5c; }
  &.done .dot { fill: #8e7a64; }
  &.clickable { cursor: pointer; }
  &.clickable:hover .dot, &.clickable:focus .dot { transform: scale(1.15); }
  &.clickable:focus { outline: none; }
  .pulse { fill: none; stroke: #e3a83c; stroke-width: 4; animation: pulse 1.8s ease-out infinite; transform-origin: center; }
  .glow { animation: glow 2.4s ease-in-out infinite; }
}
@keyframes pulse { 0% { opacity: 1; transform: scale(.8); } 100% { opacity: 0; transform: scale(1.8); } }
@keyframes glow { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }
</style>
