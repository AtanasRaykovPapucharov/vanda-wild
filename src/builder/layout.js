// Автоматично подреждане на картата: всяка глава е свой блок, частите ѝ – отгоре надолу
import dagre from '@dagrejs/dagre'
import { edgesOf, partsOf } from './format.js'

export const NODE_W = 224
export const NODE_H = 96
export const BOX_PAD = 22 // отстъп на блока на главата около частите
export const BOX_HEAD = 34 // място за името на главата

const CH_GAP_X = 90 // между главите в един ред
const CH_GAP_Y = 110 // между редовете от глави
const PER_ROW = 4

/** подрежда частите на една глава (само вътрешните стрелки); връща { pos, w, h } спрямо (0,0) */
function layoutChapter(story, ids) {
  const g = new dagre.graphlib.Graph()
  g.setGraph({ rankdir: 'TB', nodesep: 44, ranksep: 86, marginx: 0, marginy: 0 })
  g.setDefaultEdgeLabel(() => ({}))
  const inside = new Set(ids)
  const sorted = [...ids].sort((a, b) => (a === story.start ? -1 : b === story.start ? 1 : story.parts[a].num - story.parts[b].num))
  for (const id of sorted) g.setNode(id, { width: NODE_W, height: NODE_H })
  for (const e of edgesOf(story)) if (e.from !== e.to && inside.has(e.from) && inside.has(e.to)) g.setEdge(e.from, e.to)
  dagre.layout(g)
  const pos = {}
  let w = 0
  let h = 0
  for (const id of sorted) {
    const n = g.node(id)
    pos[id] = { x: n.x - NODE_W / 2, y: n.y - NODE_H / 2 }
    w = Math.max(w, n.x + NODE_W / 2)
    h = Math.max(h, n.y + NODE_H / 2)
  }
  return { pos, w, h }
}

/**
 * Всяка глава е отделен блок (без застъпване): частите ѝ – отгоре надолу,
 * главите – по реда си, отляво надясно, по 4 на ред.
 */
export function autoLayout(story) {
  const blocks = story.chapters.map((c) => partsOf(story, c.id)).filter((ids) => ids.length).map((ids) => layoutChapter(story, ids))
  let x = 30
  let y = 40
  let rowH = 0
  blocks.forEach((b, i) => {
    if (i && i % PER_ROW === 0) {
      x = 30
      y += rowH + BOX_HEAD + BOX_PAD * 2 + CH_GAP_Y
      rowH = 0
    }
    for (const [id, p] of Object.entries(b.pos)) story.parts[id].pos = { x: Math.round(x + p.x), y: Math.round(y + p.y) }
    x += b.w + BOX_PAD * 2 + CH_GAP_X
    rowH = Math.max(rowH, b.h)
  })
  return story
}

/** правоъгълникът на всяка глава около частите ѝ: { [chapterId]: { x, y, w, h } } */
export function chapterBoxes(story, positions = null, skip = null) {
  const out = {}
  for (const c of story.chapters) {
    const ps = partsOf(story, c.id)
      .filter((id) => id !== skip)
      .map((id) => positions?.[id] ?? story.parts[id].pos)
    if (!ps.length) continue
    const x0 = Math.min(...ps.map((p) => p.x)) - BOX_PAD
    const y0 = Math.min(...ps.map((p) => p.y)) - BOX_PAD - BOX_HEAD
    const x1 = Math.max(...ps.map((p) => p.x)) + NODE_W + BOX_PAD
    const y1 = Math.max(...ps.map((p) => p.y)) + NODE_H + BOX_PAD
    out[c.id] = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
  }
  return out
}

/** място за нова част: под „near“, или под главата ѝ, или най-долу */
export function placeNew(story, nearId, chapterId) {
  const near = nearId && story.parts[nearId]
  if (near) {
    const row = Object.values(story.parts).filter((p) => Math.abs(p.pos.y - (near.pos.y + 170)) < 50)
    return { x: near.pos.x + row.length * (NODE_W + 40), y: near.pos.y + 170 }
  }
  const box = chapterId && chapterBoxes(story)[chapterId]
  if (box) return { x: box.x + BOX_PAD, y: box.y + box.h + 40 }
  const ys = Object.values(story.parts).map((p) => p.pos.y)
  return { x: 40, y: (ys.length ? Math.max(...ys) : 0) + 170 }
}
