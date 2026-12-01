<!-- Ръководство за Game Book Studio: стъпка по стъпка, със снимки с номерирани обозначения и схеми -->
<template>
  <q-page class="guide page-container">
    <!-- начало -->
    <header class="guide__hero rise">
      <div class="section-kicker">{{ g.kicker }}</div>
      <h1 class="guide__title">{{ g.title }}</h1>
      <p class="guide__lead text-muted">{{ g.lead }}</p>
      <div class="guide__meta text-muted">
        <span><q-icon name="sym_r_schedule" size="16px" />{{ g.minutes }}</span>
        <span><q-icon name="sym_r_update" size="16px" />{{ g.updated }} {{ updated }}</span>
      </div>
      <div class="guide__cta">
        <q-btn v-if="auth.isAdmin" unelevated rounded no-caps class="btn-gold" icon="sym_r_construction" :label="g.toBuilder" to="/studio" />
        <q-btn flat rounded no-caps icon="sym_r_south" :label="g.startReading" @click="go(g.sections[0].id)" />
      </div>
    </header>

    <!-- 5 стъпки -->
    <section class="guide__block rise" style="--d: 80ms">
      <h2 class="guide__h2">{{ g.flowTitle }}</h2>
      <ol class="flow">
        <li v-for="(f, i) in g.flow" :key="i" class="flow__step">
          <span class="flow__n">{{ i + 1 }}</span>
          <q-icon :name="f.icon" size="28px" class="flow__icon" />
          <b>{{ f.t }}</b>
          <span class="text-muted">{{ f.d }}</span>
        </li>
      </ol>
    </section>

    <!-- схема на книгата -->
    <section class="guide__block glass rise" style="--d: 120ms">
      <h2 class="guide__h2">{{ g.schemaTitle }}</h2>
      <svg class="schema" viewBox="0 0 760 300" role="img" :aria-label="g.schema.caption">
        <defs>
          <marker id="gArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
          </marker>
        </defs>
        <!-- книга -->
        <rect x="230" y="8" width="300" height="58" rx="14" class="schema__book" />
        <text x="380" y="33" class="schema__t schema__t--big">📖 {{ g.schema.book }}</text>
        <text x="380" y="54" class="schema__t schema__t--sub">{{ g.schema.bookSub }}</text>
        <path d="M330 66 C 300 80, 220 80, 190 96" class="schema__tree" />
        <path d="M430 66 C 460 80, 540 80, 570 96" class="schema__tree" />
        <!-- глава 1 -->
        <rect x="16" y="96" width="348" height="196" rx="16" class="schema__ch" style="--c: #8c9cff" />
        <text x="34" y="120" class="schema__t schema__t--ch" style="--c: #8c9cff">● {{ g.schema.chapter }} 1 · №1–3</text>
        <!-- глава 2 -->
        <rect x="396" y="96" width="348" height="196" rx="16" class="schema__ch" style="--c: #f5c06b" />
        <text x="414" y="120" class="schema__t schema__t--ch" style="--c: #f5c06b">● {{ g.schema.chapter }} 2 · №4–5</text>
        <!-- стрелки -->
        <g class="schema__edges">
          <path d="M100 176 L100 226" style="color: #8c9cff" marker-end="url(#gArrow)" />
          <path d="M160 156 C 200 156, 220 170, 240 186" style="color: #8c9cff" marker-end="url(#gArrow)" />
          <path d="M340 206 C 380 206, 400 170, 432 164" style="color: #5fe0b5" marker-end="url(#gArrow)" />
          <path d="M160 250 C 300 270, 520 270, 582 250" style="color: #ff8fa8" marker-end="url(#gArrow)" />
        </g>
        <text x="196" y="150" class="schema__t schema__t--edge">{{ g.schema.choice }}</text>
        <text x="108" y="206" class="schema__t schema__t--edge" text-anchor="start">{{ g.schema.choice }}</text>
        <!-- части -->
        <g v-for="p in schemaParts" :key="p.n" :transform="`translate(${p.x} ${p.y})`">
          <rect width="120" height="44" rx="10" class="schema__part" :style="{ '--t': p.color }" />
          <text x="12" y="27" class="schema__t schema__t--part" text-anchor="start">№{{ p.n }} · {{ p.end ? g.schema.ending : g.schema.part }}</text>
        </g>
      </svg>
      <p class="guide__caption">{{ g.schema.caption }}</p>
    </section>

    <div class="guide__layout">
      <!-- съдържание -->
      <nav class="toc gt-sm">
        <div class="toc__title">{{ g.toc }}</div>
        <a v-for="(s, i) in g.sections" :key="s.id" :href="`#${s.id}`" class="toc__item" :class="{ 'is-active': active === s.id }" @click.prevent="go(s.id)">
          <span class="toc__n">{{ i + 1 }}</span>{{ s.title }}
        </a>
        <a href="#faq" class="toc__item" :class="{ 'is-active': active === 'faq' }" @click.prevent="go('faq')"><span class="toc__n">?</span>{{ g.faqTitle }}</a>
      </nav>

      <div class="guide__content">
        <!-- съдържание на телефон -->
        <q-expansion-item class="toc-m lt-md glass" icon="sym_r_toc" :label="g.toc" dense>
          <div class="q-pa-sm">
            <a v-for="(s, i) in g.sections" :key="s.id" :href="`#${s.id}`" class="toc__item" @click.prevent="go(s.id)"><span class="toc__n">{{ i + 1 }}</span>{{ s.title }}</a>
          </div>
        </q-expansion-item>

        <section v-for="(s, i) in g.sections" :id="s.id" :key="s.id" class="sec" :data-sec="s.id">
          <div class="sec__head">
            <span class="sec__num">{{ i + 1 }}</span>
            <q-icon :name="s.icon" size="26px" class="sec__icon" />
            <h2 class="sec__title">{{ s.title }}</h2>
          </div>
          <p class="sec__intro">{{ s.intro }}</p>

          <!-- видовете части -->
          <div v-if="s.schema === 'types'" class="types">
            <div v-for="ty in g.types" :key="ty.key" class="types__card" :style="{ '--t': TYPE_META[ty.key].color }">
              <div class="types__head"><q-icon :name="TYPE_META[ty.key].icon" size="22px" /><b>{{ ty.t }}</b></div>
              <div class="text-muted types__d">{{ ty.d }}</div>
              <div class="types__exits">
                <span v-for="e in ty.exits" :key="e" class="types__exit"><q-icon name="sym_r_arrow_downward" size="13px" />{{ e }}</span>
                <span v-if="!ty.exits.length" class="types__exit types__exit--end"><q-icon name="sym_r_block" size="13px" />—</span>
              </div>
            </div>
          </div>

          <figure v-for="f in s.figures" :key="f.img" class="fig" :class="f.narrow ? 'fig--narrow' : WIDE.has(f.img) ? 'fig--wide' : 'fig--tall'">
            <button class="fig__img" :aria-label="g.zoom" @click="zoom = f">
              <img :src="src(f.img)" :alt="f.caption" loading="lazy" />
              <q-icon name="sym_r_zoom_in" class="fig__zoom" size="20px" />
            </button>
            <figcaption>
              <div class="fig__cap">{{ f.caption }}</div>
              <ol v-if="f.callouts.length" class="callouts">
                <li v-for="(c, k) in f.callouts" :key="k"><span class="callouts__n">{{ k + 1 }}</span><span>{{ c }}</span></li>
              </ol>
            </figcaption>
          </figure>

          <div v-if="s.legendLevels" class="levels">
            <div v-for="l in s.legendLevels" :key="l.icon" class="levels__row"><q-icon :name="l.icon" :class="l.cls" size="22px" /><span>{{ l.t }}</span></div>
          </div>

          <div v-if="s.steps" class="box box--steps">
            <div class="box__title"><q-icon name="sym_r_checklist" size="18px" />{{ g.steps }}</div>
            <ol>
              <li v-for="(st, k) in s.steps" :key="k">{{ st }}</li>
            </ol>
          </div>
          <div v-if="s.tip" class="box box--tip">
            <div class="box__title"><q-icon name="sym_r_lightbulb" size="18px" />{{ g.tip }}</div>
            {{ s.tip }}
          </div>
          <div v-if="s.note" class="box box--note">
            <div class="box__title"><q-icon name="sym_r_priority_high" size="18px" />{{ g.note }}</div>
            {{ s.note }}
          </div>
        </section>

        <!-- клавиши -->
        <section class="sec">
          <div class="sec__head">
            <span class="sec__num"><q-icon name="sym_r_keyboard" size="18px" /></span>
            <h2 class="sec__title">{{ g.shortcutsTitle }}</h2>
          </div>
          <div class="keys">
            <div v-for="k in g.shortcuts" :key="k.k" class="keys__row"><kbd>{{ k.k }}</kbd><span>{{ k.d }}</span></div>
          </div>
        </section>

        <!-- въпроси -->
        <section id="faq" class="sec" data-sec="faq">
          <div class="sec__head">
            <span class="sec__num">?</span>
            <h2 class="sec__title">{{ g.faqTitle }}</h2>
          </div>
          <q-list class="faq glass">
            <q-expansion-item v-for="(f, i) in g.faq" :key="i" :label="f.q" header-class="faq__q" expand-separator>
              <div class="faq__a text-muted">{{ f.a }}</div>
            </q-expansion-item>
          </q-list>
          <div class="text-center q-mt-xl">
            <q-btn v-if="auth.isAdmin" unelevated rounded no-caps size="lg" class="btn-gold" icon="sym_r_construction" :label="g.toBuilder" to="/studio" />
          </div>
        </section>
      </div>
    </div>

    <!-- увеличена снимка -->
    <q-dialog :model-value="Boolean(zoom)" maximized transition-show="fade" transition-hide="fade" @update:model-value="(v) => !v && (zoom = null)">
      <div v-if="zoom" class="lightbox" @click.self="zoom = null">
        <q-btn round flat icon="sym_r_close" class="lightbox__close" :aria-label="g.close" @click="zoom = null" />
        <img :src="src(zoom.img)" :alt="zoom.caption" class="lightbox__img" />
        <ol v-if="zoom.callouts.length" class="callouts lightbox__legend">
          <li v-for="(c, k) in zoom.callouts" :key="k"><span class="callouts__n">{{ k + 1 }}</span><span>{{ c }}</span></li>
        </ol>
      </div>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { GUIDE, GUIDE_UPDATED } from '@/content/builderGuide.js'
import { TYPE_META } from '@/builder/meta.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useAuthStore } from '@/stores/auth.js'

const prefs = usePrefsStore()
const auth = useAuthStore()
const route = useRoute()

const loc = computed(() => (GUIDE[prefs.locale] ? prefs.locale : 'bg'))
const g = computed(() => GUIDE[loc.value])
const updated = computed(() => prefs.formatDate(GUIDE_UPDATED, { day: 'numeric', month: 'long', year: 'numeric' }))
const src = (img) => `/guide/${loc.value}/${img}.webp`

// широките снимки (целият екран/картата) – на цяла ширина, обясненията под тях; тесните (панелът) – отстрани
const WIDE = new Set(['01-empty', '02-list', '03-editor', '04-map', '09-connect', '10-branched', '12-move', '13-focus', '14-languages', '15-translate', '17-problems', '19-read-intro', '20-read-part'])

const schemaParts = [
  { n: 1, x: 40, y: 134, color: '#8c9cff' },
  { n: 2, x: 40, y: 228, color: '#f5c06b' },
  { n: 3, x: 220, y: 186, color: '#5fe0b5' },
  { n: 4, x: 434, y: 142, color: '#ff8fa8', end: true },
  { n: 5, x: 584, y: 228, color: '#ff8fa8', end: true }
]

const zoom = ref(null)
const active = ref('')

function go(id) {
  const el = document.getElementById(id)
  if (!el) return
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' })
  history.replaceState(null, '', `#${id}`)
}

let io = null
onMounted(async () => {
  await nextTick()
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) active.value = e.target.dataset.sec
    },
    { rootMargin: '-30% 0px -60% 0px' }
  )
  document.querySelectorAll('[data-sec]').forEach((el) => io.observe(el))
  const hash = route.hash?.slice(1)
  if (hash) setTimeout(() => go(hash), 300)
})
onBeforeUnmount(() => io?.disconnect())
</script>

<style lang="scss" scoped>
.guide {
  max-width: 1180px;
  padding-top: 36px;
  padding-bottom: 80px;

  &__hero {
    max-width: 760px;
    margin-bottom: 36px;
  }

  &__title {
    font-size: clamp(2.2rem, 5vw, 3.4rem);
    line-height: 1.05;
    margin: 8px 0 14px;
  }

  &__lead {
    font-size: 1.12rem;
    line-height: 1.6;
    margin: 0;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 18px;
    margin: 14px 0 20px;
    font-size: 0.88rem;

    span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
  }

  &__cta {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  &__block {
    margin-bottom: 28px;

    &.glass {
      padding: clamp(16px, 3vw, 28px);
    }
  }

  &__h2 {
    font-size: 1.35rem;
    margin: 0 0 16px;
  }

  &__caption {
    margin: 12px 0 0;
    color: var(--muted);
    line-height: 1.55;
  }

  &__layout {
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr);
    gap: 40px;
    margin-top: 44px;

    @media (max-width: 1023px) {
      grid-template-columns: 1fr;
    }
  }

  &__content {
    min-width: 0;
  }
}

// 5 стъпки
.flow {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 899px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 499px) {
    grid-template-columns: 1fr;
  }

  &__step {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px;
    border-radius: 16px;
    border: 1px solid var(--line);
    background: var(--surface);
    font-size: 0.9rem;
    line-height: 1.45;

    b {
      font-size: 1.05rem;
    }

    // стрелка към следващата стъпка
    &:not(:last-child)::after {
      content: '→';
      position: absolute;
      right: -13px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--gold);
      font-weight: 800;

      @media (max-width: 899px) {
        display: none;
      }
    }
  }

  &__n {
    position: absolute;
    top: 12px;
    right: 14px;
    font-weight: 800;
    color: var(--muted);
  }

  &__icon {
    color: var(--gold);
  }
}

// схема
.schema {
  width: 100%;
  height: auto;
  display: block;

  &__book {
    fill: color-mix(in srgb, var(--gold) 14%, var(--surface));
    stroke: var(--gold);
    stroke-width: 1.5;
  }

  &__tree {
    fill: none;
    stroke: var(--line-strong);
    stroke-width: 2;
    stroke-dasharray: 4 4;
  }

  &__ch {
    fill: color-mix(in srgb, var(--c) 7%, transparent);
    stroke: var(--c);
    stroke-width: 1.5;
    stroke-dasharray: 6 5;
  }

  &__part {
    fill: var(--surface);
    stroke: var(--line-strong);
    stroke-width: 1;
  }

  &__edges path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }

  &__t {
    fill: var(--text);
    font-family: inherit;
    text-anchor: middle;

    &--big {
      font-weight: 800;
      font-size: 17px;
    }

    &--sub {
      font-size: 12px;
      fill: var(--muted);
    }

    &--ch {
      text-anchor: start;
      font-weight: 800;
      font-size: 13px;
      fill: var(--c);
    }

    &--part {
      font-weight: 700;
      font-size: 13px;
    }

    &--edge {
      font-size: 11px;
      fill: var(--muted);
      font-style: italic;
    }
  }
}

// съдържание
.toc {
  position: sticky;
  top: 96px;
  align-self: start;
  max-height: calc(100vh - 120px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;

  &__title {
    font-size: 0.78rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 8px;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 10px;
    border-radius: 10px;
    color: var(--text);
    text-decoration: none;
    font-size: 0.92rem;
    opacity: 0.75;

    &:hover {
      opacity: 1;
      background: color-mix(in srgb, var(--text) 5%, transparent);
    }

    &.is-active {
      opacity: 1;
      background: color-mix(in srgb, var(--gold) 14%, transparent);
      font-weight: 700;

      .toc__n {
        background: var(--gold);
        color: #1a1530;
      }
    }
  }

  &__n {
    flex: none;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    font-size: 0.75rem;
    font-weight: 800;
    border: 1px solid var(--line-strong);
  }
}

.toc-m {
  margin-bottom: 24px;
  border-radius: 14px;
  overflow: hidden;
}

// раздели
.sec {
  padding-bottom: 44px;
  margin-bottom: 44px;
  border-bottom: 1px solid var(--line);
  scroll-margin-top: 90px;

  &:last-child {
    border-bottom: none;
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__num {
    flex: none;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--gold);
    color: #1a1530;
    font-weight: 800;
  }

  &__icon {
    color: var(--gold);
  }

  &__title {
    margin: 0;
    font-size: clamp(1.4rem, 3vw, 1.8rem);
    line-height: 1.2;
  }

  &__intro {
    margin: 14px 0 20px;
    font-size: 1.05rem;
    line-height: 1.65;
  }
}

// снимки
.fig {
  margin: 0 0 26px;
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: 22px;
  align-items: start;

  &--narrow {
    grid-template-columns: minmax(0, 320px) minmax(0, 1fr);
  }

  &--wide {
    grid-template-columns: 1fr;

    .callouts {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px 24px;

      @media (max-width: 699px) {
        grid-template-columns: 1fr;
      }
    }
  }

  &--tall {
    grid-template-columns: minmax(0, 430px) minmax(0, 1fr);

    .fig__img img {
      max-height: none;
    }

    figcaption {
      position: sticky;
      top: 100px;
    }

    @media (max-width: 699px) {
      grid-template-columns: 1fr;

      figcaption {
        position: static;
      }
    }
  }

  &__img {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    border: 1px solid var(--line-strong);
    border-radius: 14px;
    overflow: hidden;
    background: #0e0c22;
    cursor: zoom-in;
    box-shadow: 0 18px 40px -24px rgba(0, 0, 0, 0.6);

    img {
      display: block;
      width: 100%;
      height: auto;
      max-height: 720px;
      object-fit: contain;
    }

    &:hover .fig__zoom {
      opacity: 1;
    }
  }

  &__zoom {
    position: absolute;
    right: 10px;
    top: 10px;
    padding: 6px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.55);
    color: #fff;
    opacity: 0.6;
    transition: opacity 0.2s;
  }

  &__cap {
    font-weight: 800;
    margin-bottom: 10px;
  }
}

.callouts {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;

  li {
    display: flex;
    gap: 10px;
    line-height: 1.45;
    font-size: 0.94rem;
  }

  &__n {
    flex: none;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #f5c06b;
    color: #1a1530;
    font-size: 0.78rem;
    font-weight: 800;
    margin-top: -1px;
  }
}

// видове части
.types {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 24px;

  @media (max-width: 899px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  &__card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px;
    border-radius: 14px;
    border: 1px solid var(--line);
    border-top: 4px solid var(--t);
    background: var(--surface);
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--t);
  }

  &__d {
    font-size: 0.88rem;
    line-height: 1.45;
    flex: 1;
  }

  &__exits {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  &__exit {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 0.75rem;
    border: 1px solid var(--line-strong);
  }
}

.levels {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 18px;

  &__row {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    line-height: 1.45;
  }
}

// кутии
.box {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--line);
  line-height: 1.55;

  &__title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 800;
    margin-bottom: 6px;
  }

  ol {
    margin: 0;
    padding-left: 22px;

    li + li {
      margin-top: 5px;
    }
  }

  &--steps {
    background: color-mix(in srgb, #8c9cff 8%, transparent);
    border-color: color-mix(in srgb, #8c9cff 35%, transparent);

    .box__title {
      color: #8c9cff;
    }
  }

  &--tip {
    background: color-mix(in srgb, #5fe0b5 8%, transparent);
    border-color: color-mix(in srgb, #5fe0b5 35%, transparent);

    .box__title {
      color: #3fc79b;
    }
  }

  &--note {
    background: color-mix(in srgb, #ff8fa8 8%, transparent);
    border-color: color-mix(in srgb, #ff8fa8 35%, transparent);

    .box__title {
      color: #ff7f9b;
    }
  }
}

.keys {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 16px;

  @media (max-width: 599px) {
    grid-template-columns: 1fr;
  }

  &__row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  kbd {
    padding: 3px 9px;
    border-radius: 8px;
    border: 1px solid var(--line-strong);
    border-bottom-width: 3px;
    font-family: inherit;
    font-size: 0.82rem;
    font-weight: 700;
    white-space: nowrap;
  }
}

.faq {
  margin-top: 16px;
  border-radius: 16px;
  overflow: hidden;

  :deep(.faq__q) {
    font-weight: 700;
    padding: 12px 16px;
  }

  &__a {
    padding: 0 16px 16px;
    line-height: 1.55;
  }
}

.lightbox {
  position: relative;
  display: flex;
  gap: 24px;
  align-items: flex-start;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: 56px 24px 24px;
  background: rgba(8, 6, 20, 0.94);
  overflow: auto;

  &__img {
    max-width: min(100%, 1400px);
    max-height: calc(100vh - 90px);
    object-fit: contain;
    border-radius: 12px;
  }

  &__legend {
    width: 300px;
    flex: none;
    color: #f1f0ff;

    @media (max-width: 899px) {
      display: none;
    }
  }

  &__close {
    position: absolute;
    top: 10px;
    right: 14px;
    color: #fff;
  }

  @media (max-width: 899px) {
    flex-direction: column;
    align-items: center;
  }
}
</style>
