// =====================================================================
// „Тефтерът“ → Game Book Studio (формат 2)
//
//   node scripts/import-tefter.mjs <път до клонирания repo tefter> [изход.json]
//
// Чете историята директно от src/story на книгата (същите модули, които играе тя)
// и я превръща в книга-игра за Studio: глави → номерирани части → избори.
//
// Как се превежда:
//   пасаж с текст и избори     → част „Разказ“ (изборите пазят условията и промените си)
//   пасаж със задача            → „Задача“ + „Вярно!“ (обяснение, награда, изборите) + „Подсказка“ (опитай пак)
//   избор със зар               → част „Зар“ (+ част с резултата, ако зарът променя нещо)
//   край на глава              → „Краят на месеца“ (приблизителният резултат на книжарницата) → следващата глава
//   глава 4 → 5                 → три пътя според избрания път (търговец / инвеститор / предприемач)
//   краища                      → части „Край“ (добър / обикновен / лош)
//   уроци от тефтера            → абзац с урока в края на текста
//   пари, знания                → видими променливи; доверие, магазин, флагове, нетна стойност → скрити („_“)
//
// Какво НЕ се пренася 1:1 (по-сложно е от Studio): случайните числа (взети са с едно семе,
// ниво „нормално“), месечната симулация на магазина и събитията, бонусите към зара,
// инструментите (калкулатори, графики) и автоматичното покриване на недостиг с дълг.
// =====================================================================
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import { normalizeStory, renumber, validate, CHAPTER_COLORS, uid } from '../src/builder/format.js'
import { autoLayout } from '../src/builder/layout.js'

const repo = path.resolve(process.argv[2] ?? '../tefter')
const out = path.resolve(process.argv[3] ?? 'src/builder/imports/tefter.json')
const imp = (rel) => import(pathToFileURL(path.join(repo, rel)).href)

const story = await imp('src/story/index.js')
const engine = await imp('src/story/engine.js')
const { LESSONS } = await imp('src/story/lessons.js')
const { CHAPTERS, STARTING_STATE } = story

const notes = [] // какво е опростено – за отчета накрая
const note = (s) => notes.includes(s) || notes.push(s)

// ---------- текст ----------
const LANGS = ['bg', 'en']
const NUM = { bg: new Intl.NumberFormat('bg-BG', { maximumFractionDigits: 2 }), en: new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }) }
const call = (v, vars, state) => (typeof v === 'function' ? v(vars ?? {}, state) : v)

/** L-поле или „verse“ → { bg, en } с попълнени {числа} */
function lt(item, vars = {}, state = baseState) {
  item = call(item, vars, state)
  if (item == null) return { bg: '', en: '' }
  if (typeof item === 'string') item = { bg: item, en: item }
  const outL = {}
  for (const l of LANGS) {
    const fmt = (v) => (typeof v === 'number' ? NUM[l].format(v) : v && typeof v === 'object' ? v[l] ?? '' : String(v))
    let s = engine.fill(item[l] ?? item.bg ?? '', vars, fmt)
    if (item.kind === 'verse') s = s.split('\n').map((line) => (line.trim() ? `*${line.trim()}*` : '')).join('\n')
    outL[l] = s
  }
  return outL
}
const join = (...items) => Object.fromEntries(LANGS.map((l) => [l, items.map((x) => x?.[l] ?? '').filter((s) => s.trim()).join('\n\n')]))
const LL = (bg, en) => ({ bg, en })

// ---------- променливи ----------
const V = {
  cash: 'каса',
  savings: 'спестявания',
  invested: 'депозит',
  stocks: 'акции',
  crypto: 'крипто',
  paper: 'тренировъчна',
  debt: 'дълг',
  knowledge: 'знания'
}
const NET = '_нетно'
const flagVar = (f) => `_${f}`
const trustVar = (who) => `_доверие_${who}`
const shopVar = (k) => `_магазин_${k}`
const ASSETS = ['cash', 'savings', 'invested', 'stocks', 'crypto']

const baseState = { ...structuredClone(STARTING_STATE), seed: 1, difficulty: 'normal', flags: {}, visited: [], ledger: [], tasks: {}, vars: {} }
const vars = {
  ...Object.fromEntries(Object.entries(V).map(([k, name]) => [name, k === 'knowledge' ? 0 : STARTING_STATE[k] ?? 0])),
  [NET]: engine.netWorth(STARTING_STATE)
}
for (const who of engine.PEOPLE) vars[trustVar(who)] = STARTING_STATE.trust?.[who] ?? 0
for (const [k, v] of Object.entries(STARTING_STATE.shop)) vars[shopVar(k)] = v
const useFlag = (f) => {
  vars[flagVar(f)] ??= false
  return flagVar(f)
}

/** условие от книгата → [{ var, op, value }] (всички трябва да са верни) */
function condsFrom(c, negate = false) {
  if (!c) return []
  const outC = []
  const push = (v, op, value) => outC.push({ var: v, op, value: String(value) })
  for (const f of [].concat(c.flag ?? [])) push(useFlag(f), negate ? '!=' : '==', true)
  for (const f of [].concat(c.notFlag ?? [])) push(useFlag(f), negate ? '==' : '!=', true)
  if (negate && outC.length > 1) note('„ifNot“ с няколко флага е опростено до всички отрицания')
  if (c.minNetWorth != null) push(NET, '>=', c.minNetWorth)
  if (c.maxNetWorth != null) push(NET, '<', c.maxNetWorth)
  if (c.minKnowledge != null) push(V.knowledge, '>=', c.minKnowledge)
  for (const [w, n] of Object.entries(c.minTrust ?? {})) push(trustVar(w), '>=', n)
  for (const [w, n] of Object.entries(c.maxTrust ?? {})) push(trustVar(w), '<', n)
  for (const [k, n] of Object.entries(c.minShop ?? {})) push(shopVar(k), '>=', n)
  for (const [k, n] of Object.entries(c.maxShop ?? {})) push(shopVar(k), '<', n)
  if (c.debt === true) push(V.debt, '>', 0)
  if (c.debt === false) push(V.debt, '<=', 0)
  if (negate && outC.length && !c.flag && !c.notFlag) note('„ifNot“ с числово условие е пропуснато')
  return negate && !c.flag && !c.notFlag ? [] : outC
}

/** промени от книгата → [{ var, op, value }] */
function setsFrom(eff, pv, state = baseState) {
  eff = call(eff, pv, state)
  if (!eff) return []
  const outS = []
  const add = (v, n) => {
    if (!n) return
    outS.push({ var: v, op: n < 0 ? '-' : '+', value: String(Math.round(Math.abs(n) * 100) / 100) })
  }
  for (const [k, name] of Object.entries(V)) {
    const n = call(eff[k], pv, state)
    if (typeof n === 'number' && n) {
      add(name, n)
      if (ASSETS.includes(k)) add(NET, n)
      if (k === 'debt') add(NET, -n)
    }
  }
  for (const [w, n] of Object.entries(eff.trust ?? {})) add(trustVar(w), n)
  for (const [k, n] of Object.entries(eff.shop ?? {})) add(shopVar(k), n)
  for (const [f, v] of Object.entries(eff.flags ?? {})) outS.push({ var: useFlag(f), op: '=', value: String(Boolean(v)) })
  for (const k of Object.keys(eff)) if (!['ledger', 'trust', 'shop', 'flags', ...Object.keys(V)].includes(k)) note(`непозната промяна „${k}“ е пропусната`)
  return outS
}

// ---------- стойностите на {променливите} във всеки пасаж (едно семе, ниво „нормално“) ----------
const pvState = structuredClone(baseState)
const PV = {}
for (const ch of CHAPTERS) {
  for (const [id, p] of Object.entries(ch.passages ?? {})) {
    if (!p.vars) continue
    try {
      PV[id] = engine.passageVars(pvState, { ...p, id })
    } catch {
      PV[id] = {}
      note(`пасаж ${id}: променливите не можаха да се изчислят`)
    }
    pvState.vars[id] = PV[id]
  }
}
const stateFor = () => pvState

// ---------- книгата ----------
const s = {
  format: 2,
  langs: ['bg', 'en'],
  title: LL('Тефтерът', 'The Ledger'),
  subtitle: LL('Книга-игра за пари', 'A gamebook about money'),
  description: LL(
    'Шестнайсетгодишната Нела наследява книжарницата на дядо си и стария му тефтер. Има шест месеца да докаже, че книжарницата може да живее сама. Изборите движат пари, задачите са сметки от историята, а зарът решава онова, което не зависи само от теб.',
    'Sixteen-year-old Nella inherits her grandfather’s bookshop and his old ledger. She has six months to prove the shop can stand on its own. Choices move money, the puzzles are sums from the story, and the die decides what isn’t up to you alone.'
  ),
  cover: { art: 'ledger', accent: '#2f7d5b' },
  start: CHAPTERS[0].start,
  vars,
  chapters: [],
  parts: {},
  prompts: [],
  source: { repo: 'https://github.com/AtanasRaykovPapucharov/tefter', imported: new Date().toISOString().slice(0, 10) }
}

const ENDING_TITLE = {
  owner: LL('Собственичка', 'The owner'),
  cafe: LL('Книги и кафе', 'Books and coffee'),
  thrive: LL('Година втора', 'Year two'),
  survive: LL('Още една година', 'One more year'),
  sold: LL('Продадено', 'Sold'),
  close: LL('Затворено', 'Closed')
}
const ENDING_KIND = { owner: 'good', cafe: 'good', thrive: 'good', survive: 'neutral', sold: 'bad', close: 'bad' }
const CONTINUE = LL('Продължи', 'Continue')
const part = (id, ch, fields) => (s.parts[id] = { chapter: ch.id, type: 'story', title: {}, text: {}, choices: [], set: [], extra: [], pos: { x: 0, y: 0 }, ...fields })
const choice = (label, to, extra = {}) => ({ id: uid('o'), label, to, if: [], set: [], ...extra })

// приблизителният месечен резултат на книжарницата (без събитията)
const month = engine.monthReport({ ...baseState, shop: { ...STARTING_STATE.shop } })
note(`месечната симулация е заменена с фиксиран резултат ${month.profit} € след всяка глава`)

let colorI = 0
for (const ch of CHAPTERS) {
  if (!story.isPlayable(ch)) continue
  s.chapters.push({ id: ch.id, title: lt(ch.title), color: CHAPTER_COLORS[colorI++ % CHAPTER_COLORS.length] })

  for (const [pid, p] of Object.entries(ch.passages)) {
    const pv = PV[pid] ?? {}
    const st = stateFor()
    const text = join(...(p.text ?? []).map((t) => lt(t, pv, st)))
    const lesson = p.lesson && LESSONS[p.lesson]
    const lessonText = lesson ? join(lt(LL(`**📒 ${lesson.title.bg}.** ${lesson.body.bg}`, `**📒 ${lesson.title.en}.** ${lesson.body.en}`)), lesson.formula ? lt({ ...lesson.formula, kind: 'verse' }) : null) : null
    const extra = (p.extra ?? []).map((x) => ({ id: uid('x'), if: condsFrom(x.if), text: lt(x.text, pv, st) }))
    const onEnter = p.onEnter ? setsFrom(p.onEnter, pv, st) : []
    if (p.tools?.length) note('инструментите (калкулатори, графики) остават само в оригиналната книга')

    // изборите (зарът става отделна част)
    const choices = (p.choices ?? []).map((c, i) => {
      let to = c.to
      if (c.roll) {
        const did = `${pid}~r${i}`
        const outcome = (o, kind) => {
          if (!o) return ''
          const set = setsFrom(o.effects, pv, st)
          if (!set.length) return o.to
          const oid = `${did}~${kind}`
          const ledger = o.effects?.ledger ? lt(o.effects.ledger) : null
          part(oid, ch, {
            title: kind === 'win' ? LL('Успех!', 'Success!') : LL('Неуспех', 'Failure'),
            text: ledger ?? (kind === 'win' ? LL('Зарът е на твоя страна.', 'The die is on your side.') : LL('Този път зарът не е с теб.', 'This time the die is against you.')),
            set,
            choices: [choice(CONTINUE, o.to)]
          })
          return oid
        }
        part(did, ch, {
          type: 'dice',
          title: lt(c.roll.label),
          text: join(lt(c.roll.label), c.roll.bonus ? LL('*(В оригинала знанията и доверието дават бонус към зара.)*', '*(In the original, knowledge and trust add a bonus to the roll.)*') : null),
          dice: { sides: 6, need: c.roll.need, win: '', lose: '' }
        })
        s.parts[did].dice.win = outcome(c.roll.success, 'win')
        s.parts[did].dice.lose = outcome(c.roll.fail, 'lose')
        if (c.roll.bonus) note('бонусите към зара (знания, доверие) не се пренасят')
        to = did
      }
      const cond = [...condsFrom(c.if), ...(c.ifNot ? condsFrom(c.ifNot, true) : [])]
      if (c.minCash != null) cond.push({ var: V.cash, op: '>=', value: String(c.minCash) })
      return choice(lt(c.text, pv, st), to, { if: cond, set: setsFrom(c.effects, pv, st) })
    })

    // край на главата / на книгата
    if (p.end) {
      if (p.end.ending) {
        part(pid, ch, { type: 'ending', text: text, ending: { kind: ENDING_KIND[p.end.ending] ?? 'neutral' }, extra, set: onEnter, title: ENDING_TITLE[p.end.ending] ?? LL('Край', 'The end') })
        continue
      }
      const nextIds = p.end.routes ? [...Object.values(p.end.routes), p.end.next] : [p.end.next]
      const nextCh = (id) => CHAPTERS.find((c) => c.id === id)
      const routeChoices = p.end.routes
        ? [
            ...Object.entries(p.end.routes).map(([flag, id]) =>
              choice(LL(`Към глава ${nextCh(id).number}: „${nextCh(id).title.bg}“`, `On to chapter ${nextCh(id).number}: “${nextCh(id).title.en}”`), nextCh(id).start, { if: [{ var: useFlag(flag), op: '==', value: 'true' }] })
            ),
            choice(LL(`Към глава ${nextCh(p.end.next).number}: „${nextCh(p.end.next).title.bg}“`, `On to chapter ${nextCh(p.end.next).number}: “${nextCh(p.end.next).title.en}”`), nextCh(p.end.next).start, {
              if: Object.keys(p.end.routes).map((flag) => ({ var: useFlag(flag), op: '!=', value: 'true' }))
            })
          ]
        : [choice(LL(`Към глава ${nextCh(p.end.next).number}: „${nextCh(p.end.next).title.bg}“`, `On to chapter ${nextCh(p.end.next).number}: “${nextCh(p.end.next).title.en}”`), nextCh(p.end.next).start)]
      void nextIds
      // пролог → глава 1: без месец; иначе – „Краят на месеца“
      if (ch.number === 0) {
        part(pid, ch, { text: join(text, lessonText), extra, set: onEnter, choices: routeChoices })
      } else {
        const mid = `${ch.id}~month`
        part(pid, ch, { text: join(text, lessonText), extra, set: onEnter, choices: [choice(LL('Затвори месеца в тефтера', 'Close the month in the ledger'), mid)] })
        part(mid, ch, {
          title: LL('Краят на месеца', 'End of the month'),
          text: LL(
            `Нела затваря месеца в тефтера: продажби около ${NUM.bg.format(month.revenue)} €, стока ${NUM.bg.format(month.cogs)} €, наем и сметки ${NUM.bg.format(month.fixed)} €. Остават около **${NUM.bg.format(month.profit)} €**.`,
            `Nella closes the month in the ledger: sales of about ${NUM.en.format(month.revenue)} €, stock ${NUM.en.format(month.cogs)} €, rent and bills ${NUM.en.format(month.fixed)} €. About **${NUM.en.format(month.profit)} €** is left.`
          ),
          set: [
            { var: V.cash, op: '+', value: String(month.profit) },
            { var: NET, op: '+', value: String(month.profit) }
          ],
          choices: routeChoices
        })
      }
      continue
    }

    // задача → „Задача“ + „Вярно!“ + „Подсказка“
    if (p.task) {
      const t = p.task
      const ans = engine.taskAnswer(t, pv, st)
      const variants = new Set()
      const addNum = (n) => {
        variants.add(String(n))
        if (String(n).includes('.')) variants.add(String(n).replace('.', ','))
      }
      if (typeof ans === 'number') {
        addNum(Math.round(ans * 100) / 100)
        if (t.tolerance) for (const d of [0, 1, 2]) if (Math.abs(Math.round(ans * 10 ** d) / 10 ** d - ans) <= t.tolerance) addNum(Math.round(ans * 10 ** d) / 10 ** d)
      } else variants.add(String(ans))
      const answer = [...variants].join('; ')
      const okId = `${pid}~ok`
      const hintId = `${pid}~hint`
      const unit = t.unit ? ` (${t.unit})` : ''
      part(pid, ch, {
        type: 'quiz',
        text: join(text, lt(LL(`**${t.prompt.bg}**${unit}`, `**${t.prompt.en}**${unit}`), pv, st)),
        extra,
        set: onEnter,
        quiz: { answer: { bg: answer, en: answer }, right: okId, wrong: hintId }
      })
      part(okId, ch, {
        title: LL('Вярно!', 'Correct!'),
        text: join(t.explain ? lt(t.explain, pv, st) : LL('Точно така.', 'Exactly.'), lessonText),
        set: setsFrom(t.reward, pv, st),
        choices: choices.length ? choices : [choice(CONTINUE, '')]
      })
      part(hintId, ch, {
        title: LL('Подсказка', 'Hint'),
        text: join(LL('Не съвсем.', 'Not quite.'), t.hint ? lt(t.hint, pv, st) : null),
        choices: [choice(LL('Опитай пак', 'Try again'), pid), choice(LL('Покажи решението', 'Show the solution'), okId)]
      })
      continue
    }

    part(pid, ch, { text: join(text, lessonText), extra, set: onEnter, choices })
  }
}

// ---------- проверка, подреждане, номера ----------
const ns = normalizeStory(s)
for (const [id, p] of Object.entries(ns.parts)) for (const c of p.choices) if (!ns.parts[c.to]) note(`част ${id}: избор към липсваща част ${c.to}`)
autoLayout(ns)
renumber(ns)
const problems = validate(ns)
const counts = {}
for (const p of problems) counts[`${p.level}:${p.code}`] = (counts[`${p.level}:${p.code}`] ?? 0) + 1

fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(ns))
const size = fs.statSync(out).size
console.log(`✓ ${out}`)
console.log(`  глави: ${ns.chapters.length}, части: ${Object.keys(ns.parts).length}, променливи: ${Object.keys(ns.vars).length}, размер: ${Math.round(size / 1024)} KB`)
console.log('  проверка:', counts)
console.log('  опростено:\n   - ' + notes.join('\n   - '))
