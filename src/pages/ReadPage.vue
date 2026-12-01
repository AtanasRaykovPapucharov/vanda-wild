<!--
  Game Book Studio – плейърът: играе книга-игра, създадена в редактора.
  /read/<id>            – публикуваното копие за всички влезли (прогресът – в профила и в браузъра)
  ?draft=1              – черновата (само за автора)
  /read/<id>?from=<id>  – проба от дадена част (от редактора), без да пипа прогреса
  ?lang=bg|en           – на кой език (ако книгата е на два езика – превключва се и тук)
-->
<template>
  <q-page class="reader page-container" :class="{ 'reader--bg': bgImage }">
    <!-- фон на книгата (по избор на автора): снимка + затъмняване + размазване -->
    <div v-if="bgImage" class="reader__bg" aria-hidden="true">
      <div class="reader__bgimg" :style="{ backgroundImage: `url(&quot;${bgImage}&quot;)`, filter: story.background.blur ? `blur(${story.background.blur}px)` : null }" />
      <div class="reader__bgshade" :style="{ opacity: (story.background.dim ?? 35) / 100 }" />
    </div>
    <div v-if="loadError" class="adm-empty q-my-xl">{{ loadError }}</div>
    <div v-else-if="!story" class="flex flex-center q-pa-xl"><q-spinner-dots size="40px" color="warning" /></div>

    <!-- корица -->
    <section v-else-if="!state" class="intro rise">
      <div class="intro__cover"><BookCover :book="coverBook" /></div>
      <div class="intro__text">
        <div class="section-kicker">{{ $t('builder.reader.kicker') }}</div>
        <h1 class="intro__title">{{ L(story.title) || $t('builder.noTitle') }}</h1>
        <div v-if="L(story.subtitle)" class="intro__subtitle font-accent">{{ L(story.subtitle) }}</div>
        <div v-if="meta?.author" class="intro__author">{{ $t('builder.reader.by', { name: meta.author }) }}</div>
        <div v-if="meta?.draft" class="intro__draft"><q-icon name="sym_r_edit_note" size="18px" />{{ $t('builder.reader.draftNote') }}</div>
        <p v-if="L(story.description)" class="text-muted intro__desc">{{ L(story.description) }}</p>
        <div class="intro__meta text-muted">
          <span><q-icon name="sym_r_bookmarks" />{{ story.chapters.length }} {{ $t('builder.sum.chapters', { n: story.chapters.length }, story.chapters.length) }}</span>
          <span><q-icon name="sym_r_tag" />{{ partCount }} {{ $t('builder.sum.parts', { n: partCount }, partCount) }}</span>
          <span><q-icon name="sym_r_flag" />{{ $t('builder.reader.endingsFound', { n: foundEndings.length, total: endingCount }) }}</span>
        </div>
        <div v-if="story.langs.length > 1" class="intro__lang">
          <span class="text-muted">{{ $t('builder.reader.language') }}</span>
          <q-btn-toggle v-model="lang" no-caps unelevated rounded dense toggle-color="warning" toggle-text-color="dark" :options="langOptions" class="reader__lang" />
        </div>
        <div class="intro__actions">
          <q-btn v-if="saved" unelevated rounded no-caps size="lg" class="btn-gold" icon="sym_r_play_arrow" :label="$t('builder.reader.continue')" @click="resume" />
          <q-btn unelevated rounded no-caps size="lg" :class="saved ? 'btn-ghost' : 'btn-gold'" icon="sym_r_restart_alt" :label="$t('builder.reader.begin')" @click="begin()" />
        </div>
        <div class="q-mt-md row q-gutter-x-sm">
          <q-btn v-if="meta?.is_owner" flat rounded no-caps dense icon="sym_r_edit" :label="$t('builder.reader.edit')" :to="`/studio/${id}`" />
          <q-btn v-if="!meta?.draft" flat rounded no-caps dense icon="sym_r_ios_share" :label="$t('builder.reader.share')" @click="shareLink" />
        </div>
      </div>
    </section>

    <!-- част -->
    <section v-else :key="state.part + ':' + state.history.length" class="page glass rise" :style="{ '--t': typeColor }">
      <div v-if="preview" class="page__preview">
        <q-icon name="sym_r_science" />{{ $t('builder.reader.previewNote') }}
        <q-btn flat dense no-caps size="sm" :label="$t('builder.reader.edit')" :to="`/studio/${id}`" />
      </div>
      <div class="page__kicker">
        <i class="page__dot" :style="{ background: chapterColor }" />
        <span>{{ chapterName(story, part.chapter, lang, t) }}</span>
        <span class="page__num">№{{ part.num }}</span>
        <q-space />
        <q-btn-toggle v-if="story.langs.length > 1" v-model="lang" no-caps unelevated rounded dense toggle-color="warning" toggle-text-color="dark" :options="langOptions" class="reader__lang" />
      </div>
      <h2 v-if="L(part.title)" class="page__title">{{ L(part.title) }}</h2>

      <div class="page__text">
        <p v-for="(para, i) in paragraphs" :key="i" v-html="para" />
      </div>

      <!-- избори -->
      <div v-if="part.type === 'story'" class="page__choices">
        <q-btn
          v-for="c in choices"
          :key="c.id"
          unelevated
          rounded
          no-caps
          align="left"
          class="choice-btn"
          icon-right="sym_r_arrow_forward"
          :label="L(c.label) || $t('builder.reader.next')"
          @click="go(choose(story, state, c.id))"
        />
        <div v-if="!choices.length" class="text-muted">{{ $t('builder.reader.noWay') }}</div>
      </div>

      <!-- зар -->
      <div v-else-if="part.type === 'dice'" class="page__dice">
        <div class="die" :class="{ 'die--rolling': rolling, 'die--ok': diceResult?.ok, 'die--bad': diceResult && !diceResult.ok }">{{ dieFace }}</div>
        <div class="text-muted">{{ $t('builder.reader.diceNeed', { need: part.dice.need, sides: part.dice.sides }) }}</div>
        <q-btn v-if="!diceResult" unelevated rounded no-caps size="lg" class="btn-gold" icon="sym_r_casino" :label="$t('builder.reader.roll')" :loading="rolling" @click="roll" />
        <template v-else>
          <div class="page__verdict" :class="diceResult.ok ? 'is-ok' : 'is-bad'">{{ diceResult.ok ? $t('builder.reader.diceOk') : $t('builder.reader.diceBad') }}</div>
          <q-btn unelevated rounded no-caps class="btn-gold" icon-right="sym_r_arrow_forward" :label="$t('builder.reader.next')" @click="follow(diceResult.to)" />
        </template>
      </div>

      <!-- задача -->
      <div v-else-if="part.type === 'quiz'" class="page__quiz">
        <template v-if="!quizResult">
          <q-input v-model="answer" outlined autofocus :label="$t('builder.reader.yourAnswer')" @keyup.enter="check" />
          <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_check" :label="$t('builder.reader.check')" :disable="!answer.trim()" @click="check" />
        </template>
        <template v-else>
          <div class="page__verdict" :class="quizResult.ok ? 'is-ok' : 'is-bad'">
            <q-icon :name="quizResult.ok ? 'sym_r_check_circle' : 'sym_r_cancel'" />
            {{ quizResult.ok ? $t('builder.reader.right') : $t('builder.reader.wrong') }}
          </div>
          <q-btn unelevated rounded no-caps class="btn-gold" icon-right="sym_r_arrow_forward" :label="$t('builder.reader.next')" @click="follow(quizResult.to)" />
        </template>
      </div>

      <!-- край -->
      <div v-else class="page__end">
        <div class="end-badge" :style="{ '--e': ENDING_META[state.ended || 'neutral'].color }">
          <q-icon :name="ENDING_META[state.ended || 'neutral'].icon" size="28px" />
          {{ $t(`builder.reader.end.${state.ended || 'neutral'}`) }}
        </div>
        <div class="text-muted">{{ $t('builder.reader.endingsFound', { n: foundEndings.length, total: endingCount }) }}</div>
        <div class="row q-gutter-sm justify-center">
          <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_restart_alt" :label="$t('builder.reader.again')" @click="begin()" />
          <q-btn flat rounded no-caps icon="sym_r_auto_stories" :label="$t('builder.reader.toCover')" @click="toCover" />
        </div>
      </div>

      <div class="page__foot">
        <q-btn v-if="state.history.length && !state.ended" flat dense rounded no-caps size="sm" icon="sym_r_undo" :label="$t('builder.reader.back')" @click="go(back(story, state))" />
        <q-space />
        <span v-if="visibleVars.length" class="page__vars">
          <span v-for="[k, v] in visibleVars" :key="k"><b>{{ k }}</b> {{ v === true ? '✓' : v === false ? '✗' : v }}</span>
        </span>
      </div>
    </section>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { copyToClipboard, useQuasar } from 'quasar'
import BookCover from '@/components/BookCover.vue'
import { coverBook as makeCover } from '@/builder/cover.js'
import { useStudioStore } from '@/stores/studio.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { back, checkAnswer, choose, enter, rollDice, shownVars, start, visibleChoices, visibleExtras } from '@/builder/engine.js'
import { chapterName, mainLang, txt } from '@/builder/format.js'
import { ENDING_META, TYPE_META } from '@/builder/meta.js'

const { t } = useI18n()
const $q = useQuasar()
const route = useRoute()
const studio = useStudioStore()
const prefs = usePrefsStore()
const errorText = useErrorText()

const id = computed(() => String(route.params.id))
const preview = computed(() => typeof route.query.from === 'string')
const draft = computed(() => route.query.draft === '1' || preview.value)
const meta = ref(null)
const story = ref(null)
const state = ref(null)
const loadError = ref('')
const foundEndings = ref([])

const KEY = computed(() => `gbh.builder.${id.value}${meta.value?.draft ? '.draft' : ''}`)
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null')
  } catch {
    return null
  }
}
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* частен режим */
  }
}
const saved = ref(null)

// език: ?lang= → езикът на сайта → основният на книгата
const lang = ref('bg')
const L = (field) => txt(field, lang.value, mainLang(story.value))
const langOptions = computed(() => (story.value?.langs ?? []).map((l) => ({ value: l, label: l.toUpperCase() })))

const part = computed(() => story.value?.parts[state.value?.part])
const choices = computed(() => (state.value ? visibleChoices(story.value, state.value) : []))
const partCount = computed(() => Object.keys(story.value?.parts ?? {}).length)
const endingCount = computed(() => Object.values(story.value?.parts ?? {}).filter((p) => p.type === 'ending').length)
const typeColor = computed(() => (part.value ? TYPE_META[part.value.type].color : 'var(--gold)'))
const chapterColor = computed(() => story.value?.chapters.find((c) => c.id === part.value?.chapter)?.color ?? 'var(--gold)')
const bgImage = computed(() => story.value?.background?.image || '')
const visibleVars = computed(() => shownVars(state.value?.vars))
const coverBook = computed(() => makeCover({ id: id.value, cover: story.value?.cover, title: L(story.value?.title) || t('builder.noTitle'), subtitle: L(story.value?.subtitle) }))

// безопасен текст: само **удебелено** и *курсив*, празен ред = нов абзац
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const paragraphs = computed(() =>
  [String(L(part.value?.text) ?? ''), ...(state.value ? visibleExtras(story.value, state.value).map((x) => L(x.text)) : [])]
    .join('\n\n')
    .split(/\n\s*\n/)
    .map((p) => esc(p.trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>'))
    .filter(Boolean)
)

// ---------- ход ----------
// прогресът в профила (само за публикуваното копие); при край – веднага
let syncTimer = null
function sync(ending = null) {
  if (meta.value?.draft || !state.value) return
  clearTimeout(syncTimer)
  const run = () => studio.saveProgress(id.value, JSON.parse(JSON.stringify(state.value)), ending).catch(() => {})
  if (ending) run()
  else syncTimer = setTimeout(run, 1500)
}

function persist() {
  if (preview.value || !state.value) return
  write(KEY.value, state.value)
  sync(state.value.ended ? state.value.part : null)
  if (state.value.ended && !foundEndings.value.includes(state.value.part)) {
    foundEndings.value.push(state.value.part)
    write(`${KEY.value}.endings`, foundEndings.value)
  }
}
function go(s) {
  state.value = { ...s }
  resetChapterUi()
  persist()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function follow(to) {
  if (to && story.value.parts[to]) go(enter(story.value, state.value, to))
}
function begin(from) {
  go(start(story.value, from))
}
function resume() {
  state.value = saved.value
  resetChapterUi()
}
function toCover() {
  saved.value = preview.value ? null : read(KEY.value)
  state.value = null
}

// зар
const rolling = ref(false)
const diceResult = ref(null)
const dieFace = ref('?')
function roll() {
  rolling.value = true
  let n = 0
  const sides = Number(part.value.dice.sides) || 6
  const tick = setInterval(() => {
    dieFace.value = 1 + Math.floor(Math.random() * sides)
    if (++n >= 10) {
      clearInterval(tick)
      const r = rollDice(story.value, state.value)
      dieFace.value = r.roll
      diceResult.value = r
      rolling.value = false
    }
  }, 70)
}

// задача
const answer = ref('')
const quizResult = ref(null)
function check() {
  if (answer.value.trim()) quizResult.value = checkAnswer(story.value, state.value, answer.value)
}

function resetChapterUi() {
  diceResult.value = null
  dieFace.value = '?'
  answer.value = ''
  quizResult.value = null
}

async function shareLink() {
  const url = `${window.location.origin}/read/${id.value}`
  try {
    if (navigator.share) await navigator.share({ title: L(story.value.title), url })
    else {
      await copyToClipboard(url)
      $q.notify({ icon: 'sym_r_content_copy', message: t('builder.pub.copied'), timeout: 1400 })
    }
  } catch {
    /* отказано */
  }
}

onMounted(async () => {
  try {
    const row = await studio.forReading(id.value, draft.value)
    if (!row) {
      loadError.value = t('builder.reader.notPublished')
      return
    }
    meta.value = row
    story.value = row.data
    const langs = story.value.langs
    lang.value = [route.query.lang, prefs.locale].find((l) => langs.includes(l)) ?? mainLang(story.value)
    foundEndings.value = (read(`${KEY.value}.endings`) ?? []).filter((x) => story.value.parts[x])
    if (preview.value) begin(String(route.query.from))
    else {
      let s = read(KEY.value)
      // в профила: продължаваш и от друго устройство
      if (!row.draft) {
        const p = await studio.progress(id.value).catch(() => null)
        if (p?.state?.part) s = p.state
        if (p?.endings?.length) foundEndings.value = [...new Set([...foundEndings.value, ...p.endings])].filter((x) => story.value.parts[x])
      }
      saved.value = s && story.value.parts[s.part] ? s : null // стар прогрес (формат 1) се игнорира
    }
  } catch (e) {
    loadError.value = errorText(e)
  }
})
</script>

<style lang="scss" scoped>
.reader {
  max-width: 760px;

  &__lang {
    border: 1px solid var(--line);
    text-transform: none;
    letter-spacing: 0;
  }

  padding-top: 32px;
  padding-bottom: 60px;

  &__bg {
    position: fixed;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  &__bgimg {
    position: absolute;
    inset: -24px;
    background-size: cover;
    background-position: center;
  }

  &__bgshade {
    position: absolute;
    inset: 0;
    background: #07061a;
  }

  > section,
  > .adm-empty {
    position: relative;
    z-index: 1;
  }

  // върху снимка: текстът е на плътна карта, за да се чете лесно
  &--bg .intro {
    padding: 26px;
    border-radius: 24px;
    background: rgba(21, 25, 53, 0.93);
    backdrop-filter: blur(10px);
    border: 1px solid var(--line);
  }

  &--bg .page {
    background: rgba(21, 25, 53, 0.94);
    backdrop-filter: blur(10px);
  }
}

.intro {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 32px;
  align-items: center;

  &__title {
    font-size: clamp(2rem, 5vw, 3rem);
    margin: 6px 0 4px;
    line-height: 1.05;
  }

  &__subtitle {
    color: var(--gold);
    font-size: 1.3rem;
  }

  &__desc {
    margin: 12px 0 0;
    line-height: 1.6;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 18px;
    margin: 14px 0 18px;
    font-size: 0.9rem;

    span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  &__author {
    margin-top: 6px;
    color: var(--muted);
  }

  &__draft {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 10px;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 0.85rem;
    color: #2a1a05;
    background: #ffd98f;
  }

  &__lang {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: -6px 0 16px;
    font-size: 0.9rem;
  }

  @media (max-width: 599px) {
    grid-template-columns: 1fr;
    gap: 20px;

    &__cover {
      width: 170px;
      margin: 0 auto;
    }
  }
}

.page {
  padding: 28px clamp(18px, 4vw, 40px) 18px;
  border-top: 4px solid var(--t);

  &__preview {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: -10px 0 14px;
    font-size: 0.8rem;
    color: var(--muted);
  }

  &__kicker {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--t);
  }

  &__dot {
    width: 10px;
    height: 10px;
    border-radius: 3px;
  }

  &__num {
    padding: 1px 8px;
    border-radius: 999px;
    border: 1px solid currentColor;
    letter-spacing: 0.02em;
  }

  &__title {
    margin: 12px 0 0;
    font-size: clamp(1.4rem, 3.4vw, 1.9rem);
    line-height: 1.15;
  }

  &__text {
    margin: 14px 0 22px;
    font-size: 1.12rem;
    line-height: 1.75;

    p {
      margin: 0 0 14px;
    }
  }

  &__choices {
    display: grid;
    gap: 10px;
  }

  &__dice,
  &__quiz,
  &__end {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    text-align: center;
  }

  &__quiz {
    align-items: stretch;
    max-width: 380px;
    margin: 0 auto;
  }

  &__verdict {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-weight: 800;
    font-size: 1.15rem;

    &.is-ok {
      color: #5fe0b5;
    }

    &.is-bad {
      color: #ff8fa8;
    }
  }

  &__foot {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 22px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
    font-size: 0.82rem;
    color: var(--muted);
  }

  &__vars {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;

    b {
      color: var(--text);
      font-weight: 700;
    }
  }
}

.choice-btn {
  justify-content: flex-start;
  padding: 12px 18px;
  font-size: 1rem;
  font-weight: 600;
  text-align: left;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--line-strong);
  transition: transform 0.15s var(--ease-out), border-color 0.15s ease;

  // текстът вляво, стрелката най-вдясно
  :deep(.q-btn__content) {
    width: 100%;
    justify-content: space-between;
    flex-wrap: nowrap;
  }

  :deep(.q-btn__content .block) {
    white-space: normal;
  }

  &:hover {
    transform: translateX(4px);
    border-color: var(--t);
  }
}

.die {
  width: 96px;
  height: 96px;
  display: grid;
  place-items: center;
  border-radius: 22px;
  font-family: var(--font-display);
  font-size: 2.8rem;
  font-weight: 800;
  color: #2a1a05;
  background: var(--gold-grad);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.3);

  &--rolling {
    animation: shake 0.14s linear infinite;
  }

  &--ok {
    background: linear-gradient(135deg, #b8ffe3, #5fe0b5);
  }

  &--bad {
    background: linear-gradient(135deg, #ffd0da, #ff8fa8);
  }
}

.end-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 22px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 1.2rem;
  color: var(--e);
  background: color-mix(in srgb, var(--e) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--e) 45%, transparent);
}

@keyframes shake {
  0% {
    transform: rotate(-8deg) scale(1.02);
  }

  50% {
    transform: rotate(8deg) scale(0.98);
  }

  100% {
    transform: rotate(-8deg) scale(1.02);
  }
}
</style>

<style lang="scss">
body.body--light .reader--bg .intro,
body.body--light .reader--bg .page {
  background: rgba(255, 253, 248, 0.95);
}
</style>
