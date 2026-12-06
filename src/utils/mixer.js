// Paint mixer: which of your tubes, and how many parts of each, give a colour.
// Pigments are mixed like real paint (Kubelka-Munk, via spectral.js in src/vendor), not like light on a screen:
// blue + yellow gives green here, not grey.
import * as spectral from 'src/vendor/spectral'

export const TUBES = [
  { id: 'white', hex: '#f4f3ee' },
  { id: 'lemon', hex: '#f6e027' },
  { id: 'cadYellow', hex: '#ffc20e' },
  { id: 'ochre', hex: '#c48f3a' },
  { id: 'cadRed', hex: '#d62a26' },
  { id: 'magenta', hex: '#b0144f' },
  { id: 'ultramarine', hex: '#22318e' },
  { id: 'phthalo', hex: '#0c4670' },
  { id: 'sap', hex: '#3d6b2b' },
  { id: 'umber', hex: '#4c2e1f' },
  { id: 'black', hex: '#1c1b1d' }
]
export const DEFAULT_TUBES = ['white', 'cadYellow', 'cadRed', 'magenta', 'ultramarine', 'phthalo', 'umber', 'black']

const cache = new Map()
const col = (hex) => { if (!cache.has(hex)) cache.set(hex, new spectral.Color(hex)); return cache.get(hex) }
const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])

/** mix of parts: [{ id, parts }] -> hex */
export function mixParts (parts) {
  const list = parts.filter(p => p.parts > 0).map(p => [col(TUBES.find(t => t.id === p.id).hex), p.parts])
  if (!list.length) return '#ffffff'
  if (list.length === 1) return list[0][0].toString()
  return spectral.mix(...list).toString()
}

function combos (arr, k, start = 0, cur = [], out = []) {
  if (cur.length === k) { out.push(cur.slice()); return out }
  for (let i = start; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur, out); cur.pop() }
  return out
}
function partsList (n, max) {
  const out = []
  const rec = (cur) => { if (cur.length === n) { out.push(cur.slice()); return } for (let v = 1; v <= max; v++) { cur.push(v); rec(cur); cur.pop() } }
  rec([])
  return out
}

/** best recipes for a target colour, found step by step so the page stays responsive.
 *  onProgress(0..1); resolves to [{ parts: [{ id, parts }], hex, match }] */
export async function findRecipes (targetHex, owned, onProgress = () => {}) {
  const target = col(targetHex).OKLab
  const hasWhite = owned.includes('white')
  const colored = owned.filter(id => id !== 'white')
  const whites = hasWhite ? [0, 1, 2, 3, 4, 6, 9] : [0]
  const jobs = []
  for (let k = 1; k <= Math.min(3, colored.length); k++) {
    const pl = partsList(k, k === 1 ? 1 : 4)
    for (const c of combos(colored, k)) for (const p of pl) {
      // skip proportions that are just multiples of another (2:2 = 1:1)
      const g = p.reduce((a, b) => { while (b) [a, b] = [b, a % b]; return a })
      if (g > 1) continue
      jobs.push([c, p])
    }
  }
  const best = []
  let n = 0
  const total = jobs.length * whites.length
  for (const [c, p] of jobs) {
    for (const w of whites) {
      const parts = c.map((id, i) => ({ id, parts: p[i] }))
      if (w) parts.push({ id: 'white', parts: w })
      const mix = parts.length === 1 ? col(TUBES.find(t => t.id === parts[0].id).hex) : spectral.mix(...parts.map(x => [col(TUBES.find(t => t.id === x.id).hex), x.parts]))
      const dist = d(mix.OKLab, target)
      const score = dist + 0.006 * parts.length + 0.0006 * parts.reduce((a, b) => a + b.parts, 0)
      best.push({ parts, hex: mix.toString(), dist, score, key: c.join('+') + (w ? '+w' : '') })
      if (best.length > 400) { best.sort((a, b) => a.score - b.score); best.length = 120 }
      if (++n % 1500 === 0) { onProgress(n / total); await new Promise(r => setTimeout(r, 0)) }
    }
  }
  best.sort((a, b) => a.score - b.score)
  const seen = new Set(); const out = []
  for (const b of best) {
    if (seen.has(b.key)) continue
    seen.add(b.key)
    out.push({ parts: b.parts, hex: b.hex, match: Math.max(0, Math.round((1 - b.dist / 0.25) * 100)) })
    if (out.length === 3) break
  }
  onProgress(1)
  return out
}
