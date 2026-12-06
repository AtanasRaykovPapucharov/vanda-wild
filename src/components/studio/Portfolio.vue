<template>
  <!-- your drawings by date: compare two (before and after) and print or save as PDF -->
  <div class="tool">
    <div v-if="!items.length" class="empty-hint">{{ $t('studio.portfolio.empty') }}</div>
    <template v-else>
      <div class="controls">
        <span class="hint">{{ $t('studio.portfolio.pick') }}</span>
        <q-space />
        <q-btn flat rounded no-caps color="primary" icon="picture_as_pdf" :label="$t('studio.portfolio.print')" @click="print" />
      </div>

      <div v-if="pair.length === 2" class="compare-wrap">
        <div ref="cmp" class="compare" @pointerdown="slide" @pointermove="slide">
          <img :src="B.dataUrl" alt="" class="after">
          <div class="before" :style="{ clipPath: `inset(0 ${100 - cut * 100}% 0 0)` }"><img :src="A.dataUrl" alt=""></div>
          <div class="cut" :style="{ left: cut * 100 + '%' }"><span /></div>
          <span class="tag l">{{ fmt(A.date) }}</span><span class="tag r">{{ fmt(B.date) }}</span>
        </div>
        <div class="hint text-center">{{ $t('studio.portfolio.compareHint', { d: daysBetween }) }}</div>
      </div>

      <div v-for="g in groups" :key="g.key" class="month">
        <div class="month-h">{{ g.label }}</div>
        <div class="thumbs">
          <button v-for="s in g.items" :key="s.id" type="button" class="thumb" :class="{ on: pair.includes(s.id) }" @click="toggle(s.id)">
            <img :src="s.dataUrl" alt="" loading="lazy">
            <span class="d">{{ fmt(s.date) }}</span>
            <span v-if="pair.includes(s.id)" class="n">{{ pair.indexOf(s.id) + 1 }}</span>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSketchStore } from 'stores/sketch'
import { useProfileStore } from 'stores/profile'
import { printHtml } from 'src/utils/printImage'

const { t, locale } = useI18n()
const sketch = useSketchStore()
const profile = useProfileStore()
const items = computed(() => [...sketch.sketches].sort((a, b) => (a.date || '').localeCompare(b.date || '')))
const pair = ref([])
const cut = ref(0.5)
const cmp = ref(null)
const byId = (id) => items.value.find(s => s.id === id)
const A = computed(() => { const [a, b] = pair.value.map(byId); return (a.date || '') <= (b.date || '') ? a : b })
const B = computed(() => { const [a, b] = pair.value.map(byId); return (a.date || '') <= (b.date || '') ? b : a })
const daysBetween = computed(() => Math.max(0, Math.round((new Date(B.value.date) - new Date(A.value.date)) / 86400000)))
const fmt = (d) => d ? new Date(d).toLocaleDateString(locale.value, { day: 'numeric', month: 'short', year: 'numeric' }) : ''
const groups = computed(() => {
  const m = new Map()
  for (const s of [...items.value].reverse()) {
    const d = new Date(s.date || Date.now()); const key = d.getFullYear() + '-' + d.getMonth()
    if (!m.has(key)) m.set(key, { key, label: d.toLocaleDateString(locale.value, { month: 'long', year: 'numeric' }), items: [] })
    m.get(key).items.push(s)
  }
  return [...m.values()]
})
function toggle (id) {
  if (pair.value.includes(id)) pair.value = pair.value.filter(x => x !== id)
  else pair.value = [...pair.value, id].slice(-2)
}
function slide (e) {
  if (e.type === 'pointermove' && !e.buttons) return
  const r = cmp.value.getBoundingClientRect(); cut.value = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
}
function print () {
  const name = profile.name.trim()
  const esc = (x) => String(x).replace(/[<>&"]/g, '')
  const cells = items.value.map(s => `<figure><img src="${s.dataUrl}"><figcaption>${esc(fmt(s.date))}</figcaption></figure>`).join('')
  printHtml(t('studio.portfolio.title'), `<header><h1>${esc(t('studio.portfolio.title'))}</h1><p>${esc(name ? name + ' · ' : '')}${esc(new Date().toLocaleDateString(locale.value))} · Vanda Wild</p></header><main>${cells}</main>`,
    'header{text-align:center;margin-bottom:8mm} h1{margin:0;font-size:22pt} p{margin:2mm 0 0;color:#666} main{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm} figure{margin:0;break-inside:avoid;text-align:center} img{width:100%;height:60mm;object-fit:contain;background:#f6f2ea} figcaption{font-size:9pt;color:#555;margin-top:1mm}')
}
</script>

<style scoped lang="scss">
@import './tool.scss';
.compare-wrap { display: flex; flex-direction: column; gap: 8px; align-items: center; }
.compare { position: relative; width: min(100%, 720px); aspect-ratio: 4 / 3; border-radius: 12px; overflow: hidden; background: #f6f2ea; touch-action: none; cursor: ew-resize;
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; } .before { position: absolute; inset: 0; } }
.cut { position: absolute; top: 0; bottom: 0; width: 2px; background: #ffd27a; pointer-events: none;
  span { position: absolute; top: 50%; left: -11px; width: 24px; height: 24px; border-radius: 50%; background: #ffd27a; box-shadow: 0 0 0 3px rgba(0, 0, 0, .35); } }
.tag { position: absolute; bottom: 8px; padding: 2px 8px; border-radius: 999px; background: rgba(0, 0, 0, .6); color: #fff; font: 600 .72rem var(--sans); &.l { left: 8px; } &.r { right: 8px; } }
.month-h { font: 700 .78rem var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--text-soft); margin: 6px 0; }
.thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 10px; }
.thumb { position: relative; padding: 0; border: 2px solid transparent; border-radius: 10px; overflow: hidden; background: #f6f2ea; cursor: pointer;
  img { width: 100%; height: 110px; object-fit: contain; display: block; }
  .d { display: block; font: 500 .7rem var(--sans); color: #4a3a40; padding: 3px 0; background: #efe7da; }
  .n { position: absolute; top: 6px; right: 6px; width: 22px; height: 22px; border-radius: 50%; background: #ffd27a; color: #24160a; font: 700 .75rem var(--sans); display: grid; place-items: center; }
  &.on { border-color: #ffd27a; } }
</style>
