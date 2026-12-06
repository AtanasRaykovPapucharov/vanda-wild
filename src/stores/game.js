// The gamebook engine: current page, skills, bond, inventory, flags, lessons, discoveries
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { load, save, remove } from './persist'
import { useMetaStore } from './meta'
import {
  NODES, START_NODE, SKILLS, XP_LEVELS, MAX_LEVEL, PERKS, LESSONS, LESSON_XP,
  VANDA_BONUS, PAINTINGS, LOCATIONS, lessonById
} from 'src/content/structure'

const KEY = 'vanda-wild:save:v1'
const UNDO_KEY = 'vanda-wild:undo:v1'
const MAX_UNDO = 8

/** probability (0..100) that 2d6 + bonus reaches target */
export function chanceOf (target, bonus) {
  const need = target - bonus
  let ok = 0
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b >= need) ok++
  return Math.round(ok / 36 * 100)
}

function freshState () {
  return {
    node: START_NODE,
    xp: Object.fromEntries(SKILLS.map(s => [s, 0])),
    bond: 0,
    coins: 2,
    items: ['sketchbook', 'pencil'],
    flags: {},
    path: [START_NODE],
    locations: ['camp'],
    paintings: [],
    lessons: {},
    rolls: { total: 0, ok: 0 },
    started: Date.now(),
    finished: null
  }
}

export function levelOf (xp) {
  let lvl = 0
  for (const t of XP_LEVELS) if (xp >= t) lvl++
  return lvl
}

export const useGameStore = defineStore('game', () => {
  const s = ref(load(KEY, freshState()))
  // migrate/repair saves made by older versions
  if (!NODES[s.value.node]) s.value.node = START_NODE
  // pages of the current game count as seen (saves from before the tree of choices)
  useMetaStore().markSeen((s.value.path || []).filter(id => NODES[id]))

  // ── one-step-back history (snapshots of the save) ──
  const undo = ref((() => { try { return JSON.parse(window.localStorage.getItem(UNDO_KEY) || '[]') } catch (e) { return [] } })())
  const canBack = computed(() => undo.value.length > 0)
  function snapshot () {
    undo.value.push(JSON.stringify(s.value))
    if (undo.value.length > MAX_UNDO) undo.value.shift()
  }
  function back () {
    const snap = undo.value.pop()
    if (snap) s.value = JSON.parse(snap)
  }
  watch(undo, v => { try { window.localStorage.setItem(UNDO_KEY, JSON.stringify(v)) } catch (e) { /* full */ } }, { deep: true })

  /** queue of UI events (toasts): { type, ...payload } */
  const events = ref([])
  const emit = (e) => events.value.push({ ...e, key: Math.random() })

  // ── getters ────────────────────────────────────────────────
  const node = computed(() => NODES[s.value.node])
  const nodeId = computed(() => s.value.node)
  const levels = computed(() => Object.fromEntries(SKILLS.map(k => [k, levelOf(s.value.xp[k] || 0)])))

  function perkActive (p, lv = levels.value, lessons = s.value.lessons) {
    if (p.all) return SKILLS.every(k => lv[k] >= p.all)
    if (p.lesson) return !!lessons[p.lesson]?.quiz
    return lv[p.skill] >= p.level
  }
  const perks = computed(() => PERKS.filter(p => perkActive(p)).map(p => p.id))

  function bonusFor (skill) {
    let b = levels.value[skill] || 0
    const parts = [{ key: 'level', value: b }]
    for (const p of PERKS) {
      if (!perks.value.includes(p.id)) continue
      if (p.skill === skill || p.all) {
        b += 1
        parts.push({ key: 'perk', perk: p.id, value: 1 })
      }
    }
    return { total: b, parts }
  }

  function checkReq (req) {
    if (!req) return { ok: true, missing: [] }
    const missing = []
    if (req.skill) {
      for (const [k, v] of Object.entries(req.skill)) {
        if ((levels.value[k] || 0) < v) missing.push({ type: 'skill', skill: k, value: v })
      }
    }
    if (req.bond && s.value.bond < req.bond) missing.push({ type: 'bond', value: req.bond })
    if (req.flag && !s.value.flags[req.flag]) missing.push({ type: 'flag', flag: req.flag })
    if (req.item && !s.value.items.includes(req.item)) missing.push({ type: 'item', item: req.item })
    return { ok: missing.length === 0, missing }
  }

  const hubVisited = computed(() => {
    const h = node.value?.hub
    if (!h) return []
    return h.options.filter(o => s.value.flags['hub_' + o.loc]).map(o => o.loc)
  })

  const progress = computed(() => {
    const lessonsDone = LESSONS.reduce((n, l) => {
      const st = s.value.lessons[l.id] || {}
      return n + (st.read ? 1 : 0) + (st.task ? 1 : 0) + (st.quiz ? 1 : 0)
    }, 0)
    const lessonTotal = LESSONS.length * 3
    const skillSum = SKILLS.reduce((n, k) => n + levels.value[k], 0)
    const skillTotal = SKILLS.length * MAX_LEVEL
    const parts = [
      lessonsDone / lessonTotal,
      skillSum / skillTotal,
      s.value.paintings.length / PAINTINGS.length,
      s.value.locations.length / LOCATIONS.length,
      Math.min(1, s.value.bond / 100)
    ]
    return {
      percent: Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100),
      lessonsDone, lessonTotal, skillSum, skillTotal,
      // whole lessons: read, drawn and passed
      lessonsFull: LESSONS.filter(l => { const st = s.value.lessons[l.id] || {}; return st.read && st.task && st.quiz }).length,
      lessonCount: LESSONS.length
    }
  })

  // ── mutations ──────────────────────────────────────────────
  function addXp (skill, n) {
    const beforeLv = { ...levels.value }
    const beforePerks = [...perks.value]
    s.value.xp[skill] = (s.value.xp[skill] || 0) + n
    emit({ type: 'xp', skill, value: n })
    const after = levelOf(s.value.xp[skill])
    if (after > beforeLv[skill]) emit({ type: 'level', skill, value: after })
    for (const p of perks.value) if (!beforePerks.includes(p)) emit({ type: 'perk', perk: p })
  }

  function reveal (id) {
    if (!s.value.paintings.includes(id)) {
      s.value.paintings.push(id)
      emit({ type: 'painting', painting: id })
    }
  }

  function unlockLesson (id) {
    if (!s.value.lessons[id]) {
      s.value.lessons[id] = { unlocked: true, read: false, task: false, quiz: false }
      emit({ type: 'lesson', lesson: id })
    }
  }

  function applyFx (fx) {
    if (!fx) return
    if (fx.xp) for (const [k, v] of Object.entries(fx.xp)) addXp(k, v)
    if (fx.bond) {
      s.value.bond = Math.max(0, Math.min(100, s.value.bond + fx.bond))
      emit({ type: 'bond', value: fx.bond })
    }
    if (fx.coins) {
      s.value.coins += fx.coins
      emit({ type: 'coins', value: fx.coins })
    }
    if (fx.item && !s.value.items.includes(fx.item)) {
      s.value.items.push(fx.item)
      emit({ type: 'item', item: fx.item })
    }
    if (fx.flag) [].concat(fx.flag).forEach(f => { s.value.flags[f] = true })
    if (fx.lesson) unlockLesson(fx.lesson)
    if (fx.reveal) fx.reveal.forEach(reveal)
  }

  function goto (id) {
    const n = NODES[id]
    if (!n) { console.warn('Missing node', id); return }
    useMetaStore().markSeen(id)
    s.value.bridge = null
    // a hub is shown once: after the first place, the summer walks on
    // through the places not yet seen, in order, and then leaves the hub
    if (n.hub && n.hub.options.some(o => s.value.flags['hub_' + o.loc])) {
      const next = n.hub.options.find(o => !s.value.flags['hub_' + o.loc])
      if (next) {
        s.value.flags['hub_' + next.loc] = true
        return goto(next.to)
      }
      return goto(n.hub.exit)
    }
    s.value.node = id
    s.value.path.push(id)
    if (n.loc && !s.value.locations.includes(n.loc)) {
      s.value.locations.push(n.loc)
      emit({ type: 'location', loc: n.loc })
    }
    if (n.art) reveal(n.art)
    applyFx(n.fx)
    if (n.ending) {
      s.value.finished = Date.now()
      const meta = useMetaStore()
      meta.addEnding(n.ending)
      emit({ type: 'ending', ending: n.ending })
    }
  }

  /** plain (non-dice) choice */
  function choose (choice) {
    if (!checkReq(choice.req).ok) return false
    snapshot()
    applyFx(choice.fx)
    // remember the choice: the next page opens with a sentence or two that follow from it
    const from = s.value.node
    goto(choice.to)
    s.value.bridge = { from, choice: choice.id }
    return true
  }

  function hubGo (opt) {
    snapshot()
    s.value.flags['hub_' + opt.loc] = true
    goto(opt.to)
  }

  // ── dice ───────────────────────────────────────────────────
  function diceBonus (dice) {
    if (dice.who === 'vanda') return { total: VANDA_BONUS, parts: [{ key: 'vanda', value: VANDA_BONUS }] }
    return bonusFor(dice.skill)
  }

  function roll2d6 () {
    const r = () => 1 + Math.floor(Math.random() * 6)
    return [r(), r()]
  }

  /** called by the dice dialog once the player accepts the final result */
  function exitHub (to) {
    snapshot()
    goto(to)
  }

  function chanceFor (dice) {
    return chanceOf(dice.target, diceBonus(dice).total)
  }

  function resolveDice (choice, success) {
    snapshot()
    s.value.rolls.total++
    if (success) s.value.rolls.ok++
    applyFx(choice.fx)
    goto(success ? choice.dice.ok : choice.dice.ko)
  }

  function spendCoin () {
    if (s.value.coins <= 0) return false
    s.value.coins--
    return true
  }

  // ── lessons ────────────────────────────────────────────────
  function lessonStep (id, step) {
    const st = s.value.lessons[id]
    if (!st || st[step]) return
    st[step] = true
    const l = lessonById[id]
    addXp(l.skill, LESSON_XP[step])
    if (step === 'quiz') {
      s.value.bond = Math.min(100, s.value.bond + 2)
      emit({ type: 'bond', value: 2 })
    }
    if (step === 'task') addXp('courage', 1)
  }

  function newGame () {
    s.value = freshState()
    events.value = []
    undo.value = []
    const meta = useMetaStore()
    meta.playthroughs++
  }

  function wipe () {
    remove(KEY)
    s.value = freshState()
  }

  watch(s, (v) => save(KEY, v), { deep: true })

  return {
    s, events, node, nodeId, levels, perks, hubVisited, progress, canBack, back, exitHub, chanceFor,
    bonusFor, checkReq, diceBonus, roll2d6, resolveDice, spendCoin,
    choose, goto, hubGo, applyFx, lessonStep, unlockLesson, newGame, wipe
  }
})
