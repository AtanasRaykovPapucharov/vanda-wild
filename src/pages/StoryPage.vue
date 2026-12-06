<template>
  <q-page class="story-page" :class="'pov-' + node.pov" :style="{ '--fs': meta.fontScale }">
    <div class="pov-wash" />
    <div class="page-wrap page-narrow story-wrap">
      <!-- tablets & phones: compact status that opens Jasmine's HUD -->
      <button v-if="!$q.screen.gt.sm" class="status-bar" @click="openHud">
        <span class="sb-ch">{{ $t('chapter', { n: node.ch }) }}</span>
        <span class="sb-item"><q-icon name="favorite" color="primary" size="16px" /> {{ game.s.bond }}</span>
        <span class="sb-item"><q-icon name="toll" color="orange-7" size="16px" /> {{ game.s.coins }}</span>
        <span class="sb-item sb-skills">
          <span v-for="k in SKILLS" :key="k" class="sb-skill"><q-icon :name="SKILL_ICONS[k]" size="14px" />{{ game.levels[k] }}</span>
        </span>
        <q-icon name="expand_more" size="18px" class="sb-more" />
      </button>
      <transition name="fade-slide" mode="out-in">
        <article :key="game.nodeId + ':' + locale" class="book-page paper-card">
          <!-- header -->
          <header class="page-head">
            <div class="ribbon">
              <span>{{ $t('chapter', { n: node.ch }) }}</span>
              <span class="dot">·</span>
              <span class="ch-name">{{ $t('chapters.' + node.ch) }}</span>
              <span class="ch-dots" aria-hidden="true">
                <span v-for="i in 8" :key="i" class="cd" :class="{ on: i <= node.ch, now: i === node.ch }" />
              </span>
            </div>
            <div class="row items-center no-wrap q-mt-md">
              <Medallion :who="node.pov" :size="54" />
              <div class="q-ml-md">
                <div class="narrator">{{ $t('pov.' + node.pov) }}</div>
                <h1 class="node-title">{{ text.title }}</h1>
              </div>
            </div>
            <div class="row items-center q-mt-sm q-gutter-x-sm">
              <div v-if="locName" class="loc-chip chip-soft">
                <q-icon name="place" size="14px" />{{ locName }}
              </div>
              <!-- read the page aloud with the browser's own voice -->
              <button v-if="speechOk" type="button" class="read-btn" :class="{ on: speaking }" :aria-pressed="speaking" @click="toggleRead">
                <q-icon :name="speaking ? 'stop_circle' : 'volume_up'" size="17px" />
                <span>{{ speaking ? $t('sound.stop') : $t('sound.read') }}</span>
              </button>
            </div>
          </header>

          <!-- first visit: a gentle how-it-works card -->
          <transition name="fade-slide">
            <div v-if="!meta.tipsSeen" class="tips q-mt-md">
              <div class="row items-center no-wrap q-mb-xs">
                <q-icon name="tips_and_updates" size="22px" class="q-mr-sm" />
                <div class="display tips-title col">{{ $t('tips.storyTitle') }}</div>
                <q-btn flat dense round icon="close" size="sm" :aria-label="$t('tips.hide')" @click="meta.tipsSeen = true" />
              </div>
              <ul><li v-for="(tip, i) in tips" :key="i">{{ tip }}</li></ul>
              <q-btn unelevated rounded dense no-caps color="primary" class="q-px-md" :label="$t('tips.ok')" @click="meta.tipsSeen = true" />
            </div>
          </transition>

          <!-- what happened after the last choice, before the new scene begins -->
          <p v-if="bridgeText" class="bridge" :class="{ reading: readingIndex === 'b' }">{{ bridgeText }}</p>

          <!-- illustration -->
          <div v-if="node.art" class="art q-my-lg">
            <PaintingFrame :id="node.art" />
          </div>

          <!-- prose -->
          <section class="prose">
            <template v-for="(p, i) in paragraphs" :key="i">
              <blockquote v-if="p.kind === 'song'" class="song" :class="{ reading: readingIndex === i }">
                <q-icon name="music_note" class="song-icon" />
                <div v-for="(line, j) in p.lines" :key="j">{{ line }}</div>
              </blockquote>
              <div v-else-if="p.kind === 'note'" class="note hand" :class="{ reading: readingIndex === i }">{{ p.text }}</div>
              <p v-else :class="{ first: p.first, reading: readingIndex === i }">{{ p.text }}</p>
            </template>
          </section>

          <!-- hub with the map -->
          <section v-if="node.hub" class="hub q-mt-lg">
            <div class="display hub-title">{{ $t('story.hubTitle') }}</div>
            <div class="text-ink-soft q-mb-md">{{ $t('story.hubHint') }}</div>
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
              <button v-if="game.hubVisited.length >= node.hub.options.length" class="choice exit" :disabled="game.hubVisited.length < node.hub.min" @click="game.exitHub(node.hub.exit); toTop()">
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
              <q-btn v-if="SHOW_DEDICATION" class="btn-paint" color="primary" unelevated icon="cake" :label="$t('story.seeDedication')" :to="{ name: 'dedication' }" />
              <q-btn class="btn-paint" color="secondary" outline icon="collections" :label="$t('story.seeGallery')" :to="{ name: 'gallery' }" />
              <q-btn class="btn-paint" color="secondary" flat icon="restart_alt" :label="$t('story.playAgain')" @click="restart" />
            </div>
          </section>

          <!-- choices -->
          <nav v-else class="choices q-mt-lg">
            <button v-for="(c, i) in node.choices" :key="c.id" class="choice" :class="{ locked: !state(c).ok, dice: !!c.dice }"
              :disabled="!state(c).ok" :title="$q.screen.gt.sm ? $t('story.keyHint', { k: letters[i] }) : undefined" @click="pick(c)">
              <span class="key">{{ letters[i] }}</span>
              <span class="label">
                {{ text.choices?.[c.id] }}
                <span v-if="c.dice" class="meta">
                  <q-icon name="casino" size="16px" />
                  {{ c.dice.who === 'vanda' ? $t('story.checkVanda', { target: c.dice.target }) : $t('story.check', { skill: $t('skills.' + c.dice.skill), target: c.dice.target }) }}
                  · {{ $t('story.bonus', { n: game.diceBonus(c.dice).total }) }}
                  <span class="chance" :class="chanceClass(game.chanceFor(c.dice))">{{ $t('story.chance', { n: game.chanceFor(c.dice) }) }}</span>
                </span>
                <span v-if="!state(c).ok" class="meta needs">
                  <q-icon name="lock" size="15px" /> {{ $t('story.needs') }} {{ reqText(state(c).missing) }}
                </span>
              </span>
              <q-icon name="arrow_forward" class="arrow" />
            </button>
          </nav>

          <div class="page-foot">
            <q-btn v-if="game.canBack" flat dense no-caps rounded icon="undo" color="deep-purple-3" :label="$t('story.stepBack')" @click="stepBack">
              <q-tooltip>{{ $t('story.backHint') }}</q-tooltip>
            </q-btn>
            <span v-else />
            <span class="pg">~ {{ game.s.path.length }} ~</span>
            <span class="saved"><q-icon name="cloud_done" size="15px" /> {{ $t('story.autosaved') }}</span>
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
import { LOCATIONS, ENDINGS, SKILLS, SKILL_ICONS } from 'src/content/structure'
import { drawerOpen } from 'src/composables/ui'
import { SHOW_DEDICATION } from 'src/config'
const openHud = () => { drawerOpen.value = true }
import { onMounted, onBeforeUnmount, watch } from 'vue'
import { speak, stop as stopSpeech, speaking, readingIndex, supported as speechOk, hasVoice } from 'src/composables/speech'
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

// a sentence or two that follow from the choice made on the previous page
const bridgeText = computed(() => {
  const br = game.s.bridge
  return (br && content.value.nodes[br.from]?.after?.[br.choice]) || ''
})

const paragraphs = computed(() => {
  const tx = text.value
  const list = [...(tx.text || [])]
  const add = (v) => [].concat(v).forEach(p => list.push(p))
  if (tx.ifFlag) for (const [f, v] of Object.entries(tx.ifFlag)) if (game.s.flags[f]) add(v)
  if (tx.ifNotFlag) for (const [f, v] of Object.entries(tx.ifNotFlag)) if (!game.s.flags[f]) add(v)
  if (tx.outro) add(tx.outro)
  const out = list.map(p => {
    if (p.startsWith('♪')) return { kind: 'song', lines: p.slice(1).trim().split('\n') }
    if (p.startsWith('✎')) return { kind: 'note', text: p.slice(1).trim() }
    return { kind: 'p', text: p }
  })
  const firstP = out.findIndex(p => p.kind === 'p')
  if (firstP >= 0) out[firstP].first = true
  return out
})

const state = (c) => game.checkReq(c.req)
const { tm, rt } = useI18n()
const tips = computed(() => tm('tips.story').map(m => rt(m)))
const chanceClass = (n) => n >= 70 ? 'hi' : n >= 40 ? 'mid' : 'lo'
function stepBack () {
  game.back()
  toTop()
}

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

// keyboard: A/B/C or 1/2/3 pick a choice
function onKey (e) {
  if (diceOpen.value || e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return
  const k = e.key.toLowerCase()
  const i = '123'.indexOf(k) >= 0 ? '123'.indexOf(k) : 'abc'.indexOf(k)
  if (i < 0 || !node.value.choices) return
  const c = node.value.choices[i]
  if (c && state(c).ok) pick(c)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); stopSpeech() })

// ── reading aloud ──
function toggleRead () {
  if (speaking.value) { stopSpeech(); return }
  if (!hasVoice(locale.value)) $q.notify({ message: t('sound.noVoice'), icon: 'record_voice_over', color: 'grey-9', timeout: 4000 })
  const items = [{ text: text.value.title, index: 't' }]
  if (bridgeText.value) items.push({ text: bridgeText.value, index: 'b' })
  paragraphs.value.forEach((p, i) => items.push({ text: p.kind === 'song' ? p.lines.join('. ') : p.text, index: i }))
  const ch = (node.value.choices || []).map((c, i) => t('sound.choice', { n: i + 1 }) + ' ' + (text.value.choices?.[c.id] || '')).join(' ')
  if (ch) items.push({ text: ch, index: 'c' })
  speak(items, locale.value, meta.speechRate)
}
watch(() => game.nodeId, () => stopSpeech())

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
  margin-top: 8px;
  overflow: hidden;
  &::before {
    content: ''; position: absolute; left: 0; right: 0; top: 0; height: 4px;
    background: linear-gradient(90deg, transparent, var(--accent) 20%, var(--accent-2) 80%, transparent);
    pointer-events: none;
  }
  &::after {
    content: ''; position: absolute; inset: -40% -20% auto auto; width: 60%; height: 70%;
    background: radial-gradient(circle, var(--accent-tint), transparent 70%);
    pointer-events: none;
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

.bridge {
  margin: 20px 0 0; padding: 4px 0 4px 16px;
  font-style: italic; font-size: calc(1.06rem * var(--fs, 1)); line-height: 1.7;
  color: var(--text-soft);
  border-left: 3px solid var(--accent);
  text-wrap: pretty;
}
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
  color: var(--accent-text);
  background: linear-gradient(90deg, rgba(227, 168, 60, .14), transparent);
  border-left: 3px solid var(--ochre);
  border-radius: 0 8px 8px 0;
  .song-icon { position: absolute; left: 18px; top: 18px; font-size: 1.3em; color: var(--gold-text); }
}
.note {
  font-size: 1.5em;
  line-height: 1.3;
  color: var(--note-text);
  background: var(--note-bg);
  background-image: repeating-linear-gradient(transparent 0 1.28em, rgba(47, 47, 56, .12) 1.28em calc(1.28em + 1px));
  padding: 14px 22px;
  margin: 1em 0 1.3em;
  transform: rotate(-.6deg);
  box-shadow: 0 6px 16px rgba(40, 20, 18, .12);
  border-left: 3px solid hsla(var(--ah), 62%, 50%, .35);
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
  -webkit-backdrop-filter: blur(12px) saturate(150%);
  backdrop-filter: blur(12px) saturate(150%);
  border-radius: 14px;
  border: 1px solid var(--glass-border);
  box-shadow: 0 2px 0 rgba(60, 40, 35, .15);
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
  .needs { color: #c62828; }
  .arrow { opacity: .55; transition: opacity .2s, transform .2s; }
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    border-color: var(--accent);
    background: var(--surface-hover);
    box-shadow: 0 0 0 1px var(--accent), 0 10px 30px var(--accent-tint), 0 6px 24px hsla(var(--ah), 62%, 50%, .18);
    .arrow { opacity: 1; transform: translateX(3px); color: var(--accent); }
  }
  &:focus-visible { outline: 3px solid var(--ochre); outline-offset: 2px; }
  &.dice .key { background: linear-gradient(135deg, var(--accent), var(--ochre)); }
  &.locked, &:disabled { cursor: not-allowed; color: var(--text-soft); background: var(--surface-3); border-style: dashed; }
  &.done { color: var(--text-soft); text-decoration: line-through; text-decoration-color: currentColor; text-decoration-thickness: 1px; }
  &.exit .key { background: var(--ochre); color: var(--text); }
}

.hub-title { font-size: 1.7rem; color: var(--accent); }

.ending-badge {
  display: inline-flex; flex-direction: column; align-items: center; gap: 2px;
  padding: 24px 40px;
  color: #fff;
  background: var(--sunset);
  border-radius: 14px;
  box-shadow: var(--shadow-lift);
  .display { font-size: 1.1rem; letter-spacing: .2em; text-transform: uppercase; opacity: .85; }
  .ending-title { font-size: 2.2rem; letter-spacing: .01em; text-transform: none; opacity: 1; color: #ffe1a8; }
}

.page-foot {
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px;
  margin-top: 26px; color: var(--text-soft);
  .pg { font-family: var(--serif-display); opacity: .9; }
  .saved { justify-self: end; font-size: .78rem; opacity: .95; display: inline-flex; align-items: center; gap: 4px; }
  > :first-child { justify-self: start; }
}
.ch-dots { display: inline-flex; gap: 4px; margin-left: 10px; }
.cd { width: 7px; height: 7px; border-radius: 50%; background: var(--line); transition: background .3s; }
.cd.on { background: var(--accent); opacity: .45; }
.cd.now { opacity: 1; transform: scale(1.25); }
.tips {
  padding: 14px 16px; border-radius: 12px;
  background: var(--accent-soft); border: 1px solid var(--line); color: var(--text);
  ul { margin: 4px 0 10px; padding-left: 1.2em; line-height: 1.55; font-size: .95rem; }
  .q-icon { color: var(--accent-text); }
}
.tips-title { font-size: 1.25rem; font-weight: 700; }
.chance {
  margin-left: 6px; padding: 1px 8px; border-radius: 10px; font-style: normal; font-weight: 700; font-size: .72rem;
  &.hi { background: rgba(46, 158, 106, .15); color: #2e9e6a; }
  &.mid { background: rgba(227, 168, 60, .16); color: #d9622b; }
  &.lo { background: hsla(var(--ah), 62%, 50%, .12); color: var(--accent-text); }
}

.status-bar {
  appearance: none; border: 1px solid var(--line); cursor: pointer; font: inherit; color: var(--text);
  display: flex; align-items: center; gap: 12px; width: 100%;
  padding: 8px 14px; margin-bottom: 10px; border-radius: 30px;
  background: var(--surface); box-shadow: var(--shadow-soft);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  backdrop-filter: blur(16px) saturate(150%);
  .sb-ch { font-family: var(--serif-display); font-weight: 700; color: var(--heading); white-space: nowrap; }
  .sb-item { display: inline-flex; align-items: center; gap: 3px; font-weight: 700; font-size: .9rem; }
  .sb-skills { gap: 8px; margin-left: auto; color: var(--text-soft); }
  .sb-skill { display: inline-flex; align-items: center; gap: 1px; font-size: .8rem; }
  .sb-more { color: var(--text-soft); }
}
@media (max-width: 599px) {
  .story-wrap { padding: 8px 0 24px; }
  .status-bar { margin: 0 10px 8px; width: calc(100% - 20px); gap: 10px; padding: 7px 12px; }
  .sb-skills .sb-skill:nth-child(n+4) { display: none; }
  .ch-dots { display: none; }
  .page-foot .saved { font-size: 0; gap: 0; }
  .page-foot .saved .q-icon { font-size: 18px !important; }
  .book-page { padding: 22px 16px 18px; border-radius: 0; border-left: 0; border-right: 0; margin-top: 0; }
  .book-page::before { display: none; }
  .choice { padding: 14px 12px; gap: 12px; }
  .choice .key { width: 34px; height: 34px; }
  .node-title { font-size: calc(1.8rem * var(--fs, 1)); }
  .loc-chip { margin-left: 0; }
  .prose { font-size: calc(1.04rem * var(--fs, 1)); }
}
.read-btn {
  display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px;
  border: 1px solid var(--line); background: transparent; color: var(--text-soft); cursor: pointer;
  font: 600 .82rem var(--sans); min-height: 34px; transition: color .2s, border-color .2s, background .2s;
  &:hover, &:focus-visible { color: var(--accent-text); border-color: var(--accent-text); }
  &.on { color: var(--accent-text); border-color: var(--accent-text); background: hsla(var(--ah), 70%, 55%, .12); }
}
/* the paragraph being read aloud */
.reading { background: hsla(var(--ah), 80%, 60%, .12); box-shadow: -10px 0 0 hsla(var(--ah), 80%, 60%, .12), 10px 0 0 hsla(var(--ah), 80%, 60%, .12); border-radius: 4px; transition: background .3s; }
</style>
