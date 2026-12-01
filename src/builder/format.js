// =====================================================================
// Game Book Studio – формат на книгата-игра, версия 2
//
// Книга-игра → ГЛАВИ (подредени) → ЧАСТИ (номерирани №1, №2…; всяка част е в една глава)
// Всеки текст е на един или два езика: { bg: '…', en: '…' } (L-поле).
//
// {
//   format: 2,
//   langs: ['bg'] | ['bg', 'en'] | ['en', 'bg'],   // първият е основният
//   title: L, subtitle: L, description: L,
//   cover: { art, accent, image?, path?, focus?: { x, y } (%), showTitle },   (image = качена корица)
//   background: { image, path, dim (0–90 % затъмняване), blur (0–12 px) } | null   (фон при четене),
//   start: '<id на началната част>',
//   vars: { точки: 0, фенер: false },
//   chapters: [{ id, title: L, color }],          // реда на главите
//   parts: { '<id>': Part },
//   prompts: [{ id, title, text, scope }]          // AI промптове (по желание)
// }
//
// Part:
//   num, chapter, title: L, text: L, type: 'story' | 'dice' | 'quiz' | 'ending', pos: { x, y }
//   story  → choices: [{ id, label: L, to, if: [Cond], set: [Set] }]   (if = всички условия да са верни; set = промени при избор)
//   dice   → dice:  { sides, need, win, lose }
//   quiz   → quiz:  { answer: L, right, wrong }      ('56; петдесет и шест' – няколко верни с „;“)
//   ending → ending: { kind: 'good' | 'neutral' | 'bad' }
//   set    → [{ var, op: '=' | '+' | '-', value }]  (при влизане в частта)
//   extra  → [{ id, if: [Cond], text: L }]           (допълнителен абзац, само ако условията са верни)
//   Cond   = { var, op, value }; променлива с име „_…“ не се показва на читателя
// =====================================================================

export const FORMAT = 2
export const LANGS = ['bg', 'en']
export const TYPES = ['story', 'dice', 'quiz', 'ending']
export const ENDING_KINDS = ['good', 'neutral', 'bad']
export const COND_OPS = ['>=', '<=', '==', '!=', '>', '<']
export const SET_OPS = ['=', '+', '-']
export const COVER_ARTS = ['generic', 'atlas', 'ledger', 'guitar', 'dawn', 'fisher']
export const CHAPTER_COLORS = ['#8c9cff', '#f5c06b', '#5fe0b5', '#ff8fa8', '#c79bff', '#6fd3ff', '#ffb36b', '#a3e07a']
export const LIMITS = { parts: 400, chapters: 40, text: 4000, label: 120, title: 120, vars: 30, prompts: 40, prompt: 6000 }

// ---------- езици ----------
export const mainLang = (s) => s?.langs?.[0] ?? 'bg'

/** L-поле → текст на дадения език ('' ако липсва) */
export function tr(field, lang) {
  if (field == null) return ''
  if (typeof field === 'string') return field
  return field[lang] ?? ''
}

/** текст за показване: езикът → основният → който и да е */
export function txt(field, lang, main = 'bg') {
  return tr(field, lang) || tr(field, main) || (field && typeof field === 'object' ? Object.values(field).find(Boolean) : '') || ''
}

/** условие(я) → масив от { var, op, value } (старият формат беше един обект) */
export const conds = (c) => (Array.isArray(c) ? c : c && typeof c === 'object' ? [c] : []).filter((x) => x && typeof x === 'object')

const L = (v, main) => (v && typeof v === 'object' && !Array.isArray(v) ? v : { [main]: v == null ? '' : String(v) })

/** липсва ли превод на някой от езиците на книгата */
export const missingIn = (field, langs) => langs.filter((l) => !String(tr(field, l)).trim())

// ---------- id ----------
export function uid(prefix = 'p') {
  const r =
    typeof crypto !== 'undefined' && crypto.getRandomValues
      ? Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 7)
      : Math.random().toString(36).slice(2, 9)
  return `${prefix}${r}`
}

// ---------- части ----------
export function normalizePart(p, main = 'bg') {
  p.title = L(p.title, main)
  p.text = L(p.text, main)
  p.pos ??= { x: 0, y: 0 }
  if (!TYPES.includes(p.type)) p.type = 'story'
  p.choices ??= []
  for (const c of p.choices) {
    c.id ??= uid('o')
    c.label = L(c.label, main)
    c.to ??= ''
    c.if = conds(c.if)
    c.set ??= []
  }
  p.extra ??= []
  for (const x of p.extra) {
    x.id ??= uid('x')
    x.if = conds(x.if)
    x.text = L(x.text, main)
  }
  p.dice ??= { sides: 6, need: 4, win: '', lose: '' }
  p.quiz ??= { answer: {}, right: '', wrong: '' }
  p.quiz.answer = L(p.quiz.answer, main)
  p.ending ??= { kind: 'good' }
  p.set ??= []
  return p
}

export function newPart(story, { chapter, type = 'story', pos, ...extra } = {}) {
  const p = normalizePart({ type, pos: pos ?? { x: 0, y: 0 }, title: {}, text: {}, ...extra }, mainLang(story))
  p.chapter = chapter ?? story.chapters[0]?.id
  p.num = nextNum(story)
  return p
}

export const nextNum = (s) => Math.max(0, ...Object.values(s.parts ?? {}).map((p) => Number(p.num) || 0)) + 1

/** нова част в книгата; връща id */
export function addPart(story, opts = {}) {
  const id = uid()
  story.parts[id] = newPart(story, opts)
  return id
}

// ---------- глави ----------
export function addChapter(story, title = {}) {
  const id = uid('g')
  const color = CHAPTER_COLORS[story.chapters.length % CHAPTER_COLORS.length]
  story.chapters.push({ id, title: L(title, mainLang(story)), color })
  return id
}

/** изтрива глава; частите ѝ отиват в съседната (книгата винаги има поне една глава) */
export function removeChapter(story, id) {
  if (story.chapters.length <= 1) return false
  const i = story.chapters.findIndex((c) => c.id === id)
  if (i < 0) return false
  const to = story.chapters[i === 0 ? 1 : i - 1].id
  for (const p of Object.values(story.parts)) if (p.chapter === id) p.chapter = to
  story.chapters.splice(i, 1)
  return true
}

export function moveChapter(story, id, d) {
  const a = story.chapters
  const i = a.findIndex((c) => c.id === id)
  const j = i + d
  if (i < 0 || j < 0 || j >= a.length) return
  const [x] = a.splice(i, 1)
  a.splice(j, 0, x)
}

/** частите в една глава, по номер */
export const partsOf = (story, chapterId) =>
  Object.entries(story.parts)
    .filter(([, p]) => p.chapter === chapterId)
    .sort((a, b) => a[1].num - b[1].num)
    .map(([id]) => id)

/** [1,2,3,5,8,9] → „1–3, 5, 8–9“ */
export function ranges(nums) {
  const a = [...new Set(nums.map(Number))].sort((x, y) => x - y)
  const out = []
  for (let i = 0; i < a.length; i++) {
    let j = i
    while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++
    out.push(j > i ? `${a[i]}–${a[j]}` : `${a[i]}`)
    i = j
  }
  return out.join(', ')
}

/** номерира частите 1…N: по реда на главите, началната първа, после по мястото на картата */
export function renumber(story) {
  const order = new Map(story.chapters.map((c, i) => [c.id, i]))
  const ids = Object.keys(story.parts).sort((a, b) => {
    const pa = story.parts[a], pb = story.parts[b]
    return (
      (order.get(pa.chapter) ?? 99) - (order.get(pb.chapter) ?? 99) ||
      (a === story.start ? -1 : b === story.start ? 1 : 0) ||
      pa.pos.y - pb.pos.y ||
      pa.pos.x - pb.pos.x
    )
  })
  ids.forEach((id, i) => (story.parts[id].num = i + 1))
  return story
}

// ---------- книга ----------
const EMPTY = () => ({})

/** поправя/мигрира JSON (вкл. формат 1), за да е безопасен за редактора и плейъра */
export function normalizeStory(s) {
  s = s && typeof s === 'object' ? s : {}

  // формат 1: chapters = { id: част } → една глава с всички части
  if (!s.parts && s.chapters && !Array.isArray(s.chapters)) {
    const old = s.chapters
    s.parts = old
    s.chapters = [{ id: 'g1', title: { bg: 'Глава 1', en: 'Chapter 1' }, color: CHAPTER_COLORS[0] }]
    for (const p of Object.values(s.parts)) p.chapter = 'g1'
  }

  s.langs = Array.isArray(s.langs) ? s.langs.filter((l) => LANGS.includes(l)) : []
  if (!s.langs.length) s.langs = ['bg']
  s.langs = [...new Set(s.langs)]
  const main = s.langs[0]

  s.format = FORMAT
  s.title = L(s.title, main)
  s.subtitle = L(s.subtitle, main)
  s.description = L(s.description, main)
  s.cover ??= { art: 'generic', accent: '#6b7bff' }
  s.cover.focus ??= { x: 50, y: 50 }
  s.cover.showTitle ??= true
  s.background ??= null
  s.vars ??= {}
  s.parts ??= {}
  s.prompts ??= []
  s.chapters = Array.isArray(s.chapters) ? s.chapters : []
  for (const c of s.chapters) {
    c.title = L(c.title, main)
    c.color ??= CHAPTER_COLORS[0]
  }
  if (!s.chapters.length) s.chapters.push({ id: 'g1', title: { bg: 'Глава 1', en: 'Chapter 1' }, color: CHAPTER_COLORS[0] })
  const chapterIds = new Set(s.chapters.map((c) => c.id))

  let n = Math.max(0, ...Object.values(s.parts).map((p) => Number(p.num) || 0))
  for (const p of Object.values(s.parts)) {
    normalizePart(p, main)
    if (!chapterIds.has(p.chapter)) p.chapter = s.chapters[0].id
    if (!(Number(p.num) > 0)) p.num = ++n
  }
  if (!s.start || !s.parts[s.start]) s.start = Object.keys(s.parts)[0] ?? ''
  return s
}

/**
 * Нова книга-игра с малък пример („Старият фар“) – на двата езика,
 * за да може английският да се включи по всяко време. pick(key) → { bg, en }.
 */
export function newStory({ lang = 'bg', pick = () => EMPTY() } = {}) {
  const s = normalizeStory({ langs: [lang], title: pick('newTitle'), vars: { точки: 0 } })
  s.chapters = []
  const g1 = addChapter(s, pick('sample.g1'))
  const g2 = addChapter(s, pick('sample.g2'))
  const c1 = addPart(s, { chapter: g1, title: pick('sample.c1t'), text: pick('sample.c1x') })
  const c2 = addPart(s, { chapter: g1, type: 'dice', title: pick('sample.c2t'), text: pick('sample.c2x') })
  const c3 = addPart(s, { chapter: g1, type: 'quiz', title: pick('sample.c3t'), text: pick('sample.c3x') })
  const e1 = addPart(s, { chapter: g2, type: 'ending', title: pick('sample.e1t'), text: pick('sample.e1x'), ending: { kind: 'good' } })
  const e2 = addPart(s, { chapter: g2, type: 'ending', title: pick('sample.e2t'), text: pick('sample.e2x'), ending: { kind: 'bad' } })
  s.parts[c1].choices = [
    { id: uid('o'), label: pick('sample.c1a'), to: c2 },
    { id: uid('o'), label: pick('sample.c1b'), to: c3 }
  ]
  s.parts[c2].dice = { sides: 6, need: 4, win: e1, lose: e2 }
  s.parts[c3].quiz = { answer: { bg: '12', en: '12' }, right: e1, wrong: c2 }
  s.parts[c3].set = [{ var: 'точки', op: '+', value: 1 }]
  s.start = c1
  return s
}

// ---------- стрелки ----------
/** изходите на една част: [{ key, kind, to, label, cond }] */
export function exitsOf(p) {
  if (!p) return []
  switch (p.type) {
    case 'story':
      return p.choices.map((c) => ({ key: `choice:${c.id}`, kind: 'choice', to: c.to, label: c.label, cond: c.if, set: c.set }))
    case 'dice':
      return [
        { key: 'win', kind: 'win', to: p.dice.win },
        { key: 'lose', kind: 'lose', to: p.dice.lose }
      ]
    case 'quiz':
      return [
        { key: 'right', kind: 'right', to: p.quiz.right },
        { key: 'wrong', kind: 'wrong', to: p.quiz.wrong }
      ]
    default:
      return []
  }
}

export function edgesOf(story) {
  const out = []
  for (const [from, p] of Object.entries(story.parts)) {
    for (const e of exitsOf(p)) if (e.to && story.parts[e.to]) out.push({ from, ...e })
  }
  return out
}

export function reachable(story) {
  const seen = new Set()
  const stack = story.start && story.parts[story.start] ? [story.start] : []
  while (stack.length) {
    const id = stack.pop()
    if (seen.has(id)) continue
    seen.add(id)
    for (const e of exitsOf(story.parts[id])) if (e.to && story.parts[e.to] && !seen.has(e.to)) stack.push(e.to)
  }
  return seen
}

export function removePart(story, id) {
  delete story.parts[id]
  for (const p of Object.values(story.parts)) {
    for (const c of p.choices) if (c.to === id) c.to = ''
    if (p.dice.win === id) p.dice.win = ''
    if (p.dice.lose === id) p.dice.lose = ''
    if (p.quiz.right === id) p.quiz.right = ''
    if (p.quiz.wrong === id) p.quiz.wrong = ''
  }
  if (story.start === id) story.start = Object.keys(story.parts)[0] ?? ''
}

/** свързва: при разказ – нов избор; при зар/задача – първия празен изход */
export function connect(story, from, to, label = {}) {
  const p = story.parts[from]
  if (!p || !story.parts[to]) return false
  if (p.type === 'story') {
    p.choices.push({ id: uid('o'), label: L(label, mainLang(story)), to })
    return true
  }
  if (p.type === 'dice') {
    if (!p.dice.win) p.dice.win = to
    else p.dice.lose = to
    return true
  }
  if (p.type === 'quiz') {
    if (!p.quiz.right) p.quiz.right = to
    else p.quiz.wrong = to
    return true
  }
  return false
}

export function disconnect(story, from, key) {
  const p = story.parts[from]
  if (!p) return
  if (key.startsWith('choice:')) {
    const id = key.slice(7)
    p.choices = p.choices.filter((c) => c.id !== id)
  } else if (key === 'win') p.dice.win = ''
  else if (key === 'lose') p.dice.lose = ''
  else if (key === 'right') p.quiz.right = ''
  else if (key === 'wrong') p.quiz.wrong = ''
}

// ---------- имена за показване ----------
export const chapterOf = (story, partId) => story.chapters.find((c) => c.id === story.parts[partId]?.chapter)

export function chapterName(story, chapterId, lang, t) {
  const i = story.chapters.findIndex((c) => c.id === chapterId)
  const c = story.chapters[i]
  const name = c ? txt(c.title, lang, mainLang(story)).trim() : ''
  return name || t('builder.chapterN', { n: i + 1 })
}

/** „№7 · Катинарът“ (или само „№7“) */
export function partLabel(story, id, lang, t) {
  const p = story.parts[id]
  if (!p) return '?'
  const title = txt(p.title, lang, mainLang(story)).trim()
  if (title) return `№${p.num} · ${title}`
  // без заглавие – началото на текста, за да се познава частта
  const words = txt(p.text, lang, mainLang(story)).replace(/[*_#>]/g, '').replace(/\s+/g, ' ').trim()
  if (!words) return t('builder.partN', { n: p.num })
  return `№${p.num} · ${words.length > 34 ? `${words.slice(0, 33).replace(/\s\S*$/, '')}…` : words}`
}

// ---------- проверка ----------
/**
 * Проблемите в книгата: [{ level: 'error' | 'warn', code, part?, chapter?, params? }]
 * error = не може да се изиграе докрай; warn = вероятно грешка; info = липсва превод.
 */
export function validate(story) {
  const out = []
  const ids = Object.keys(story.parts)
  const add = (level, code, part, params, chapter) => out.push({ level, code, part, params, chapter })
  const langs = story.langs

  if (!ids.length) add('error', 'noParts')
  if (!story.start || !story.parts[story.start]) add('error', 'noStart')
  if (!ids.some((id) => story.parts[id].type === 'ending')) add('error', 'noEnding')
  if (ids.length > LIMITS.parts) add('error', 'tooMany', null, { n: LIMITS.parts })
  for (const c of story.chapters) if (!partsOf(story, c.id).length) add('warn', 'emptyChapter', null, null, c.id)

  const nums = new Map()
  for (const id of ids) nums.set(story.parts[id].num, (nums.get(story.parts[id].num) ?? 0) + 1)

  const seen = reachable(story)
  for (const id of ids) {
    const p = story.parts[id]
    if (nums.get(p.num) > 1) add('warn', 'dupNum', id, { n: p.num })
    if (!txt(p.text, langs[0], langs[0]).trim()) add('warn', 'emptyText', id)
    else if (langs.length > 1) {
      const miss = missingIn(p.text, langs)
      if (miss.length) add('info', 'missingTr', id, { lang: miss.map((l) => l.toUpperCase()).join(', ') })
    }
    if (langs.some((l) => tr(p.text, l).length > LIMITS.text)) add('warn', 'longText', id, { n: LIMITS.text })
    if (story.start && story.parts[story.start] && !seen.has(id)) add('warn', 'unreachable', id)

    const exits = exitsOf(p)
    if (p.type === 'story' && !exits.length) add('error', 'deadEnd', id)
    for (const e of exits) {
      const label = e.kind === 'choice' ? txt(e.label, langs[0], langs[0]) : ''
      if (!e.to) add('error', e.kind === 'choice' ? 'choiceNoTarget' : `${e.kind}NoTarget`, id, { label })
      else if (!story.parts[e.to]) add('error', 'missingTarget', id, { label })
      if (e.kind === 'choice' && !label.trim()) add('warn', 'emptyLabel', id)
      else if (e.kind === 'choice' && langs.length > 1 && missingIn(e.label, langs).length) add('info', 'missingTrChoice', id, { label })
      for (const c of conds(e.cond)) if (c.var && !(c.var in story.vars)) add('warn', 'unknownVar', id, { v: c.var })
      for (const s of e.set ?? []) if (s.var && !(s.var in story.vars)) add('warn', 'unknownVar', id, { v: s.var })
    }
    if (p.type === 'quiz' && !langs.some((l) => tr(p.quiz.answer, l).trim())) add('error', 'noAnswer', id)
    if (p.type === 'dice') {
      const { sides, need } = p.dice
      if (!(sides >= 2) || !(need >= 1) || need > sides) add('error', 'badDice', id)
    }
    for (const s of p.set) if (s.var && !(s.var in story.vars)) add('warn', 'unknownVar', id, { v: s.var })
    for (const x of p.extra ?? []) for (const c of x.if) if (c.var && !(c.var in story.vars)) add('warn', 'unknownVar', id, { v: c.var })
  }
  return out
}
