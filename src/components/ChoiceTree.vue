<template>
  <!-- the tree of choices: every page of the book, the ones you have reached lit up -->
  <div class="tree-card paper-card q-pa-md">
    <div class="tree-head q-mb-sm">
      <div class="display tree-title">{{ $t('tree.title') }}</div>
      <div class="stats">
        <span><b>{{ seenCount }}</b>/{{ nodes.length }} {{ $t('tree.pages') }}</span>
        <span><b>{{ seenEdges }}</b>/{{ edges.length }} {{ $t('tree.paths') }}</span>
        <span><b>{{ endingsSeen }}</b>/{{ ENDINGS.length }} {{ $t('tree.endings') }}</span>
      </div>
    </div>
    <p class="text-ink-soft q-mb-sm hint">{{ $t('tree.hint') }}</p>
    <div class="scroller">
      <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H" class="tree" role="img" :aria-label="$t('tree.title')">
        <g v-for="r in rows" :key="'r' + r.key">
          <text :x="8" :y="r.y + 4" class="row-label">{{ r.label }}</text>
        </g>
        <path v-for="e in edges" :key="e.id" :d="e.d" class="edge" :class="{ on: e.on, now: e.now }" />
        <g v-for="n in nodes" :key="n.id" class="node" :class="{ on: n.on, end: n.ending, here: n.id === game.nodeId, sel: sel === n.id }"
          :transform="`translate(${n.x} ${n.y})`" tabindex="0" @click="sel = n.id" @keydown.enter="sel = n.id">
          <circle v-if="!n.ending" r="9" />
          <path v-else d="M0 -12 L3.5 -4 L12 -3.5 L5.5 2.5 L7.5 11 L0 6.5 L-7.5 11 L-5.5 2.5 L-12 -3.5 L-3.5 -4 Z" />
          <title>{{ n.on ? n.title : '???' }}</title>
        </g>
      </svg>
    </div>
    <div class="sel-box">
      <template v-if="selNode">
        <q-icon :name="selNode.on ? (selNode.ending ? 'star' : 'auto_stories') : 'lock'" size="18px" />
        <b>{{ selNode.on ? selNode.title : $t('tree.unknown') }}</b>
        <span class="text-ink-soft">· {{ selNode.ending ? $t('tree.ending') : $t('chapter', { n: selNode.ch }) }}</span>
      </template>
      <span v-else class="text-ink-soft">{{ $t('tree.tap') }}</span>
    </div>
    <div class="legend text-ink-soft">
      <span><i class="dot on" /> {{ $t('tree.seen') }}</span>
      <span><i class="dot" /> {{ $t('tree.notYet') }}</span>
      <span><i class="dot here" /> {{ $t('tree.here') }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { NODES, START_NODE, ENDINGS } from 'src/content/structure'
import { useContent } from 'src/content'
import { useMetaStore } from 'stores/meta'
import { useGameStore } from 'stores/game'

const { t } = useI18n()
const content = useContent()
const meta = useMetaStore()
const game = useGameStore()
const sel = ref(null)

// every link in the book: choices, both sides of a die, the summer's places
function links (id) {
  const n = NODES[id]; const out = []
  for (const c of n.choices || []) { if (c.dice) out.push(c.dice.ok, c.dice.ko); else if (c.to) out.push(c.to) }
  if (n.hub) { n.hub.options.forEach(o => out.push(o.to)); out.push(n.hub.exit) }
  return [...new Set(out)]
}
const order = (() => {
  const seen = new Map(); const q = [START_NODE]; seen.set(START_NODE, 0)
  while (q.length) { const id = q.shift(); for (const to of links(id)) if (!seen.has(to)) { seen.set(to, seen.size); q.push(to) } }
  return seen
})()

const W = 1000
const ROW = 92
const layout = computed(() => {
  const ids = Object.keys(NODES).sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999))
  const groups = new Map()
  for (const id of ids) { const n = NODES[id]; const key = n.ending ? 9 : n.ch; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(id) }
  const keys = [...groups.keys()].sort((a, b) => a - b)
  const pos = {}; const rows = []
  keys.forEach((k, ri) => {
    // rows run like a snake (left to right, then right to left), so a chapter ends just above where the next begins
    const list = ri % 2 ? [...groups.get(k)].reverse() : groups.get(k)
    const y = 40 + ri * ROW
    rows.push({ key: k, y, label: k === 9 ? t('tree.endingsShort') : t('chapter', { n: k }) })
    list.forEach((id, i) => { pos[id] = { x: 90 + (W - 130) * (list.length === 1 ? 0.5 : i / (list.length - 1)), y } })
  })
  return { pos, rows, H: 40 + keys.length * ROW }
})
const rows = computed(() => layout.value.rows)
const H = computed(() => layout.value.H)
const seen = computed(() => new Set(meta.seenNodes))
const title = (id) => content.value.nodes[id]?.title || id
const nodes = computed(() => Object.keys(NODES).map(id => ({ id, ...layout.value.pos[id], ch: NODES[id].ch, ending: !!NODES[id].ending, on: seen.value.has(id), title: title(id) })))
const edges = computed(() => {
  const out = []; const path = game.s.path || []
  for (const id of Object.keys(NODES)) {
    for (const to of links(id)) {
      const a = layout.value.pos[id]; const b = layout.value.pos[to]
      if (!a || !b) continue
      const my = (a.y + b.y) / 2
      const d = a.y === b.y ? `M${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${a.y - 34} ${b.x} ${b.y}` : `M${a.x} ${a.y} C ${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`
      const now = path.some((p, i) => p === id && path[i + 1] === to)
      out.push({ id: id + '>' + to, d, on: seen.value.has(id) && seen.value.has(to), now })
    }
  }
  return out
})
const seenCount = computed(() => nodes.value.filter(n => n.on).length)
const seenEdges = computed(() => edges.value.filter(e => e.on).length)
const endingsSeen = computed(() => meta.endings.length)
const selNode = computed(() => nodes.value.find(n => n.id === sel.value))
</script>

<style scoped lang="scss">
.tree-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 16px; }
.tree-title { font-size: 1.5rem; font-weight: 700; }
.stats { display: flex; gap: 14px; flex-wrap: wrap; font: 500 .85rem var(--sans); color: var(--text-soft); b { color: var(--accent-text); font-size: 1rem; } }
.hint { font-size: .9rem; }
.scroller { overflow-x: auto; -webkit-overflow-scrolling: touch; border-radius: 12px; background: var(--surface-3); }
.tree { display: block; min-width: 720px; width: 100%; height: auto; }
.row-label { font: 600 11px var(--sans); fill: var(--text-soft); text-transform: uppercase; letter-spacing: .08em; }
.edge { fill: none; stroke: var(--line); stroke-width: 1.4; stroke-dasharray: 3 4;
  &.on { stroke: hsla(var(--ah), 70%, 55%, .65); stroke-dasharray: none; stroke-width: 2; }
  &.now { stroke: var(--gold-text); stroke-width: 3; } }
.node { cursor: pointer; outline: none;
  circle, path { fill: var(--surface); stroke: var(--text-soft); stroke-width: 1.5; opacity: .7; }
  &.on circle, &.on path { fill: var(--red); stroke: #fff6ea; opacity: 1; }
  &.end.on path { fill: #e3a83c; }
  &.here circle, &.here path { stroke: var(--gold-text); stroke-width: 4; }
  &.sel circle, &.sel path, &:focus-visible circle, &:focus-visible path { stroke: var(--accent-text); stroke-width: 4; } }
.sel-box { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-height: 32px; margin-top: 10px; }
.legend { display: flex; gap: 16px; font-size: .8rem; margin-top: 4px;
  .dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid var(--text-soft); vertical-align: -1px; margin-right: 4px;
    &.on { background: var(--red); border-color: var(--red); } &.here { border: 3px solid var(--gold-text); } } }
</style>
