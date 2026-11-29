<template>
  <div class="tool">
    <svg viewBox="0 0 660 260" class="svg">
      <g v-for="(p, i) in patterns" :key="p.k" :transform="`translate(${10 + (i % 6) * 108} 10)`">
        <rect width="98" height="98" rx="4" fill="#fffdf7" stroke="#ccc" />
        <clipPath :id="'cp' + i"><rect width="98" height="98" rx="4" /></clipPath>
        <g :clip-path="`url(#cp${i})`" :stroke="ink" :stroke-width="width" fill="none" stroke-linecap="round" :opacity="pressure">
          <path :d="p.d" />
          <circle v-for="(d, j) in p.dots || []" :key="j" :cx="d[0]" :cy="d[1]" :r="width * 0.9" :fill="ink" stroke="none" />
        </g>
        <text x="49" y="118" text-anchor="middle" class="lbl">{{ t('course.tools.hatching.' + p.k) }}</text>
      </g>
      <!-- apple with contour hatching -->
      <g transform="translate(250 140)">
        <circle cx="80" cy="55" r="52" fill="#fffdf7" stroke="#999" />
        <clipPath id="apple"><circle cx="80" cy="55" r="52" /></clipPath>
        <g clip-path="url(#apple)" :stroke="ink" :stroke-width="width" fill="none" :opacity="pressure">
          <path v-for="k in arcs" :key="k" :d="`M ${80 + k} 0 Q ${125 + k * 0.4} 55 ${80 + k} 115`" />
        </g>
        <path d="M80 4 q 4 -14 12 -18" stroke="#5b4636" stroke-width="3" fill="none" />
        <ellipse cx="96" cy="112" rx="58" ry="8" fill="#000" opacity=".25" />
      </g>
      <text x="420" y="200" class="lbl">{{ t('course.tools.hatching.follow') }}</text>
    </svg>
    <div class="row q-col-gutter-md">
      <div class="col-6"><div class="lab">{{ t('course.tools.hatching.density') }}</div><q-slider v-model="gap" :min="3" :max="14" reverse color="primary" /></div>
      <div class="col-6"><div class="lab">{{ t('course.tools.hatching.pressure') }}</div><q-slider v-model="pressure" :min="0.25" :max="1" :step="0.05" color="primary" /></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const gap = ref(7)
const pressure = ref(0.8)
const ink = '#2a2a2a'
const width = computed(() => 0.6 + pressure.value * 1.2)
function rnd (seed) { let x = seed; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646 } }
const patterns = computed(() => {
  const g = gap.value
  const par = []; for (let x = -100; x < 200; x += g) par.push(`M${x} 100 L${x + 100} 0`)
  const cross = [...par]; for (let x = -100; x < 200; x += g) cross.push(`M${x} 0 L${x + 100} 100`)
  const zig = []; for (let y = 4; y < 100; y += g * 1.6) { let d = `M2 ${y}`; let k = 0; for (let x = 2; x < 104; x += 5) d += ` L${x} ${y + (k++ % 2 ? g * 1.2 : 0)}`; zig.push(d) }
  const r = rnd(7); const dots = []; const n = Math.round(2400 / (g * g)); for (let i = 0; i < n * 3; i++) dots.push([r() * 98, r() * 98])
  const r2 = rnd(11); const loops = []; for (let i = 0; i < n; i++) { const cx = r2() * 98; const cy = r2() * 98; loops.push(`M${cx} ${cy} a3 3 0 1 0 0.1 0`) }
  const scr = []; const r3 = rnd(3); let d = 'M5 5'; for (let i = 0; i < n * 2; i++) d += ` L${r3() * 98} ${r3() * 98}`; scr.push(d)
  return [
    { k: 'parallel', d: par.join(' ') },
    { k: 'cross', d: cross.join(' ') },
    { k: 'zigzag', d: zig.join(' ') },
    { k: 'stipple', d: '', dots },
    { k: 'loops', d: loops.join(' ') },
    { k: 'scribble', d: scr.join(' ') }
  ]
})
const arcs = computed(() => { const a = []; for (let k = -60; k <= 50; k += gap.value) a.push(k); return a })
</script>

<style scoped>
.svg { width: 100%; display: block; }
.lbl { font: 600 12px var(--serif-body); fill: var(--text); }
.lab { font-family: var(--serif-display); font-weight: 700; }
</style>
