<template>
  <div class="cover">
    <div class="backdrop" :style="{ backgroundImage: `url(${bg})` }" />
    <div class="veil" />
    <AuroraBg class="cover-aurora" />
    <div class="gold-scratches cover-gs1" />
    <div class="gold-scratches cover-gs2" />

    <div class="top-bar row justify-end q-pa-md">
      <ThemeToggle class="text-white q-mr-sm" />
      <LangToggle dark />
    </div>

    <div class="cover-inner">
      <div class="title-block">
        <div class="brand-row">
          <VawLogo :size="$q.screen.lt.sm ? 52 : 66" class="cover-logo" />
          <span class="brand-name">Vanda Wild</span>
        </div>
        <h1 class="cover-title">
          <template v-for="(w, i) in titleWords" :key="i">
            <span :class="{ amp: w === '&' || w === 'и' || w === 'y' }">{{ w }}</span>{{ ' ' }}
          </template>
        </h1>
        <div class="genre-row"><span class="genre">{{ $t('app.subtitleLead') }}</span></div>
        <p class="cover-sub">{{ $t('app.tagline') }}</p>

        <q-btn v-if="hasSave" class="btn-paint big full-width q-mt-lg" color="accent" text-color="dark" unelevated no-caps icon="auto_stories" @click="go">
          <div class="column items-start q-ml-sm">
            <span>{{ $t('title.continue') }}</span>
            <span class="small">{{ $t('title.continueAt', { ch: game.node.ch, pct: game.progress.percent }) }}</span>
          </div>
        </q-btn>
        <div class="actions-row" :class="{ 'q-mt-xl': !hasSave, 'q-mt-md': hasSave }">
          <q-btn flat color="white" icon="help_outline" no-caps class="howto-btn" :label="$t('title.howTo')" @click="howTo = true" />
          <q-btn v-if="SHOW_DEDICATION" flat color="white" icon="cake" no-caps :label="$t('nav.dedication')" :to="{ name: 'dedication' }" />
          <q-btn class="btn-paint big start-btn" color="primary" text-color="white" :outline="hasSave" unelevated no-caps icon-right="arrow_forward" :label="$t('title.newGame')" @click="startNew" />
        </div>
      </div>

      <div class="collage" aria-hidden="true">
        <div class="card c1"><img :src="paintingById['night-bathing'].src" alt=""></div>
        <div class="card c2"><img :src="paintingById['red-tango'].src" alt=""></div>
        <div class="card c3"><img :src="paintingById['st-george'].src" alt=""></div>
      </div>
    </div>


    <HowToDialog v-model="howTo" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { paintingById } from 'src/content/structure'
import LangToggle from 'components/LangToggle.vue'
import VawLogo from 'components/VawLogo.vue'
import { SHOW_DEDICATION } from 'src/config'
import AuroraBg from 'components/AuroraBg.vue'
import ThemeToggle from 'components/ThemeToggle.vue'
import HowToDialog from 'components/HowToDialog.vue'

const router = useRouter()
const { t } = useI18n()
const $q = useQuasar()
const game = useGameStore()
const meta = useMetaStore()
const howTo = ref(false)
const bg = paintingById['st-george'].src

const hasSave = computed(() => game.s.path.length > 1)
const titleWords = computed(() => t('app.title').split(' '))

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
      title: t('title.newGame'),
      message: t('title.confirmNew'),
      cancel: { label: t('common.cancel'), flat: true },
      ok: { label: t('common.yes'), color: 'primary' }
    }).onOk(begin)
  } else begin()
}
</script>

<style scoped lang="scss">
.cover {
  position: relative; min-height: 100vh; overflow: hidden;
  background: hsl(var(--nh), 40%, 6%); color: #fbeedd;
}
.backdrop {
  position: absolute; inset: -40px;
  background-size: cover; background-position: center;
  filter: blur(26px) saturate(1.3);
  opacity: .55; transform: scale(1.1);
}
.veil {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse at 12% 18%, hsla(var(--ah), 62%, 50%, .55), transparent 55%),
    radial-gradient(ellipse at 70% 115%, rgba(232, 135, 58, .45), transparent 55%),
    linear-gradient(180deg, hsla(var(--nh), 40%, 5%, .5), hsla(var(--nh), 40%, 4%, .84));
}
.top-bar { position: relative; z-index: 2; }
.cover-aurora { position: absolute; opacity: .5; mix-blend-mode: screen; }
.cover-gs1 { width: 620px; height: 620px; right: -120px; top: -160px; opacity: .8; z-index: 1; }
.cover-gs2 { width: 520px; height: 520px; left: -160px; bottom: -180px; opacity: .55; transform: rotate(180deg); z-index: 1; }
.title-block { position: relative; padding: 34px 34px 30px; border-radius: 24px; background: linear-gradient(160deg, hsla(var(--ah), 54%, 50%, .22), rgba(12, 8, 7, .45)); border: 1px solid rgba(227, 168, 60, .22); -webkit-backdrop-filter: blur(16px) saturate(150%); backdrop-filter: blur(16px) saturate(150%); box-shadow: 0 30px 60px rgba(0, 0, 0, .35), inset 0 1px 0 rgba(255, 255, 255, .10); }
.cover-inner {
  position: relative; z-index: 1;
  max-width: 1180px; margin: 0 auto; padding: 2vh 28px 80px;
  display: grid; grid-template-columns: 1.05fr 1fr; gap: 40px; align-items: center;
  min-height: calc(100vh - 80px);
}
.kicker { font-size: 1.5rem; color: #ffd2b8; line-height: 1.2; .q-icon { vertical-align: -2px; } }
.cover-title {
  font-size: clamp(2.8rem, 5vw, 4.6rem); white-space: nowrap;
  font-weight: 700; line-height: .95; color: #fff6e6;
  text-shadow: 0 4px 30px rgba(0, 0, 0, .45);
  margin: 18px 0 14px;
  .amp { font-style: italic; color: #e3a83c; font-weight: 500; }
}
.cover-sub { font-style: italic; font-size: 1.22rem; opacity: .9; max-width: 460px; line-height: 1.5; }
.title-block { text-align: center; }
.brand-row { display: flex; align-items: center; justify-content: center; gap: 12px; }
.brand-name {
  font-family: var(--script); font-size: 2.6rem; line-height: 1; color: var(--red-hi);
  text-shadow: 0 0 20px hsla(var(--ah), 68%, 55%, .45); transform: rotate(-3deg) translateY(2px); display: inline-block;
}
.genre-row { display: flex; justify-content: center; margin: 4px 0 14px; }
.genre {
  font-family: var(--sans); font-weight: 600; font-size: .78rem; letter-spacing: .22em; text-transform: uppercase;
  color: #f08a3c; padding: 6px 16px; border-radius: 999px;
  background: rgba(240, 138, 60, .12); border: 1px solid rgba(240, 138, 60, .45);
}
.cover-sub { margin: 0 auto; }
.actions-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.howto-btn { opacity: .9; }
.start-btn { margin-left: auto; }
.actions-row :deep(.q-btn__content) { flex-wrap: nowrap; white-space: nowrap; }

.btn-paint.big { padding: 10px 22px; font-size: 1.25rem; justify-content: flex-start; }
.btn-paint .small { font-family: var(--serif-body); font-weight: 400; font-size: .78rem; opacity: .8; }

.collage { position: relative; height: 560px; }
.card {
  position: absolute; background: #f7f1e6; padding: 10px 10px 28px;
  box-shadow: 0 30px 60px rgba(0, 0, 0, .55);
  transition: transform .6s cubic-bezier(.2, .8, .2, 1);
  img { display: block; width: 100%; }
}
.c1 { width: 300px; left: 0; top: 120px; transform: rotate(-9deg); }
.c2 { width: 250px; right: 10px; top: 30px; transform: rotate(7deg); }
.c3 { width: 300px; left: 120px; top: 170px; transform: rotate(-1deg); z-index: 2; }
.collage:hover .c1 { transform: rotate(-13deg) translateX(-20px); }
.collage:hover .c2 { transform: rotate(11deg) translateX(20px); }
.collage:hover .c3 { transform: rotate(0) translateY(-10px) scale(1.03); }
.signature {
  position: absolute; right: 30px; bottom: 18px; z-index: 1;
  font-size: 2.6rem; color: rgba(255, 210, 160, .55); transform: rotate(-6deg);
}
.howto { max-width: 560px; line-height: 1.6; }

@media (max-width: 599px) {
  .title-block { padding: 22px 18px; border-radius: 18px; }
  .cover-inner { padding: 0 18px 40px; gap: 6px; min-height: auto; }
  .collage { height: 300px !important; width: 300px !important; }
  .c1 { width: 150px !important; top: 50px !important; }
  .c2 { width: 130px !important; top: 6px !important; }
  .c3 { width: 150px !important; left: 75px !important; top: 58px !important; }
  .cover-title { font-size: 2.6rem; margin: 6px 0 8px; white-space: normal; }
  .brand-name { font-size: 2rem; }
  .actions-row { flex-wrap: nowrap; gap: 6px; }
  .howto-btn { padding: 4px 2px; font-size: .84rem; }
  .btn-paint.big.start-btn { padding: 8px 12px; font-size: 1.02rem; :deep(.q-icon) { font-size: 1.1rem; margin-left: 6px; } }
  .btn-paint.big { justify-content: center; }
  .kicker { font-size: 1.25rem; }
  .signature { display: none; }
}
@media (max-width: 900px) {
  .cover-inner { grid-template-columns: 1fr; padding-top: 0; }
  .collage { height: 360px; order: -1; margin: 0 auto; width: 340px; }
  .c1 { width: 180px; top: 60px; }
  .c2 { width: 160px; top: 10px; }
  .c3 { width: 190px; left: 80px; top: 100px; }
}
</style>
