// =====================================================================
// Game Book Studio – двигател на плейъра (без Vue, лесен за тестове)
// state = { part, vars, visited: [], history: [], ended: 'good'|'neutral'|'bad'|null }
//
// ВАЖНО: файлът е без import-и – същият код се вгражда и в „Свали като сайт“
// (src/builder/exportHtml.js маха думите „export“ и го слага в HTML файла).
// =====================================================================

const tr = (field, lang) => (field == null ? '' : typeof field === 'string' ? field : field[lang] ?? '')
const conds = (c) => (Array.isArray(c) ? c : c && typeof c === 'object' ? [c] : []).filter((x) => x && typeof x === 'object')

const num = (v) => (typeof v === 'number' ? v : Number(v))

/** стойност от редактора: 'true'/'false' → boolean, число → number, друго → текст */
export function parseValue(v) {
  if (typeof v !== 'string') return v
  const s = v.trim()
  if (s === 'true' || s === 'да') return true
  if (s === 'false' || s === 'не') return false
  if (s !== '' && !Number.isNaN(Number(s))) return Number(s)
  return s
}

/** вярно ли е условието; масив = всички трябва да са верни */
export function checkCond(cond, vars) {
  if (Array.isArray(cond)) return cond.every((c) => checkCond(c, vars))
  if (!cond || !cond.var) return true
  const a = vars[cond.var]
  const b = parseValue(cond.value)
  switch (cond.op) {
    case '>=': return num(a) >= num(b)
    case '<=': return num(a) <= num(b)
    case '>': return num(a) > num(b)
    case '<': return num(a) < num(b)
    case '!=': return a !== b
    default: return a === b // '=='
  }
}

export function applySet(set, vars) {
  for (const s of set ?? []) {
    if (!s.var) continue
    const v = parseValue(s.value)
    if (s.op === '+') vars[s.var] = num(vars[s.var] ?? 0) + num(v)
    else if (s.op === '-') vars[s.var] = num(vars[s.var] ?? 0) - num(v)
    else vars[s.var] = v
  }
  return vars
}

export function start(story, from) {
  const state = { part: null, vars: JSON.parse(JSON.stringify(story.vars ?? {})), visited: [], history: [], ended: null }
  return enter(story, state, from && story.parts[from] ? from : story.start)
}

/** влизане в част: прилага промените по променливите и отбелязва края */
export function enter(story, state, id) {
  const p = story.parts[id]
  if (!p) return state
  if (state.part) state.history.push(state.part)
  state.part = id
  if (!state.visited.includes(id)) state.visited.push(id)
  applySet(p.set, state.vars)
  state.ended = p.type === 'ending' ? p.ending?.kind ?? 'neutral' : null
  return state
}

export function visibleChoices(story, state) {
  const p = story.parts[state.part]
  if (!p || p.type !== 'story') return []
  return p.choices.filter((c) => c.to && story.parts[c.to] && checkCond(c.if, state.vars))
}

export function choose(story, state, choiceId) {
  const c = visibleChoices(story, state).find((x) => x.id === choiceId)
  if (!c) return state
  applySet(c.set, state.vars) // промени при избора (преди следващата част)
  return enter(story, state, c.to)
}

/** хвърля зара; връща { roll, ok, to } (rnd е за тестове) */
export function rollDice(story, state, rnd = Math.random) {
  const p = story.parts[state.part]
  const sides = Math.max(2, Number(p.dice.sides) || 6)
  const roll = 1 + Math.floor(rnd() * sides)
  const ok = roll >= Number(p.dice.need || 1)
  return { roll, ok, to: ok ? p.dice.win : p.dice.lose }
}

export function normalizeAnswer(s) {
  return String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ').replace(',', '.')
}

/** верен е отговор от който и да е език на книгата; няколко верни – с „;“ */
export function checkAnswer(story, state, answer) {
  const p = story.parts[state.part]
  const all = story.langs.flatMap((l) => String(tr(p.quiz.answer, l)).split(';')).map(normalizeAnswer).filter(Boolean)
  const ok = all.includes(normalizeAnswer(answer))
  return { ok, to: ok ? p.quiz.right : p.quiz.wrong }
}

export function back(story, state) {
  const prev = state.history.pop()
  if (prev && story.parts[prev]) {
    state.part = prev
    state.ended = null
  }
  return state
}


/** допълнителните абзаци на частта, чиито условия са верни */
export function visibleExtras(story, state) {
  const p = story.parts[state.part]
  return (p?.extra ?? []).filter((x) => checkCond(conds(x.if), state.vars))
}

/** променливите, които читателят вижда: без тези с „_“ в началото и без нулевите (0 / false) */
export const shownVars = (vars) => Object.entries(vars ?? {}).filter(([k, v]) => !k.startsWith('_') && v !== 0 && v !== false && v !== '')
