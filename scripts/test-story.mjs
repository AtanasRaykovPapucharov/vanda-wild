// Story tests that drive the REAL game engine (src/stores/game.js) through every
// reachable situation and look for holes: dead ends, unreachable pages, choices that
// can never be taken, texts that can never show, broken order of events, loops.
//   node scripts/test-story.mjs        (exit code 1 when a hole is found)
import { register } from 'node:module'
register('./loader-hooks.mjs', import.meta.url)

// a tiny browser for the stores
const mem = new Map()
globalThis.window = globalThis
globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) }
globalThis.navigator ??= { language: 'bg' }

const { createPinia, setActivePinia } = await import('pinia')
setActivePinia(createPinia())
const { useGameStore } = await import('../src/stores/game.js')
const S = await import('../src/content/structure.js')
const { NODES, START_NODE, LESSONS, PAINTINGS, LOCATIONS } = S
const langs = { bg: (await import('../src/content/bg.js')).default, en: (await import('../src/content/en.js')).default, es: (await import('../src/content/es.js')).default, ja: (await import('../src/content/ja.js')).default }

const game = useGameStore()
let problems = 0
const fail = (m) => { problems++; console.log('✗ ' + m) }
const ok = (m) => console.log('✓ ' + m)

// Things a page takes for granted: every way into the page must pass through these first.
const NEEDS = {
  meet: ['lost'], house: ['meet'], horse_story: ['house'], first_lesson: ['house'], morning: ['first_lesson'],
  hub: ['house'], mare_ride: ['mare'], letter: ['lake', 'square', 'chitalishte', 'kitchen', 'mare_ride'],
  alone: ['letter'], ink: ['letter'], trip_plan: ['letter'],
  monastery: ['trip_plan'], icon_ok: ['monastery'], icon_heart: ['monastery'], grandma: ['monastery'], return: ['grandma'],
  prep: ['return'], milonga: ['square'], confront: ['square'], found: ['missing'],
  opening: ['chitalishte', 'return'], offer: ['opening', 'square'],
  end_golden: ['opening'], end_tango: ['square'], end_tokyo: ['letter']
}
const NEEDED = new Set(Object.values(NEEDS).flat())

const clone = (o) => JSON.parse(JSON.stringify(o))
// flags that can change what happens or what is shown later; the rest are only for the record
const RELEVANT = new Set()
for (const n of Object.values(NODES)) for (const c of n.choices || []) if (c.req?.flag) RELEVANT.add(c.req.flag)
for (const l of Object.values(langs)) for (const t of Object.values(l.nodes)) for (const f of [...Object.keys(t.ifFlag || {}), ...Object.keys(t.ifNotFlag || {})]) RELEVANT.add(f)
function keyOf (st) {
  const flags = Object.keys(st.flags).filter(f => st.flags[f] && (RELEVANT.has(f) || f.startsWith('hub_'))).sort().join(',')
  // only what can change what happens next: bond up to the highest requirement, courage level
  const lv = game.levels.courage
  const seen = [...new Set(st.path)].filter(n => NEEDED.has(n)).sort().join(',')
  return [st.node, Math.min(st.bond, 60), flags, st.items.slice().sort().join(','), lv, seen].join('|')
}
function actions () {
  const n = game.node
  if (n.ending) return []
  if (n.hub && !n.hub.options.some(o => game.s.flags['hub_' + o.loc])) {
    return n.hub.options.map(o => ({ label: 'hub:' + o.loc, run: () => game.hubGo(o) }))
  }
  const out = []
  for (const c of n.choices || []) {
    if (!game.checkReq(c.req).ok) continue
    if (c.dice) {
      out.push({ label: c.id + ':ok', choice: c, run: () => game.resolveDice(c, true) })
      out.push({ label: c.id + ':ko', choice: c, run: () => game.resolveDice(c, false) })
    } else out.push({ label: c.id, choice: c, run: () => game.choose(c) })
  }
  return out
}

// ── explore ───────────────────────────────────────────────
const visitedNodes = new Set()
const takenChoices = new Set()
const shownIf = new Set()
const shownIfNot = new Set()
const endings = {}
const revealed = new Set(); const unlocked = new Set(); const places = new Set()
const mustBefore = {} // node -> intersection of the pages seen before it
const graph = new Map() // state -> [next states]
const terminal = new Set()
let states = 0

game.newGame()
const stack = [clone(game.s)]
const seenKeys = new Map()
seenKeys.set(keyOf(game.s), 0)
const order = [clone(game.s)]
while (stack.length) {
  const st = stack.pop()
  game.s = clone(st)
  const k = keyOf(game.s)
  states++
  if (states % 20000 === 0) console.log('…', states, 'situations, queue', stack.length)
  const id = game.s.node
  const n = NODES[id]
  visitedNodes.add(id)
  game.s.paintings.forEach(p => revealed.add(p))
  Object.keys(game.s.lessons).forEach(l => unlocked.add(l))
  game.s.locations.forEach(l => places.add(l))
  const before = new Set(game.s.path.slice(0, -1))
  mustBefore[id] = mustBefore[id] ? new Set([...mustBefore[id]].filter(x => before.has(x))) : before
  for (const [need, list] of Object.entries(NEEDS)) {
    if (need !== id) continue
    for (const x of list) if (!before.has(x)) fail(`page "${id}" reached without "${x}" first (path: ${game.s.path.slice(-8).join(' → ')})`)
  }
  const tx = langs.bg.nodes[id] || {}
  for (const f of Object.keys(tx.ifFlag || {})) if (game.s.flags[f]) shownIf.add(id + '.' + f)
  for (const f of Object.keys(tx.ifNotFlag || {})) if (!game.s.flags[f]) shownIfNot.add(id + '.' + f)
  if (n.ending) { endings[n.ending] = endings[n.ending] || { min: 999, max: -1 }; endings[n.ending].min = Math.min(endings[n.ending].min, game.s.bond); endings[n.ending].max = Math.max(endings[n.ending].max, game.s.bond); terminal.add(k); graph.set(k, []); continue }
  const acts = actions()
  if (!acts.length) fail(`dead end at "${id}": no choice can be taken (flags: ${Object.keys(game.s.flags).join(',')})`)
  const nexts = []
  for (const a of acts) {
    game.s = clone(st)
    takenChoices.add(id + '.' + a.label)
    a.run()
    const to = game.s.node
    if (!NODES[to]) { fail(`"${id}" ${a.label} leads to a missing page "${to}"`); continue }
    const tn = NODES[to]
    if (!tn.ending && tn.ch < n.ch) fail(`chapter goes back: "${id}" (ch ${n.ch}) → "${to}" (ch ${tn.ch})`)
    if (n.hub && tn === NODES[n.hub.exit] && n.hub.options.some(o => !game.s.flags['hub_' + o.loc])) fail(`hub "${id}" left before all its places`)
    const nk = keyOf(game.s)
    nexts.push(nk)
    if (!seenKeys.has(nk)) { seenKeys.set(nk, 1); stack.push(clone(game.s)) }
  }
  graph.set(k, nexts)
}

// ── checks over everything that was seen ─────────────────
for (const id of Object.keys(NODES)) if (!visitedNodes.has(id)) fail(`page "${id}" can never be reached`)
for (const [id, n] of Object.entries(NODES)) {
  for (const c of n.choices || []) {
    const labels = c.dice ? [c.id + ':ok', c.id + ':ko'] : [c.id]
    for (const l of labels) if (!takenChoices.has(id + '.' + l)) fail(`choice "${id}.${l}" can never be taken${c.req ? ' (req ' + JSON.stringify(c.req) + ')' : ''}`)
  }
  const tx = langs.bg.nodes[id] || {}
  for (const f of Object.keys(tx.ifFlag || {})) if (!shownIf.has(id + '.' + f)) fail(`text "${id}.ifFlag.${f}" can never be shown`)
  for (const f of Object.keys(tx.ifNotFlag || {})) if (!shownIfNot.has(id + '.' + f)) fail(`text "${id}.ifNotFlag.${f}" can never be shown`)
}
const allEndings = [...new Set(Object.values(NODES).filter(n => n.ending).map(n => n.ending))]
for (const e of allEndings) if (!endings[e]) fail(`ending "${e}" can never be reached`)
for (const p of PAINTINGS) if (!revealed.has(p.id)) fail(`painting "${p.id}" is never revealed`)
for (const l of LESSONS) if (!unlocked.has(l.id)) fail(`lesson "${l.id}" is never unlocked`)
for (const l of LOCATIONS) if (!places.has(l.id)) fail(`place "${l.id}" is never visited`)

// every situation must still lead to some ending (no loop you can't leave)
const canEnd = new Set(terminal)
let grew = true
while (grew) {
  grew = false
  for (const [k, nx] of graph) if (!canEnd.has(k) && nx.some(x => canEnd.has(x))) { canEnd.add(k); grew = true }
}
const stuck = [...graph.keys()].filter(k => !canEnd.has(k))
if (stuck.length) fail(`${stuck.length} situation(s) can never reach an ending, e.g. ${stuck[0].split('|')[0]}`)

// the four languages tell the same story: same paragraphs, songs, optional texts and choices
for (const id of Object.keys(NODES)) {
  const [bg, en, es, ja] = ['bg', 'en', 'es', 'ja'].map(l => langs[l].nodes[id] || {})
  const shape = (t) => JSON.stringify({
    p: (t.text || []).map(x => x.startsWith('♪') ? 'song' : x.startsWith('✎') ? 'note' : 'p'),
    i: Object.keys(t.ifFlag || {}).sort(), n: Object.keys(t.ifNotFlag || {}).sort(),
    o: !!t.outro, c: Object.keys(t.choices || {}).sort(), a: Object.keys(t.after || {}).sort(), h: Object.keys(t.options || {}).sort()
  })
  if (shape(en) !== shape(bg)) fail(`page "${id}": English text has a different shape than Bulgarian`)
  if (shape(es) !== shape(bg)) fail(`page "${id}": Spanish text has a different shape than Bulgarian`)
  if (shape(ja) !== shape(bg)) fail(`page "${id}": Japanese text has a different shape than Bulgarian`)
}

// one step back always returns exactly to where you were, bridge text included
let undoChecked = 0
{
  game.newGame()
  // walk a few random playthroughs and try "back" after every step
  for (let run = 0; run < 40; run++) {
    game.newGame()
    for (let step = 0; step < 80; step++) {
      const acts = actions()
      if (!acts.length) break
      const before = JSON.stringify(game.s)
      const a = acts[Math.floor(Math.random() * acts.length)]
      a.run()
      const after = JSON.stringify(game.s)
      game.back()
      if (JSON.stringify(game.s) !== before) { fail(`"back" after ${a.label} at "${JSON.parse(before).node}" does not restore the page`); break }
      game.s = JSON.parse(after)
      undoChecked++
    }
  }
}

console.log(`\n\"Back\" checked after ${undoChecked} random steps.`)
console.log(`Explored ${states} situations, ${visitedNodes.size}/${Object.keys(NODES).length} pages, ${takenChoices.size} choice outcomes.`)
console.log('Endings reached (bond range, without lessons):', JSON.stringify(endings))
if (process.argv.includes('--before')) for (const [id, set] of Object.entries(mustBefore)) console.log(id.padEnd(14), [...set].join(' '))
console.log(problems ? `\n${problems} hole(s) found` : '\n✓ No holes: every page, choice, text and ending is reachable, nothing gets stuck')
process.exit(problems ? 1 : 0)
