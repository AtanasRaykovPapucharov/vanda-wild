<!--
  Картата (mind map): ГЛАВИТЕ са цветни блокове, ЧАСТИТЕ (№) – кутийки в тях, изборите – стрелки.
  · влачи частите; пусни част в друг блок → тя минава в тази глава;
  · издърпай от долната точка до друга част → нов избор към нея;
  · издърпай от долната точка в празно място → нова част + избор към нея;
  · двоен клик в празно място → нова част (в главата, в чийто блок е);
  · избрана стрелка + Delete → изборът се маха. (Глава се показва сама от раздела „Глави“.)
-->
<template>
  <div class="cmap" @dblclick="onDblClick">
    <VueFlow
      id="chapter-map"
      v-model:nodes="nodes"
      v-model:edges="edges"
      :node-types="nodeTypes"
      :default-edge-options="edgeDefaults"
      :min-zoom="0.12"
      :max-zoom="1.75"
      :delete-key-code="['Delete', 'Backspace']"
      :zoom-on-double-click="false"
      :connection-radius="40"
      fit-view-on-init
      @node-click="onNodeClick"
      @pane-click="onPaneClick"
      @node-drag="onDrag"
      @node-drag-stop="onDragStop"
      @connect="onConnect"
      @connect-start="onConnectStart"
      @connect-end="onConnectEnd"
      @edges-change="onEdgesChange"
    >
      <Background :gap="22" :size="1.2" pattern-color="var(--line-strong)" />
      <Controls position="bottom-left" :show-interactive="false" />
    </VueFlow>
  </div>
</template>

<script setup>
import { markRaw, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MarkerType, VueFlow, useVueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import '@vue-flow/controls/dist/style.css'
import PartNode from './PartNode.vue'
import ChapterGroupNode from './ChapterGroupNode.vue'
import { chapterName, conds, exitsOf, mainLang, partsOf, ranges, tr, txt } from '@/builder/format.js'
import { EXIT_COLOR } from '@/builder/meta.js'
import { NODE_H, NODE_W, chapterBoxes } from '@/builder/layout.js'

const props = defineProps({
  story: { type: Object, required: true },
  lang: { type: String, required: true },
  selected: { type: String, default: null },
  /** само тази глава е ярка */
  focusChapter: { type: String, default: null },
  /** { [partId]: 'error' | 'warn' | 'info' } */
  problems: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['select', 'move', 'reassign', 'connect', 'disconnect', 'branch', 'add'])

const { t } = useI18n()
const { fitView, screenToFlowCoordinate, findNode } = useVueFlow('chapter-map')

const nodeTypes = { part: markRaw(PartNode), chapter: markRaw(ChapterGroupNode) }
const edgeDefaults = { type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 } }
const nodes = ref([])
const edges = ref([])

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
const main = () => mainLang(props.story)
const exitLabel = (e) => (e.kind === 'choice' ? clip(txt(e.label, props.lang, main()) || t('builder.choiceNoLabel'), 26) : t(`builder.exits.${e.kind}`))

function groupNodes(boxes, drop = null) {
  const s = props.story
  return s.chapters
    .filter((c) => boxes[c.id])
    .map((c) => {
      const ids = partsOf(s, c.id)
      const b = boxes[c.id]
      return {
        id: `box:${c.id}`,
        type: 'chapter',
        position: { x: b.x, y: b.y },
        style: { width: `${b.w}px`, height: `${b.h}px` },
        class: 'cmap__box',
        zIndex: -10,
        draggable: false,
        selectable: false,
        connectable: false,
        focusable: false,
        deletable: false,
        data: {
          name: chapterName(s, c.id, props.lang, t),
          color: c.color,
          count: ids.length,
          ranges: ranges(ids.map((id) => s.parts[id].num)),
          focus: props.focusChapter === c.id,
          dim: Boolean(props.focusChapter) && props.focusChapter !== c.id,
          drop: drop === c.id
        }
      }
    })
}

function build() {
  const s = props.story
  const colorOf = Object.fromEntries(s.chapters.map((c) => [c.id, c.color]))
  const parts = Object.entries(s.parts).map(([id, p]) => ({
    id,
    type: 'part',
    position: { ...p.pos },
    selected: id === props.selected,
    deletable: false,
    data: {
      num: p.num,
      selected: id === props.selected,
      title: txt(p.title, props.lang, main()),
      type: p.type,
      endingKind: p.ending?.kind,
      isStart: id === s.start,
      preview: clip(txt(p.text, props.lang, main()).replace(/\s+/g, ' ').trim(), 90),
      level: props.problems[id] ?? null,
      chapterColor: colorOf[p.chapter] ?? '#8c9cff',
      dim: Boolean(props.focusChapter) && p.chapter !== props.focusChapter,
      exits: exitsOf(p).filter((e) => e.to).length,
      vars: p.set?.length || 0
    }
  }))
  nodes.value = [...groupNodes(chapterBoxes(s)), ...parts]

  const out = []
  for (const [from, p] of Object.entries(s.parts)) {
    for (const e of exitsOf(p)) {
      if (!e.to || !s.parts[e.to]) continue
      const color = EXIT_COLOR[e.kind] ?? EXIT_COLOR.choice
      const dim = Boolean(props.focusChapter) && p.chapter !== props.focusChapter && s.parts[e.to].chapter !== props.focusChapter
      out.push({
        id: `${from}|${e.key}`,
        source: from,
        target: e.to,
        label: (conds(e.cond).length ? '🔒 ' : '') + exitLabel(e),
        style: { stroke: color, strokeWidth: 1.8, opacity: dim ? 0.2 : 1 },
        markerEnd: { type: MarkerType.ArrowClosed, color, width: 18, height: 18 },
        labelStyle: { fill: 'var(--text)', fontSize: '11px', fontWeight: 600, opacity: dim ? 0.3 : 1 },
        labelBgStyle: { fill: 'var(--bg)', fillOpacity: dim ? 0.3 : 0.92 },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 6,
        deletable: true
      })
    }
  }
  edges.value = out
}

// прерисува при промяна на съдържанието (не при влачене – позициите идват от Vue Flow)
const signature = () =>
  JSON.stringify([
    props.lang,
    props.story.start,
    props.selected,
    props.focusChapter,
    props.problems,
    props.story.chapters.map((c) => [c.id, c.color, JSON.stringify(c.title)]),
    props.story.langs.join(),
    Object.entries(props.story.parts).map(([id, p]) => [id, p.num, p.chapter, JSON.stringify(p.title), p.type, txt(p.text, props.lang, mainLang(props.story)).slice(0, 90), props.story.langs.map((l) => Boolean(tr(p.text, l).trim())).join(), p.ending?.kind, p.set?.length, exitsOf(p).map((e) => [e.to, JSON.stringify(e.label ?? ''), conds(e.cond).length])])
  ])
watch(signature, build, { immediate: true })

async function relayout() {
  build()
  await nextTick()
  fitView({ padding: 0.12, duration: 400 })
}
/** покажи само тези части (напр. една глава) */
function fitTo(ids) {
  fitView({ nodes: ids, padding: 0.25, duration: 400 })
}
defineExpose({ relayout, rebuild: build, fitTo, fit: () => fitView({ padding: 0.12, duration: 300 }) })

// ---------- клик ----------
function onNodeClick({ node }) {
  if (node.type === 'part') emit('select', node.id)
}
let branchedAt = 0 // отпускането след издърпване се брои и за клик в празното
function onPaneClick() {
  if (Date.now() - branchedAt < 400) return
  emit('select', null)
}

// ---------- влачене между глави ----------
const centerOf = (n) => ({ x: n.position.x + NODE_W / 2, y: n.position.y + NODE_H / 2 })
const inside = (pt, b) => pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h

function livePositions() {
  const out = {}
  for (const id of Object.keys(props.story.parts)) {
    const n = findNode(id)
    if (n) out[id] = n.position
  }
  return out
}

/** точката под курсора/пръста (в координати на картата); без събитие – центърът на частта */
function dropPoint(event, node) {
  const e = event?.changedTouches?.[0] ?? event?.touches?.[0] ?? event
  return e && Number.isFinite(e.clientX) ? screenToFlowCoordinate({ x: e.clientX, y: e.clientY }) : centerOf(node)
}

function dropTarget(node, boxes, event) {
  const c = dropPoint(event, node)
  const own = props.story.parts[node.id]?.chapter
  // чужд блок, в който е курсорът
  for (const [cid, b] of Object.entries(boxes)) if (cid !== own && inside(c, b)) return cid
  return null
}

let raf = 0
function onDrag({ node, event }) {
  if (!node || node.type !== 'part') return
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(() => {
    const boxes = chapterBoxes(props.story, livePositions(), node.id)
    const drop = dropTarget(node, boxes, event)
    for (const g of groupNodes(boxes, drop)) {
      const n = findNode(g.id)
      if (!n) continue
      n.position = g.position
      n.style = g.style
      n.data = g.data
    }
  })
}

function onDragStop({ nodes: moved, node, event }) {
  cancelAnimationFrame(raf)
  for (const n of moved ?? []) if (n.type === 'part') emit('move', n.id, { x: Math.round(n.position.x), y: Math.round(n.position.y) })
  if (node?.type === 'part') {
    const boxes = chapterBoxes(props.story, livePositions(), node.id)
    const drop = dropTarget(node, boxes, event)
    if (drop) emit('reassign', node.id, drop)
  }
  build()
}

// ---------- свързване ----------
let dragFrom = null
let connected = false
function onConnectStart({ nodeId }) {
  dragFrom = nodeId
  connected = false
}
function onConnect({ source, target }) {
  connected = true
  if (source && target && source !== target && !target.startsWith('box:')) emit('connect', source, target)
}
function chapterAt(pos) {
  const boxes = chapterBoxes(props.story)
  for (const [cid, b] of Object.entries(boxes)) if (inside(pos, b)) return cid
  return null
}
function onConnectEnd(event) {
  const from = dragFrom
  dragFrom = null
  if (connected || !from || !event) return
  const el = event.target
  if (!(el instanceof Element) || !el.closest('.vue-flow__pane, .cmap__box')) return
  const p = 'changedTouches' in event ? event.changedTouches[0] : event
  const pos = screenToFlowCoordinate({ x: p.clientX, y: p.clientY })
  branchedAt = Date.now()
  emit('branch', from, { x: Math.round(pos.x - NODE_W / 2), y: Math.round(pos.y) }, chapterAt(pos))
}

function onEdgesChange(changes) {
  for (const c of changes) {
    if (c.type !== 'remove') continue
    const [from, key] = String(c.id).split('|')
    emit('disconnect', from, key)
  }
}

function onDblClick(e) {
  if (!(e.target instanceof Element) || !e.target.closest('.vue-flow__pane, .cmap__box')) return
  const pos = screenToFlowCoordinate({ x: e.clientX, y: e.clientY })
  emit('add', { x: Math.round(pos.x - NODE_W / 2), y: Math.round(pos.y - 30) }, chapterAt(pos))
}

</script>

<style lang="scss" scoped>
.cmap {
  position: absolute;
  inset: 0;

  // блоковете на главите не пречат на местенето на платното и на кутийките
  :deep(.vue-flow__node.cmap__box) {
    pointer-events: none;
    cursor: default;
  }

  :deep(.vue-flow__edge-path) {
    stroke-linecap: round;
  }

  :deep(.vue-flow__edge.selected .vue-flow__edge-path) {
    stroke-width: 3.2 !important;
    filter: drop-shadow(0 0 4px currentColor);
  }

  :deep(.vue-flow__controls) {
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
  }

  :deep(.vue-flow__controls-button) {
    background: var(--surface-strong, var(--bg));
    border-bottom: 1px solid var(--line);
    fill: var(--text);
  }

  :deep(.vue-flow__node) {
    border-radius: 14px;
  }

  :deep(.vue-flow__connectionline path) {
    stroke: var(--gold);
    stroke-width: 2;
    stroke-dasharray: 5 5;
  }
}
</style>
