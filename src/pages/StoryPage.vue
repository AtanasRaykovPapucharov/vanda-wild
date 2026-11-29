<template>
  <q-page class="story-page" :class="'pov-' + node.pov" :style="{ '--fs': meta.fontScale }">
    <div class="pov-wash" />
    <div class="page-wrap page-narrow">
      <transition name="fade-slide" mode="out-in">
        <article :key="game.nodeId + ':' + locale" class="book-page paper-card">
          <!-- header -->
          <header class="page-head">
            <div class="ribbon">
              <span>{{ $t('chapter', { n: node.ch }) }}</span>
              <span class="dot">·</span>
              <span class="ch-name">{{ $t('chapters.' + node.ch) }}</span>
            </div>
            <div class="row items-center no-wrap q-mt-md">
              <Medallion :who="node.pov" :size="54" />
              <div class="q-ml-md">
                <div class="narrator">{{ $t('pov.' + node.pov) }}</div>
                <h1 class="node-title">{{ text.title }}</h1>
              </div>
            </div>
            <div v-if="locName" class="loc-chip chip-soft q-mt-sm">
              <q-icon name="place" size="14px" />{{ locName }}
            </div>
          </header>

          <!-- illustration -->
          <div v-if="node.art" class="art q-my-lg">
            <PaintingFrame :id="node.art" />
          </div>

          <!-- prose -->
          <section class="prose">
            <template v-for="(p, i) in paragraphs" :key="i">
              <blockquote v-if="p.kind === 'song'" class="song">
                <q-icon name="music_note" class="song-icon" />
                <div v-for="(line, j) in p.lines" :key="j">{{ line }}</div>
              </blockquote>
              <div v-else-if="p.kind === 'note'" class="note hand">{{ p.text }}</div>
              <p v-else :class="{ first: i === 0 }">{{ p.text }}</p>
            </template>
          </section>

          <!-- hub with the map -->
          <section v-if="node.hub" class="hub q-mt-lg">
            <div class="display hub-title">{{ $t('story.hubTitle') }}</div>
            <div class="text-ink-soft q-mb-md">{{ $t('story.hubHint', { min: node.hub.min, n: game.hubVisited.length }) }}</div>
            <MapView :visited="game.s.locations" :current="node.loc" :options="hubLocs" :done="game.hubVisited" @select="hubSelect" />
            <div class="choices q-mt-lg">
              <button v-for="o in node.hub.options" :key="o.loc" class="choice" :class="{ done: game.hubVisited.includes(o.loc) }"
                :disabled="game.hubVisited.includes(o.loc)" @click="game.hubGo(o); toTop()">
                <span class="key"><q-icon :name="locIcon(o.loc)" /></span>
                <span class="label">
                  <b>{{ content.locations[o.loc]?.name }}</b>: {{ text.options?.[o.loc] }}
                </span>
                <q-icon v-if="game.hubVisited.includes(o.loc)" name="check_circle" color="positive" size="22px" />
              </button>
              <button class="choice exit" :disabled="game.hubVisited.length < node.hub.min" @click="game.goto(node.hub.exit); toTop()">
                <span class="key"><q-icon name="wb_twilight" /></span>
                <span class="label">{{ text.exit || $t('story.hubExit') }}</span>
                <q-icon v-if="game.hubVisited.length < node.hub.min" name="lock" size="20px" />
              </button>
            </div>
          </section>

          <!-- ending -->
          <section v-else-if="node.ending" class="ending q-mt-lg text-center">
            <div class="ending-badge">
              <q-icon name="auto_stories" size="34px" />
              <div class="display">{{ $t('story.ending') }}</div>
              <div class="display ending-title">{{ $t('endings.' + node.ending) }}</div>
              <div class="text-caption">{{ $t('story.endingFound', { n: meta.endings.length, total: ENDINGS.length }) }}</div>
            </div>
            <div class="row justify-center q-gutter-sm q-mt-lg">
              <q-btn class="btn-paint" color="primary" unelevated icon="cake" :label="$t('story.seeDedication')" :to="{ name: 'dedication' }" />
              <q-btn class="btn-paint" color="secondary" outline icon="collections" :label="$t('story.seeGallery')" :to="{ name: 'gallery' }" />
              <q-btn class="btn-paint" color="dark" flat icon="restart_alt" :label="$t('story.playAgain')" @click="restart" />
            </div>
          </section>

          <!-- choices -->
          <nav v-else class="choices q-mt-lg">
            <button v-for="(c, i) in node.choices" :key="c.id" class="choice" :class="{ locked: !state(c).ok, dice: !!c.dice }"
              :disabled="!state(c).ok" @click="pick(c)">
              <span class="key">{{ letters[i] }}</span>
              <span class="label">
                {{ text.choices?.[c.id] }}
                <span v-if="c.dice" class="meta">
                  <q-icon name="casino" size="16px" />
                  {{ c.dice.who === 'vanda' ? $t('story.checkVanda', { target: c.dice.target }) : $t('story.check', { skill: $t('skills.' + c.dice.skill), target: c.dice.target }) }}
                  · {{ $t('story.bonus', { n: game.diceBonus(c.dice).total }) }}
                </span>
                <span v-if="!state(c).ok" class="meta needs">
                  <q-icon name="lock" size="15px" /> {{ $t('story.needs') }} {{ reqText(state(c).missing) }}
                </span>
              </span>
              <q-icon name="arrow_forward" class="arrow" />
            </button>
          </nav>

          <div class="page-foot">
            <span>~ {{ game.s.path.length }} ~</span>
          </div>
        </article>
      </transition>
    </div>

    <DiceDialog v-model="diceOpen" :choice="diceChoice" :pov="node.pov" @resolved="onDice" />
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { useContent } from 'src/content'
import { LOCATIONS, ENDINGS } from 'src/content/structure'
import Medallion from 'components/Medallion.vue'
import PaintingFrame from 'components/PaintingFrame.vue'
import MapView from 'components/MapView.vue'
import DiceDialog from 'components/DiceDialog.vue'

const { t, locale } = useI18n()
const $q = useQuasar()
const game = useGameStore()
const meta = useMetaStore()
const contentRef = useContent()
const content = computed(() => contentRef.value)

const letters = ['A', 'B', 'C', 'D']
const node = computed(() => game.node)
const text = computed(() => content.value.nodes[game.nodeId] || { title: game.nodeId, text: [] })
const locName = computed(() => content.value.locations[node.value.loc]?.name)
const hubLocs = computed(() => node.value.hub?.options.map(o => o.loc) || [])
const locIcon = (id) => LOCATIONS.find(l => l.id === id)?.icon || 'place'

const paragraphs = computed(() => {
  const tx = text.value
  const list = [...(tx.text || [])]
  const add = (v) => [].concat(v).forEach(p => list.push(p))
  if (tx.ifFlag) for (const [f, v] of Object.entries(tx.ifFlag)) if (game.s.flags[f]) add(v)
  if (tx.ifNotFlag) for (const [f, v] of Object.entries(tx.ifNotFlag)) if (!game.s.flags[f]) add(v)
  if (tx.outro) add(tx.outro)
  return list.map(p => {
    if (p.startsWith('♪')) return { kind: 'song', lines: p.slice(1).trim().split('\n') }
    if (p.startsWith('✎')) return { kind: 'note', text: p.slice(1).trim() }
    return { kind: 'p', text: p }
  })
})

const state = (c) => game.checkReq(c.req)

function reqText (missing) {
  return missing.map(m => {
    if (m.type === 'skill') return t('story.needSkill', { skill: t('skills.' + m.skill), n: m.value })
    if (m.type === 'bond') return t('story.needBond', { n: m.value })
    if (m.type === 'item') return t('story.needItem', { item: t('items.' + m.item) })
    return t('story.needFlag')
  }).join(', ')
}

function toTop () {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const diceOpen = ref(false)
const diceChoice = ref(null)

function pick (c) {
  if (c.dice) {
    diceChoice.value = c
    diceOpen.value = true
    return
  }
  if (game.choose(c)) toTop()
}

function onDice (ok) {
  game.resolveDice(diceChoice.value, ok)
  toTop()
}

function hubSelect (loc) {
  const o = node.value.hub.options.find(x => x.loc === loc)
  if (o && !game.hubVisited.includes(loc)) {
    game.hubGo(o)
    toTop()
  }
}

function restart () {
  $q.dialog({
    title: t('story.playAgain'),
    message: t('title.confirmNew'),
    cancel: { label: t('common.cancel'), flat: true },
    ok: { label: t('common.yes'), color: 'primary' }
  }).onOk(() => {
    game.newGame()
    toTop()
  })
}
</script>

<style scoped lang="scss">
.story-page { position: relative; }
.pov-wash {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse at 50% -10%, var(--accent-tint), transparent 60%);
  transition: background .6s;
}
.book-page {
  padding: 34px 44px 26px;
  border-top: 6px solid var(--accent);
  margin-top: 8px;
  &::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 18px;
    background: linear-gradient(90deg, rgba(90, 60, 30, .10), transparent);
    border-radius: 6px 0 0 6px; pointer-events: none;
  }
}
.ribbon {
  display: inline-flex; gap: 6px; align-items: center;
  font-family: var(--serif-display); font-weight: 700; font-size: .95rem;
  text-transform: uppercase; letter-spacing: .14em;
  color: var(--accent);
  .dot { opacity: .5; }
  .ch-name { text-transform: none; letter-spacing: .02em; font-style: italic; font-weight: 600; font-size: 1.05rem; }
}
.narrator {
  font-family: var(--hand); font-size: 1.35rem; color: var(--accent); line-height: 1;
}
.node-title {
  font-size: calc(2.3rem * var(--fs, 1));
  color: var(--text);
  margin-top: 2px;
}
.loc-chip { margin-left: 70px; }
.art { max-width: 520px; margin-left: auto; margin-right: auto; }

.prose {
  margin-top: 22px;
  font-size: calc(1.1rem * var(--fs, 1));
  line-height: 1.78;
  color: var(--prose);
  p { margin: 0 0 1em; text-wrap: pretty; hyphens: auto; }
  p.first::first-letter {
    font-family: var(--serif-display);
    float: left;
    font-size: 3.6em;
    line-height: .82;
    padding: 6px 10px 0 0;
    color: var(--accent);
    font-weight: 700;
  }
}
.song {
  position: relative;
  margin: 1.2em auto 1.4em;
  padding: 16px 22px 16px 54px;
  max-width: 460px;
  font-family: var(--serif-display);
  font-style: italic;
  font-size: 1.28em;
  line-height: 1.45;
  color: var(--red-deep);
  background: linear-gradient(90deg, rgba(225, 163, 59, .14), transparent);
  border-left: 3px solid var(--ochre);
  border-radius: 0 8px 8px 0;
  .song-icon { position: absolute; left: 18px; top: 18px; font-size: 1.3em; color: var(--ochre); }
}
.note {
  font-size: 1.5em;
  line-height: 1.3;
  color: var(--note-text);
  background: var(--note-bg);
  background-image: repeating-linear-gradient(transparent 0 1.28em, rgba(31, 63, 120, .12) 1.28em calc(1.28em + 1px));
  padding: 14px 22px;
  margin: 1em 0 1.3em;
  transform: rotate(-.6deg);
  box-shadow: 0 6px 16px rgba(60, 30, 20, .12);
  border-left: 3px solid rgba(179, 38, 30, .35);
}

.choices { display: flex; flex-direction: column; gap: 12px; }
.choice {
  appearance: none; border: 0; cursor: pointer; text-align: left;
  display: flex; align-items: center; gap: 14px;
  width: 100%;
  padding: 14px 16px;
  font: inherit;
  font-size: calc(1.02rem * var(--fs, 1));
  color: var(--text);
  background: var(--surface-2);
  border-radius: 10px;
  border: 1.5px solid var(--line);
  box-shadow: 0 2px 0 rgba(140, 100, 60, .15);
  transition: transform .18s, border-color .18s, box-shadow .18s, background .18s;
  .key {
    flex: none;
    width: 38px; height: 38px; border-radius: 50%;
    display: grid; place-items: center;
    font-family: var(--serif-display); font-weight: 700; font-size: 1.25rem;
    color: #fff; background: var(--accent);
    box-shadow: inset 0 -2px 0 rgba(0, 0, 0, .15);
  }
  .label { flex: 1; line-height: 1.45; }
  .meta { display: flex; align-items: center; gap: 4px; margin-top: 4px; font-size: .8rem; color: var(--text-soft); font-style: italic; }
  .needs { color: #a3271c; }
  .arrow { opacity: .25; transition: opacity .2s, transform .2s; }
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    border-color: var(--accent);
    background: var(--surface-hover);
    box-shadow: 0 8px 18px rgba(60, 30, 20, .12);
    .arrow { opacity: 1; transform: translateX(3px); color: var(--accent); }
  }
  &:focus-visible { outline: 3px solid var(--ochre); outline-offset: 2px; }
  &.dice .key { background: linear-gradient(135deg, var(--accent), var(--ochre)); }
  &.locked, &:disabled { cursor: not-allowed; opacity: .6; background: var(--surface-3); }
  &.done { opacity: .55; text-decoration: line-through; text-decoration-color: rgba(0, 0, 0, .2); }
  &.exit .key { background: var(--ochre); color: var(--text); }
}

.hub-title { font-size: 1.7rem; color: var(--accent); }

.ending-badge {
  display: inline-flex; flex-direction: column; align-items: center; gap: 2px;
  padding: 24px 40px;
  color: #fff;
  background: linear-gradient(135deg, var(--wine), var(--red) 55%, var(--blue));
  border-radius: 14px;
  box-shadow: var(--shadow-lift);
  .display { font-size: 1.1rem; letter-spacing: .2em; text-transform: uppercase; opacity: .85; }
  .ending-title { font-size: 2.2rem; letter-spacing: .01em; text-transform: none; opacity: 1; color: #ffe1a8; }
}

.page-foot { text-align: center; margin-top: 26px; font-family: var(--serif-display); color: var(--text-soft); opacity: .6; }

@media (max-width: 599px) {
  .book-page { padding: 24px 18px 18px; }
  .node-title { font-size: calc(1.8rem * var(--fs, 1)); }
  .loc-chip { margin-left: 0; }
  .prose { font-size: calc(1.04rem * var(--fs, 1)); }
}
</style>
