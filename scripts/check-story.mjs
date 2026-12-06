import { readFileSync } from 'node:fs'
// Validates the gamebook: links, translations, reachability, endings, bond range.
// Run: npm run check:story
import { register } from 'node:module'
register('./loader-hooks.mjs', import.meta.url)

const S = await import('../src/content/structure.js')
const langs = { bg: (await import('../src/content/bg.js')).default, en: (await import('../src/content/en.js')).default, es: (await import('../src/content/es.js')).default }
const { NODES, START_NODE, LESSONS, PAINTINGS, LOCATIONS, ITEMS } = S
let errors = 0
const err = (m) => { errors++; console.error('✗', m) }

// 1) links
for (const [id, n] of Object.entries(NODES)) {
  const targets = []
  for (const c of n.choices || []) {
    if (c.to) targets.push(c.to)
    if (c.dice) targets.push(c.dice.ok, c.dice.ko)
    if (c.fx?.lesson && !LESSONS.find(l => l.id === c.fx.lesson)) err(`${id}: unknown lesson ${c.fx.lesson}`)
  }
  if (n.hub) { n.hub.options.forEach(o => targets.push(o.to)); targets.push(n.hub.exit) }
  for (const t of targets) if (!NODES[t]) err(`${id} → missing node "${t}"`)
  if (!n.ending && !n.hub && !(n.choices || []).length) err(`${id}: dead end without ending`)
  if (n.loc && !LOCATIONS.find(l => l.id === n.loc)) err(`${id}: unknown loc ${n.loc}`)
  if (n.art && !PAINTINGS.find(p => p.id === n.art)) err(`${id}: unknown art ${n.art}`)
  if (n.fx?.item && !ITEMS[n.fx.item]) err(`${id}: unknown item ${n.fx.item}`)
  if (n.fx?.lesson && !LESSONS.find(l => l.id === n.fx.lesson)) err(`${id}: unknown lesson ${n.fx.lesson}`)
}

// 2) translations
for (const [lang, c] of Object.entries(langs)) {
  for (const [id, n] of Object.entries(NODES)) {
    const t = c.nodes[id]
    if (!t) { err(`[${lang}] missing node text ${id}`); continue }
    if (!t.title || !t.text?.length) err(`[${lang}] ${id}: empty title/text`)
    for (const ch of n.choices || []) if (!t.choices?.[ch.id]) err(`[${lang}] ${id}: missing choice ${ch.id}`)
    if (n.hub) for (const o of n.hub.options) if (!t.options?.[o.loc]) err(`[${lang}] ${id}: missing hub option ${o.loc}`)
    // bridges: same choices in every language, only for real choices
    const ref = langs.bg.nodes[id]?.after || {}
    for (const k of new Set([...Object.keys(ref), ...Object.keys(t.after || {})])) {
      if (!t.after?.[k]) err(`[${lang}] ${id}: missing bridge ${k}`)
      if (!(n.choices || []).some(ch => ch.id === k)) err(`[${lang}] ${id}: bridge for unknown choice ${k}`)
    }
  }
  for (const id of Object.keys(c.nodes)) if (!NODES[id]) err(`[${lang}] orphan text ${id}`)
  for (const l of LESSONS) {
    const t = c.lessons[l.id]
    if (!t) { err(`[${lang}] missing lesson ${l.id}`); continue }
    if (t.quiz.length !== l.answers.length) err(`[${lang}] lesson ${l.id}: quiz count`)
    t.quiz.forEach((q, i) => { if (!q.options[l.answers[i]]) err(`[${lang}] lesson ${l.id} q${i}: bad answer index`) })
  }
  for (const p of PAINTINGS) if (!c.paintings[p.id]?.title) err(`[${lang}] painting ${p.id}`)
  for (const l of LOCATIONS) if (!c.locations[l.id]?.name) err(`[${lang}] location ${l.id}`)
}

// 2b) drawing course
const C = await import('../src/content/courseStructure.js')
for (const lang of ['bg', 'en', 'es']) {
  const ct = (await import(`../src/content/course/${lang}.js`)).default
  for (const m of C.COURSE_MODULES) if (!ct.modules[m.id]?.title) err(`[${lang}] course module ${m.id}`)
  for (const l of C.COURSE_LESSONS) {
    const t = ct.lessons[l.id]
    if (!t) { err(`[${lang}] missing course lesson ${l.id}`); continue }
    for (const k of ['title', 'intro', 'tip']) if (!t[k]) err(`[${lang}] course ${l.id}: ${k}`)
    if (!t.points?.length || !t.steps?.length) err(`[${lang}] course ${l.id}: points/steps`)
    if (t.quiz.length !== l.answers.length) err(`[${lang}] course ${l.id}: quiz count`)
    t.quiz.forEach((q, i) => { if (!q.options[l.answers[i]]) err(`[${lang}] course ${l.id}: answer index`) })
  }
}
// 2c) no long dashes anywhere in the book's texts
const textFiles = ['src/content/bg.js', 'src/content/en.js', 'src/content/es.js', 'src/content/course/bg.js', 'src/content/course/en.js', 'src/content/course/es.js', 'src/i18n/bg/index.js', 'src/i18n/en/index.js', 'src/i18n/es/index.js']
for (const f of textFiles) if (/[—–]/.test(readFileSync(new URL('../' + f, import.meta.url), 'utf8'))) err(`long dash found in ${f}`)

// 3) exhaustive walk (all choices, both dice outcomes, all hub orders) - bond range per ending
const endings = {}
let paths = 0
const memo = new Set()
// only flags that can change what happens next matter for de-duplication
const RELEVANT = new Set(Object.values(NODES).flatMap(n => (n.choices || []).map(c => c.req?.flag).filter(Boolean)))
const key = (id, st) => id + '|' + st.bond + '|' + Object.keys(st.flags).filter(f => st.flags[f] && (RELEVANT.has(f) || f.startsWith('hub_'))).sort().join(',')
function walk (id, st, depth) {
  if (depth > 120) return err('loop at ' + id)
  const k = key(id, st)
  if (memo.has(k)) return
  memo.add(k)
  const n = NODES[id]
  st = { ...st, flags: { ...st.flags } }
  if (n.fx) apply(n.fx, st)
  if (n.ending) {
    paths++
    const e = endings[n.ending] ||= { min: 999, max: -1, count: 0 }
    e.min = Math.min(e.min, st.bond); e.max = Math.max(e.max, st.bond); e.count++
    return
  }
  if (n.hub) {
    const opts = n.hub.options.filter(o => !st.flags['hub_' + o.loc])
    const visited = n.hub.options.length - opts.length
    if (visited >= n.hub.min) walk(n.hub.exit, st, depth + 1)
    for (const o of opts) {
      const s2 = { ...st, flags: { ...st.flags, ['hub_' + o.loc]: true } }
      const sub = NODES[o.to]
      // hub sub-nodes return to hub: emulate their effects + each choice
      s2.flags = { ...s2.flags }; if (sub.fx) apply(sub.fx, s2)
      for (const c of sub.choices) { const s3 = { ...s2, flags: { ...s2.flags } }; apply(c.fx, s3); walkHub(id, s3, depth + 1) }
    }
    return
  }
  for (const c of n.choices) {
    if (c.req?.bond && st.bond < c.req.bond) continue
    if (c.req?.flag && !st.flags[c.req.flag]) continue
    const s2 = { ...st, flags: { ...st.flags } }
    apply(c.fx, s2)
    if (c.dice) { walk(c.dice.ok, s2, depth + 1); walk(c.dice.ko, s2, depth + 1) } else walk(c.to, s2, depth + 1)
  }
}
function walkHub (hubId, st, depth) { // re-enter hub without re-applying hub fx
  const k = 'H' + key(hubId, st)
  if (memo.has(k)) return
  memo.add(k)
  const n = NODES[hubId]
  const opts = n.hub.options.filter(o => !st.flags['hub_' + o.loc])
  if (n.hub.options.length - opts.length >= n.hub.min) walk(n.hub.exit, st, depth + 1)
  for (const o of opts) {
    const s2 = { ...st, flags: { ...st.flags, ['hub_' + o.loc]: true } }
    const sub = NODES[o.to]; if (sub.fx) apply(sub.fx, s2)
    for (const c of sub.choices) { const s3 = { ...s2, flags: { ...s2.flags } }; apply(c.fx, s3); walkHub(hubId, s3, depth + 1) }
  }
}
function apply (fx, st) {
  if (!fx) return
  if (fx.bond) st.bond = Math.min(100, st.bond + fx.bond)
  if (fx.flag) [].concat(fx.flag).forEach(f => { st.flags[f] = true })
}
walk(START_NODE, { bond: 0, flags: {} }, 0)

// reachability
const seen = new Set()
;(function mark (id) {
  if (seen.has(id)) return; seen.add(id)
  const n = NODES[id]
  for (const c of n.choices || []) { if (c.to) mark(c.to); if (c.dice) { mark(c.dice.ok); mark(c.dice.ko) } }
  if (n.hub) { n.hub.options.forEach(o => mark(o.to)); mark(n.hub.exit) }
})(START_NODE)
for (const id of Object.keys(NODES)) if (!seen.has(id)) err('unreachable node ' + id)

console.log(`Course lessons: ${C.COURSE_LESSONS.length} in ${C.COURSE_MODULES.length} modules`)
console.log(`Nodes: ${Object.keys(NODES).length}, lessons: ${LESSONS.length}, paintings: ${PAINTINGS.length}, locations: ${LOCATIONS.length}`)
console.log(`Distinct story states explored: ${memo.size}`)
console.log('Endings (bond without lesson bonuses):', endings)
console.log(errors ? `\n${errors} problem(s) found` : '\n✓ Story graph OK in bg / en / es')
process.exit(errors ? 1 : 0)
