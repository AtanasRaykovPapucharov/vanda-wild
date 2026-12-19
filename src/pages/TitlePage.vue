<template>
  <div class="cover">
    <div class="veil" />
    <div class="gold-scratches cover-gs1" />
    <div class="gold-scratches cover-gs2" />

    <div class="top-bar row justify-end items-center no-wrap q-pa-md">
      <ThemeToggle class="text-white" />
      <LangToggle dark :compact="$q.screen.lt.sm" />
      <SettingsMenu class="text-white" @howto="howTo = true" />
    </div>

    <div class="cover-inner">
      <div class="title-block vw-column">
        <div class="brand-row">
          <VawLogo :size="$q.screen.lt.sm ? 52 : 66" class="cover-logo" />
          <span class="brand-name">Vanda Wild</span>
        </div>
        <h1 ref="titleEl" class="cover-title" :class="{ 'one-line': oneLine }">
          <template v-for="(w, i) in titleWords" :key="i">
            <span :class="{ amp: w === '&' || w === 'и' || w === 'y' }">{{ w }}</span>{{ ' ' }}
          </template>
        </h1>
        <div class="genre-row"><span class="genre">{{ $t('app.subtitleLead') }}</span></div>
        <p class="cover-sub">{{ $t('app.tagline') }}</p>

        <div v-if="hasSave" class="continue-row">
          <q-btn class="btn-paint continue-btn" color="accent" text-color="dark" unelevated no-caps icon="play_arrow" :label="$t('title.continue')" @click="go" />
        </div>
        <div class="actions-row" :class="hasSave ? 'q-mt-md' : 'q-mt-xl'">
          <q-btn flat color="white" icon="help_outline" no-caps class="howto-btn" :label="$t('title.howTo')" @click="howTo = true" />
          <q-btn v-if="SHOW_DEDICATION" flat color="white" icon="cake" no-caps :label="$t('nav.dedication')" :to="{ name: 'dedication' }" />
          <q-btn v-if="hasSave" class="btn-paint start-btn restart" outline color="white" no-caps icon="restart_alt" :label="$t('title.restart')" @click="startNew" />
          <q-btn v-else class="btn-paint big start-btn" color="accent" text-color="dark" unelevated no-caps icon-right="arrow_forward" :label="$t('title.newGame')" @click="startNew" />
        </div>
      </div>

      <div class="collage" aria-hidden="true">
        <div class="card c-left"><img :src="THUMBS.nightBathing" alt="" width="640" height="634" decoding="async"></div>
        <div class="card c-right"><img :src="THUMBS.stGeorge" alt="" width="640" height="804" decoding="async"></div>
        <div class="card c-front"><img :src="THUMBS.redTango" alt="" width="640" height="799" fetchpriority="high" decoding="async"></div>
      </div>
    </div>

    <footer class="cover-foot">
      <HubButton />
    </footer>

    <HowToDialog v-model="howTo" />
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
// small copies of the three paintings on the cover: they show up at once
import nightBathing from 'src/assets/paintings/thumbs/night-bathing.webp'
import stGeorge from 'src/assets/paintings/thumbs/st-george.webp'
import redTango from 'src/assets/paintings/thumbs/red-tango.webp'
const THUMBS = { nightBathing, stGeorge, redTango }
import LangToggle from 'components/LangToggle.vue'
import VawLogo from 'components/VawLogo.vue'
import { SHOW_DEDICATION } from 'src/config'
import ThemeToggle from 'components/ThemeToggle.vue'
import HowToDialog from 'components/HowToDialog.vue'
import HubButton from 'components/HubButton.vue'
import SettingsMenu from 'components/SettingsMenu.vue'

const router = useRouter()
const { t } = useI18n()
const $q = useQuasar()
const game = useGameStore()
const meta = useMetaStore()
const howTo = ref(false)

const hasSave = computed(() => game.s.path.length > 1)
const titleWords = computed(() => t('app.title').split(' '))

// the title always fits the card: Japanese (no spaces, wide glyphs) stays on one line
// and shrinks to the card's width; other languages may wrap on phones as before
const titleEl = ref(null)
const oneLine = computed(() => !/\s/.test(t('app.title').trim()))
function fitTitle () {
  const el = titleEl.value
  if (!el) return
  el.style.fontSize = ''
  if (getComputedStyle(el).whiteSpace !== 'nowrap') return
  // measure the text itself, not the heading's box
  const range = document.createRange()
  range.selectNodeContents(el)
  const room = el.clientWidth * 0.94
  let fs = parseFloat(getComputedStyle(el).fontSize)
  while (range.getBoundingClientRect().width > room && fs > 18) { fs -= 1; el.style.fontSize = fs + 'px' }
}
let ro = null
onMounted(() => {
  nextTick(fitTitle)
  document.fonts?.ready.then(fitTitle)
  if (window.ResizeObserver && titleEl.value) { ro = new ResizeObserver(() => fitTitle()); ro.observe(titleEl.value.parentElement) }
})
onBeforeUnmount(() => ro?.disconnect())
watch(() => t('app.title'), () => nextTick(fitTitle))

function go () {
  router.push({ name: 'story' })
}

function startNew () {
  const begin = () => {
    game.newGame()
    if (!meta.seenIntro) { meta.seenIntro = true }
    go()
  }
  if (hasSave.value) {
    $q.dialog({
      title: t('title.restart'),
      message: t('title.confirmNew'),
      cancel: { label: t('common.cancel'), flat: true },
      ok: { label: t('common.yes'), color: 'primary' }
    }).onOk(begin)
  } else begin()
}
</script>

<style scoped lang="scss">
/* dark night around a card of fire; no browns anywhere */
.cover {
  position: relative; min-height: 100vh; overflow: hidden;
  background: hsl(var(--nh), 45%, 4%); color: #fff3e6;
}
.veil {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 45% 55% at 27% 52%, hsla(calc(var(--ah) - 8), 95%, 48%, .22), transparent 70%),
    radial-gradient(ellipse 50% 45% at 88% 6%, hsla(var(--nh), 70%, 38%, .32), transparent 70%),
    radial-gradient(ellipse 60% 50% at 75% 105%, hsla(var(--nh), 60%, 24%, .45), transparent 70%),
    linear-gradient(180deg, hsl(var(--nh), 45%, 5%), hsl(var(--nh), 50%, 3%));
}
.top-bar { position: relative; z-index: 2; gap: 6px; }
.cover-gs1 { width: 620px; height: 620px; right: -140px; top: -170px; opacity: .55; z-index: 1; }
.cover-gs2 { width: 520px; height: 520px; left: -170px; bottom: -190px; opacity: .4; transform: rotate(180deg); z-index: 1; }

/* Game Book Hub at the bottom of the cover */
.cover-foot { position: relative; z-index: 1; display: flex; justify-content: flex-start; max-width: 1180px; margin: 0 auto; padding: 0 28px 28px; }
@media (max-width: 599px) { .cover-foot { padding: 0 16px 22px; } }
.cover-inner {
  position: relative; z-index: 1;
  max-width: 1180px; margin: 0 auto; padding: 2vh 28px 80px;
  display: grid; grid-template-columns: 1.05fr 1fr; gap: 48px; align-items: center;
  min-height: calc(100vh - 80px);
}

/* the card: the same coloured column as the side drawer (follows mode and hue) */
.title-block {
  position: relative; text-align: center;
  padding: 36px 36px 30px; border-radius: 26px; overflow: hidden;
  border: 1px solid rgba(255, 210, 122, .55);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, .5),
    0 40px 80px rgba(0, 0, 0, .65),
    0 0 140px hsla(var(--ah), 90%, 50%, .35),
    inset 0 1px 0 rgba(255, 240, 210, .45);
  &::after {
    /* a thin gold line along the bottom, like a stroke of Vanda's brush */
    content: ''; position: absolute; left: 8%; right: 8%; bottom: 0; height: 3px; border-radius: 3px;
    background: linear-gradient(90deg, transparent, #ffd27a, transparent);
    opacity: .8;
  }
}
.brand-row { display: flex; align-items: center; justify-content: center; gap: 12px; }
.brand-name {
  font-family: var(--script); font-size: 2.6rem; line-height: 1; color: #ffd27a;
  text-shadow: 0 2px 14px rgba(0, 0, 0, .45); transform: rotate(-3deg) translateY(2px); display: inline-block;
}
.cover-title {
  font-size: clamp(2.8rem, 5vw, 4.6rem); white-space: nowrap; max-width: 100%;
  &.one-line { white-space: nowrap !important; letter-spacing: .02em; }
  font-weight: 700; line-height: .95; color: #fff8ee;
  text-shadow: 0 3px 24px rgba(0, 0, 0, .45);
  margin: 18px 0 14px;
  .amp { font-style: italic; color: #ffd27a; font-weight: 500; }
}
.genre-row { display: flex; justify-content: center; margin: 4px 0 14px; }
.genre {
  font-family: var(--sans); font-weight: 700; font-size: .78rem; letter-spacing: .22em; text-transform: uppercase;
  color: #ffb066; padding: 6px 16px; border-radius: 999px;
  background: rgba(10, 4, 8, .55); border: 1px solid rgba(255, 176, 102, .6);
}
.cover-sub { font-style: italic; font-size: 1.22rem; color: #ffeedd; max-width: 460px; line-height: 1.5; margin: 0 auto; text-shadow: 0 1px 8px rgba(0, 0, 0, .35); }

.continue-row { display: flex; justify-content: center; margin-top: 26px; }
.continue-btn { padding: 8px 34px; font-size: 1.4rem; letter-spacing: .01em; :deep(.q-icon) { font-size: 1.5rem; } }
.actions-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.howto-btn { opacity: .95; }
.start-btn { margin-left: auto; }
.restart { padding: 6px 18px; font-size: 1.12rem; border-radius: 999px; }
.actions-row :deep(.q-btn__content), .continue-row :deep(.q-btn__content) { flex-wrap: nowrap; white-space: nowrap; }
.btn-paint.big { padding: 10px 24px; font-size: 1.25rem; }

/* the paintings: the wedding on top */
.collage { position: relative; height: 560px; }
.card {
  position: absolute; background: #fbf6ee; padding: 10px 10px 28px;
  box-shadow: 0 30px 60px rgba(0, 0, 0, .7);
  transition: transform .6s cubic-bezier(.2, .8, .2, 1);
  img { display: block; width: 100%; height: auto; }
}
.c-left { width: 260px; left: 0; top: 150px; transform: rotate(-9deg); }
.c-right { width: 260px; right: 0; top: 40px; transform: rotate(8deg); }
.c-front { width: 310px; left: 110px; top: 120px; transform: rotate(-2deg); z-index: 2; box-shadow: 0 40px 80px rgba(0, 0, 0, .75), 0 0 90px hsla(var(--ah), 90%, 50%, .25); }
.collage:hover .c-left { transform: rotate(-13deg) translateX(-20px); }
.collage:hover .c-right { transform: rotate(12deg) translateX(20px); }
.collage:hover .c-front { transform: rotate(0) translateY(-10px) scale(1.03); }

@media (max-width: 900px) {
  .cover-inner { grid-template-columns: 1fr; padding-top: 0; gap: 10px; }
  .collage { height: 380px; order: -1; margin: 0 auto; width: 340px; }
  .c-left { width: 160px; top: 70px; }
  .c-right { width: 160px; top: 10px; }
  .c-front { width: 200px; left: 70px; top: 80px; }
}
@media (max-width: 599px) {
  .title-block { padding: 24px 18px 22px; border-radius: 20px; }
  .cover-inner { padding: 0 16px 40px; min-height: auto; }
  .collage { height: 300px; width: 300px; }
  .c-left { width: 130px; top: 60px; }
  .c-right { width: 130px; top: 8px; }
  .c-front { width: 160px; left: 70px; top: 64px; }
  .cover-title { font-size: 2.6rem; margin: 6px 0 8px; white-space: normal; }
  .brand-name { font-size: 2rem; }
  .actions-row { flex-wrap: nowrap; gap: 6px; }
  .howto-btn { padding: 4px 2px; font-size: .84rem; }
  .btn-paint.big.start-btn { padding: 8px 14px; font-size: 1.02rem; :deep(.q-icon) { font-size: 1.1rem; margin-left: 6px; } }
  .restart { padding: 4px 12px; font-size: 1.05rem; }
  .continue-btn { font-size: 1.32rem; }
}
@media (max-width: 400px) {
  /* narrow phones: the two small buttons share the row evenly */
  /* everything stacked, the main button on top, "how to play" last */
  .actions-row { display: flex; flex-direction: column-reverse; align-items: stretch; gap: 6px; }
  .start-btn { margin-left: 0; width: 100%; }
  .howto-btn { align-self: center; }
  .restart { padding: 4px 10px; font-size: .9rem; }
  .btn-paint.big.start-btn { padding: 8px 12px; font-size: .98rem; }
  .continue-btn { width: 100%; }
  .cover-title { font-size: 2.3rem; }
}
/* phone on its side: card and paintings next to each other */
@media (max-height: 520px) and (orientation: landscape) and (min-width: 600px) {
  .cover-inner { grid-template-columns: 1.2fr 1fr; gap: 20px; min-height: auto; padding: 0 20px 24px; }
  .collage { order: 0; height: 300px; width: 100%; }
  .c-left { width: 150px; top: 70px; left: 0; }
  .c-right { width: 150px; top: 10px; right: 0; }
  .c-front { width: 180px; left: 50%; margin-left: -90px; top: 60px; }
  .title-block { padding: 20px 22px 18px; }
  .cover-title { font-size: 2.4rem; margin: 8px 0; }
  .cover-sub { font-size: 1rem; }
  .brand-name { font-size: 1.8rem; }
  .top-bar { padding: 8px 16px; }
  .actions-row { flex-wrap: nowrap; }
  .continue-row { margin-top: 14px; }
}

/* finger-sized buttons in the cover's top bar on phones */
@media (max-width: 599px) {
  .top-bar :deep(.q-btn--round) { min-width: 42px; min-height: 42px; }
  .top-bar :deep(.lang-compact) { min-height: 42px; }
  .howto-btn { min-height: 42px; }
}
</style>
