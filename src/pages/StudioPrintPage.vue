<!--
  Game Book Studio – „Печат / PDF“: книгата-игра като класическа хартиена книга.
  Номерирани части, „иди на №…“, правила, лист за героя и отговорите в края.
  В прозореца за печат се избира „Запази като PDF“.
-->
<template>
  <q-page class="pp" :class="[`pp--${size}`, `pp--font-${font}`, { 'pp--breaks': breaks }]">
    <div v-if="loadError" class="page-container q-py-xl"><div class="adm-empty">{{ loadError }}</div></div>
    <div v-else-if="!story" class="flex flex-center q-pa-xl"><q-spinner-dots size="40px" color="warning" /></div>

    <template v-else>
      <!-- лента (не се печата) -->
      <div class="pp__bar no-print">
        <q-btn flat round dense icon="sym_r_arrow_back" :to="`/studio/${id}`" :aria-label="$t('builder.print.back')">
          <q-tooltip>{{ $t('builder.print.back') }}</q-tooltip>
        </q-btn>
        <div class="pp__bartitle">
          <b>{{ $t('builder.print.title') }}</b>
          <span class="text-caption text-muted">{{ $t('builder.print.hint') }}</span>
        </div>
        <q-space />
        <q-btn-toggle v-if="story.langs.length > 1" v-model="lang" no-caps unelevated rounded dense toggle-color="warning" toggle-text-color="dark" class="pp__toggle" :options="story.langs.map((l) => ({ value: l, label: l.toUpperCase() }))" />
        <q-btn-toggle v-model="size" no-caps unelevated rounded dense toggle-color="warning" toggle-text-color="dark" class="pp__toggle" :options="[{ value: 'a4', label: 'A4' }, { value: 'a5', label: 'A5' }]" />
        <q-btn-toggle v-model="font" no-caps unelevated rounded dense toggle-color="warning" toggle-text-color="dark" class="pp__toggle" :options="[{ value: 's', label: 'A' }, { value: 'm', label: 'A+' }, { value: 'l', label: 'A++' }]">
        </q-btn-toggle>
        <q-checkbox v-model="shuffle" dense :label="$t('builder.print.shuffle')">
          <q-tooltip max-width="260px">{{ $t('builder.print.shuffleHint') }}</q-tooltip>
        </q-checkbox>
        <q-btn v-if="shuffle" flat round dense icon="sym_r_casino" :aria-label="$t('builder.print.reshuffle')" @click="seed++">
          <q-tooltip>{{ $t('builder.print.reshuffle') }}</q-tooltip>
        </q-btn>
        <q-checkbox v-model="breaks" dense :label="$t('builder.print.breaks')" />
        <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_print" :label="$t('builder.print.print')" @click="print" />
      </div>

      <!-- книгата -->
      <article class="pp__doc" :lang="lang">
        <!-- корица -->
        <section class="pp__title-page">
          <div class="pp__cover"><BookCover :book="coverBook" /></div>
          <h1>{{ L(story.title) }}</h1>
          <div v-if="L(story.subtitle)" class="pp__sub">{{ L(story.subtitle) }}</div>
          <div v-if="author" class="pp__author">{{ author }}</div>
          <p v-if="L(story.description)" class="pp__desc">{{ L(story.description) }}</p>
          <div class="pp__brand">{{ P.kicker }} · Game Book Studio</div>
        </section>

        <!-- как се играе -->
        <section class="pp__rules">
          <h2>{{ P.howTitle }}</h2>
          <ol>
            <li v-html="md(fill(P.how1, { n: numOf(story.start) }))" />
            <li>{{ P.how2 }}</li>
            <li v-if="has.dice">{{ P.howDice }}</li>
            <li v-if="has.quiz">{{ P.howQuiz }}</li>
            <li v-if="sheetVars.length">{{ P.howVars }}</li>
            <li>{{ P.howEnd }}</li>
          </ol>

          <template v-if="sheetVars.length">
            <h3>{{ P.sheet }}</h3>
            <table class="pp__sheet">
              <thead>
                <tr><th>{{ P.sheetName }}</th><th>{{ P.sheetStart }}</th><th>{{ P.sheetNow }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="v in sheetVars" :key="v.key">
                  <td>{{ v.label }}</td>
                  <td>{{ v.start }}</td>
                  <td class="pp__blank" />
                </tr>
              </tbody>
            </table>
          </template>
          <template v-if="flags.length">
            <h3>{{ P.marks }}</h3>
            <div class="pp__flags">
              <span v-for="f in flags" :key="f" class="pp__flag"><i class="pp__box" />{{ f }}</span>
            </div>
          </template>
        </section>

        <!-- частите -->
        <section class="pp__parts">
          <div v-for="item in ordered" :key="item.id" class="pp__part">
            <div class="pp__num">{{ item.n }}</div>
            <div class="pp__chapter">{{ chapterName(story, item.p.chapter, lang, t) }}</div>
            <h3 v-if="L(item.p.title)" class="pp__ptitle">{{ L(item.p.title) }}</h3>
            <div class="pp__text" v-html="md(L(item.p.text))" />

            <div v-for="x in item.p.extra ?? []" :key="x.id" class="pp__extra">
              <b>{{ condText(x.if) }}:</b>
              <span v-html="md(L(x.text), true)" />
            </div>

            <div v-if="item.p.set?.length" class="pp__note">✎ {{ P.write }} {{ setText(item.p.set) }}</div>

            <!-- разказ -->
            <ul v-if="item.p.type === 'story'" class="pp__choices">
              <li v-for="c in item.p.choices" :key="c.id">
                <span>
                  <b>{{ L(c.label) || P.next }}</b>
                  <em v-if="c.if?.length"> ({{ condText(c.if) }})</em>
                  <em v-if="c.set?.length"> – {{ P.write }} {{ setText(c.set) }}</em>
                </span>
                <span class="pp__go">→ {{ P.goTo }} {{ numOf(c.to) }}</span>
              </li>
              <li v-if="!item.p.choices.length" class="pp__muted">{{ P.noWay }}</li>
            </ul>

            <!-- зар -->
            <div v-else-if="item.p.type === 'dice'" class="pp__box-rule">
              🎲 {{ fill(P.dice, { s: item.p.dice.sides, need: item.p.dice.need }) }}
              <div class="pp__go-row">
                <span>{{ diceRange(item.p.dice, true) }} → {{ P.goTo }} <b>{{ numOf(item.p.dice.win) }}</b></span>
                <span>{{ diceRange(item.p.dice, false) }} → {{ P.goTo }} <b>{{ numOf(item.p.dice.lose) }}</b></span>
              </div>
            </div>

            <!-- задача -->
            <div v-else-if="item.p.type === 'quiz'" class="pp__box-rule">
              ✎ {{ fill(P.quiz, { n: item.n }) }}
              <div class="pp__answer-line">{{ P.answer }}: ________________</div>
              <div class="pp__go-row">
                <span>{{ P.right }} → {{ P.goTo }} <b>{{ numOf(item.p.quiz.right) }}</b></span>
                <span>{{ P.wrong }} → {{ P.goTo }} <b>{{ numOf(item.p.quiz.wrong) }}</b></span>
              </div>
            </div>

            <!-- край -->
            <div v-else class="pp__end" :class="`pp__end--${item.p.ending?.kind ?? 'neutral'}`">
              {{ P.theEnd }} · {{ P.endKind[item.p.ending?.kind ?? 'neutral'] }}
            </div>
          </div>
        </section>

        <!-- отговори -->
        <section v-if="answers.length" class="pp__answers">
          <h2>{{ P.answers }}</h2>
          <p class="pp__muted">{{ P.answersLead }}</p>
          <div class="pp__answer-grid">
            <div v-for="a in answers" :key="a.n"><b>№{{ a.n }}</b> {{ a.text }}</div>
          </div>
        </section>
      </article>
    </template>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import BookCover from '@/components/BookCover.vue'
import { coverBook as makeCover } from '@/builder/cover.js'
import { chapterName, conds, mainLang, tr, txt } from '@/builder/format.js'
import { useStudioStore } from '@/stores/studio.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useAuthStore } from '@/stores/auth.js'
import { useErrorText } from '@/composables/useErrorText.js'

const { t } = useI18n()
const route = useRoute()
const studio = useStudioStore()
const prefs = usePrefsStore()
const auth = useAuthStore()
const errorText = useErrorText()

const id = computed(() => String(route.params.id))
const story = ref(null)
const loadError = ref('')
const lang = ref('bg')
const size = ref('a5')
const font = ref('m')
const shuffle = ref(true)
const breaks = ref(false)
const seed = ref(1)

// текстовете на книгата са на езика за печат (не на сайта)
const PRINT = {
  bg: {
    kicker: 'Книга-игра',
    howTitle: 'Как се играе',
    how1: 'Започни от част **{n}**. Не чети книгата подред!',
    how2: 'Накрая на всяка част избери какво да направиш и продължи на посочения номер.',
    howDice: 'Когато пише 🎲, хвърли зар и продължи според резултата.',
    howQuiz: 'Когато пише ✎, реши задачата, запиши отговора и го провери в „Отговори“ в края на книгата.',
    howVars: 'Пиши стойностите и отметките в листа на героя отдолу. Някои избори са само „ако…“.',
    howEnd: 'Книгата има няколко края. Опитай да ги откриеш всички.',
    sheet: 'Лист на героя',
    sheetName: 'Какво',
    sheetStart: 'Начало',
    sheetNow: 'Сега',
    marks: 'Отметки',
    write: 'Запиши:',
    next: 'Продължи',
    goTo: 'иди на',
    noWay: 'Оттук няма накъде.',
    dice: 'Хвърли зар ({s} стени). Нужно е поне {need}.',
    quiz: 'Реши задачата и запиши отговора. Провери го в „Отговори“ под №{n}.',
    answer: 'Отговор',
    right: 'Вярно',
    wrong: 'Грешно',
    theEnd: 'КРАЙ',
    endKind: { good: 'добър край', neutral: 'край', bad: 'лош край' },
    answers: 'Отговори',
    answersLead: 'Погледни само след като запишеш своя отговор.',
    if: 'ако',
    and: 'и',
    has: 'имаш отметка',
    hasNot: 'нямаш отметка',
    mark: 'отбележи',
    unmark: 'махни отметката',
    or: 'или'
  },
  en: {
    kicker: 'Gamebook',
    howTitle: 'How to play',
    how1: 'Start at part **{n}**. Don’t read the book in order!',
    how2: 'At the end of each part choose what to do and go on to the number given.',
    howDice: 'When you see 🎲, roll a die and go on according to the result.',
    howQuiz: 'When you see ✎, solve the puzzle, write down the answer and check it in “Answers” at the end of the book.',
    howVars: 'Keep the values and marks on the hero sheet below. Some choices are only “if…”.',
    howEnd: 'The book has several endings. Try to find them all.',
    sheet: 'Hero sheet',
    sheetName: 'What',
    sheetStart: 'Start',
    sheetNow: 'Now',
    marks: 'Marks',
    write: 'Write down:',
    next: 'Continue',
    goTo: 'go to',
    noWay: 'There is no way on from here.',
    dice: 'Roll a die ({s} sides). You need at least {need}.',
    quiz: 'Solve the puzzle and write down the answer. Check it in “Answers” under №{n}.',
    answer: 'Answer',
    right: 'Right',
    wrong: 'Wrong',
    theEnd: 'THE END',
    endKind: { good: 'a good ending', neutral: 'an ending', bad: 'a bad ending' },
    answers: 'Answers',
    answersLead: 'Look only after you have written down your own answer.',
    if: 'if',
    and: 'and',
    has: 'you have the mark',
    hasNot: 'you don’t have the mark',
    mark: 'mark',
    unmark: 'remove the mark',
    or: 'or'
  }
}
const P = computed(() => PRINT[lang.value] ?? PRINT.bg)
const fill = (s, p) => s.replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m))
const L = (f) => txt(f, lang.value, mainLang(story.value))

// безопасен текст: **удебелено**, *курсив*, празен ред = нов абзац
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const md = (s, inline = false) => {
  const html = String(s ?? '')
    .split(/\n\s*\n/)
    .map((p) => esc(p.trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>'))
    .filter(Boolean)
  return inline ? html.join('<br>') : html.map((p) => `<p>${p}</p>`).join('')
}

const author = computed(() => auth.displayName || '')
const coverBook = computed(() => makeCover({ id: id.value, cover: story.value.cover, title: L(story.value.title), subtitle: L(story.value.subtitle) }))

// ---------- номерата за печат (по желание – разбъркани, началото е №1) ----------
function rng(s) {
  let a = s >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let x = Math.imul(a ^ (a >>> 15), a | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}
const printNum = computed(() => {
  const s = story.value
  const ids = Object.keys(s.parts).sort((a, b) => s.parts[a].num - s.parts[b].num)
  if (!shuffle.value) return Object.fromEntries(ids.map((pid) => [pid, s.parts[pid].num]))
  const rest = ids.filter((x) => x !== s.start)
  const r = rng(seed.value * 7919 + ids.length)
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[rest[i], rest[j]] = [rest[j], rest[i]]
  }
  return Object.fromEntries([s.start, ...rest].filter((x) => s.parts[x]).map((pid, i) => [pid, i + 1]))
})
const numOf = (pid) => (pid && printNum.value[pid] ? `№${printNum.value[pid]}` : '—')
const ordered = computed(() =>
  Object.entries(printNum.value)
    .sort((a, b) => a[1] - b[1])
    .map(([pid, n]) => ({ id: pid, n, p: story.value.parts[pid] }))
)

const has = computed(() => {
  const ps = Object.values(story.value.parts)
  return { dice: ps.some((p) => p.type === 'dice'), quiz: ps.some((p) => p.type === 'quiz') }
})

// ---------- лист на героя ----------
const pretty = (v) => String(v).replace(/^_+/, '').replace(/_/g, ' ')
const flags = computed(() => Object.entries(story.value.vars).filter(([, v]) => typeof v === 'boolean').map(([k]) => pretty(k)))
const sheetVars = computed(() =>
  Object.entries(story.value.vars)
    .filter(([, v]) => typeof v !== 'boolean')
    .map(([k, v]) => ({ key: k, label: pretty(k), start: v }))
)

const OPS = { '>=': '≥', '<=': '≤', '==': '=', '!=': '≠', '>': '>', '<': '<' }
function condText(list) {
  const parts = conds(list).map((c) => {
    const name = `„${pretty(c.var)}“`
    if (c.value === 'true' || c.value === true) return c.op === '!=' ? `${P.value.hasNot} ${name}` : `${P.value.has} ${name}`
    if (c.value === 'false' || c.value === false) return c.op === '!=' ? `${P.value.has} ${name}` : `${P.value.hasNot} ${name}`
    return `${pretty(c.var)} ${OPS[c.op] ?? c.op} ${c.value}`
  })
  return parts.length ? `${P.value.if} ${parts.join(` ${P.value.and} `)}` : ''
}
function setText(list) {
  return (list ?? [])
    .map((s) => {
      if (s.op === '=' && (s.value === 'true' || s.value === true)) return `${P.value.mark} „${pretty(s.var)}“`
      if (s.op === '=' && (s.value === 'false' || s.value === false)) return `${P.value.unmark} „${pretty(s.var)}“`
      if (s.op === '=') return `${pretty(s.var)} = ${s.value}`
      return `${pretty(s.var)} ${s.op === '-' ? '−' : '+'}${s.value}`
    })
    .join(', ')
}
function diceRange(d, win) {
  const sides = Number(d.sides) || 6
  const need = Math.min(Math.max(Number(d.need) || 1, 1), sides + 1)
  if (win) return need >= sides ? `${sides}` : `${need}–${sides}`
  return need <= 2 ? '1' : `1–${need - 1}`
}

const answers = computed(() =>
  ordered.value
    .filter((x) => x.p.type === 'quiz')
    .map((x) => ({ n: x.n, text: (tr(x.p.quiz.answer, lang.value) || tr(x.p.quiz.answer, mainLang(story.value))).split(';')[0].trim() }))
)

function print() {
  window.print()
}

// размерът на страницата за печат
let styleEl = null
watch(size, (v) => {
  styleEl ??= document.head.appendChild(document.createElement('style'))
  styleEl.textContent = `@page { size: ${v === 'a5' ? 'A5' : 'A4'}; margin: ${v === 'a5' ? '14mm 12mm' : '18mm 16mm'}; }`
}, { immediate: true })

onMounted(async () => {
  try {
    const row = await studio.get(id.value)
    if (!row) {
      loadError.value = t('builder.notFound')
      return
    }
    story.value = row.data
    lang.value = story.value.langs.includes(prefs.locale) ? prefs.locale : mainLang(story.value)
  } catch (e) {
    loadError.value = errorText(e)
  }
})
</script>

<style lang="scss" scoped>
.pp {
  --pfont: 16px;
  padding: 0 16px 60px;

  &--font-s {
    --pfont: 14px;
  }

  &--font-l {
    --pfont: 18.5px;
  }

  &__bar {
    position: sticky;
    top: 72px;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    max-width: 1100px;
    margin: 8px auto 24px;
    padding: 10px 14px;
    border-radius: 18px;
    border: 1px solid var(--line);
    background: var(--surface-strong, var(--bg));
  }

  &__bartitle {
    display: flex;
    flex-direction: column;
    line-height: 1.2;
  }

  &__toggle {
    border: 1px solid var(--line);
  }

  // хартията
  &__doc {
    max-width: 680px;
    margin: 0 auto;
    padding: 48px 52px;
    border-radius: 6px;
    background: #fffdf8;
    color: #1d1a16;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: var(--pfont);
    line-height: 1.6;
    box-shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.6);
  }

  &--a4 &__doc {
    max-width: 820px;
  }

  h1,
  h2,
  h3 {
    font-family: inherit;
    color: #1d1a16;
    letter-spacing: 0;
  }

  &__title-page {
    text-align: center;
    min-height: 80vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    break-after: page;

    h1 {
      font-size: 2.6em;
      line-height: 1.1;
      margin: 24px 0 6px;
    }
  }

  &__cover {
    width: 46%;
    max-width: 230px;
  }

  &__sub {
    font-style: italic;
    font-size: 1.25em;
  }

  &__author {
    margin-top: 10px;
    font-size: 1.05em;
  }

  &__desc {
    max-width: 30em;
    margin: 18px auto 0;
    color: #4a443b;
  }

  &__brand {
    margin-top: 28px;
    font-size: 0.75em;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #8a8172;
  }

  &__rules {
    break-after: page;

    h2 {
      font-size: 1.6em;
      margin: 0 0 12px;
    }

    h3 {
      font-size: 1.15em;
      margin: 22px 0 8px;
    }

    ol {
      padding-left: 1.3em;
    }

    li + li {
      margin-top: 6px;
    }

    :deep(p) {
      display: inline;
      margin: 0;
    }
  }

  &__sheet {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9em;

    th,
    td {
      border: 1px solid #cfc6b4;
      padding: 4px 8px;
      text-align: left;
    }

    th {
      background: #f1ead9;
    }
  }

  &__blank {
    width: 45%;
  }

  &__flags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    font-size: 0.9em;
  }

  &__flag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  &__box {
    display: inline-block;
    width: 0.9em;
    height: 0.9em;
    border: 1.5px solid #6d6555;
    border-radius: 2px;
  }

  &__part {
    padding: 18px 0 16px;
    border-top: 1px solid #e3dccb;
    break-inside: avoid-page;
  }

  &--breaks &__part {
    break-after: page;
    border-top: none;
  }

  &__num {
    font-size: 2em;
    font-weight: 700;
    text-align: center;
    line-height: 1;
  }

  &__chapter {
    text-align: center;
    font-size: 0.72em;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #8a8172;
    margin: 4px 0 8px;
  }

  &__ptitle {
    font-size: 1.15em;
    text-align: center;
    margin: 0 0 8px;
  }

  &__text :deep(p) {
    margin: 0 0 0.7em;
    text-align: justify;
    hyphens: auto;
  }

  &__extra {
    margin: 6px 0 10px;
    padding: 6px 10px;
    border-left: 3px solid #cfc6b4;
    font-size: 0.95em;
    color: #3d382f;
  }

  &__note {
    font-size: 0.9em;
    font-style: italic;
    margin: 6px 0;
  }

  &__choices {
    list-style: none;
    margin: 10px 0 0;
    padding: 0;

    li {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 4px 0;
      border-bottom: 1px dotted #cfc6b4;
    }

    em {
      font-size: 0.88em;
      color: #5c554a;
    }
  }

  &__go {
    white-space: nowrap;
    font-weight: 700;
  }

  &__box-rule {
    margin-top: 10px;
    padding: 10px 12px;
    border: 1.5px solid #cfc6b4;
    border-radius: 8px;
  }

  &__go-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 6px 16px;
    margin-top: 6px;
  }

  &__answer-line {
    margin: 8px 0 2px;
  }

  &__end {
    margin-top: 12px;
    text-align: center;
    font-weight: 700;
    letter-spacing: 0.12em;
    padding: 8px;
    border-top: 2px solid currentColor;
    border-bottom: 2px solid currentColor;

    &--good {
      color: #1f7a57;
    }

    &--bad {
      color: #a0324c;
    }
  }

  &__muted {
    color: #8a8172;
  }

  &__answers {
    break-before: page;
    padding-top: 10px;

    h2 {
      font-size: 1.6em;
      margin: 0 0 6px;
    }
  }

  &__answer-grid {
    columns: 3 140px;
    column-gap: 18px;

    div {
      break-inside: avoid;
      padding: 2px 0;
    }
  }
}
</style>

<style lang="scss">
// печатът: само книгата, без сайта около нея
@media print {
  body,
  .q-layout,
  .q-page-container,
  .q-page {
    background: #fff !important;
  }

  .q-header,
  .q-footer,
  .no-print,
  .tabbar,
  .dev-notice,
  .aurora,
  .q-notifications {
    display: none !important;
  }

  .q-page-container {
    padding: 0 !important;
  }

  .pp {
    padding: 0 !important;
  }

  .pp__doc {
    background: #fff !important;
    max-width: none !important;
    padding: 0 !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }

  * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
</style>
