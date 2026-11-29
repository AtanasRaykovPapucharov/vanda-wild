<template>
  <div class="cover">
    <div class="backdrop" :style="{ backgroundImage: `url(${bg})` }" />
    <div class="veil" />

    <div class="top-bar row justify-end q-pa-md">
      <LangToggle dark />
    </div>

    <div class="cover-inner">
      <div class="title-block">
        <div class="kicker hand">{{ $t('app.gift') }} <q-icon name="favorite" size="18px" /></div>
        <h1 class="cover-title">
          <template v-for="(w, i) in titleWords" :key="i">
            <span :class="{ amp: w === '&' || w === 'и' || w === 'y' }">{{ w }}</span>{{ ' ' }}
          </template>
        </h1>
        <div class="cover-alt hand">{{ $t('app.titleAlt') }}</div>
        <div class="cover-sub">{{ $t('app.subtitle') }}</div>

        <div class="actions column q-gutter-sm q-mt-xl">
          <q-btn v-if="hasSave" class="btn-paint big" color="accent" text-color="dark" unelevated icon="auto_stories" @click="go">
            <div class="column items-start q-ml-sm">
              <span>{{ $t('title.continue') }}</span>
              <span class="small">{{ $t('title.continueAt', { ch: game.node.ch, pct: game.progress.percent }) }}</span>
            </div>
          </q-btn>
          <q-btn class="btn-paint big" :color="hasSave ? 'white' : 'accent'" :text-color="hasSave ? 'white' : 'dark'" :outline="hasSave" :unelevated="!hasSave" icon="brush" :label="$t('title.newGame')" @click="startNew" />
          <div class="row q-gutter-sm">
            <q-btn flat color="white" icon="help_outline" no-caps :label="$t('title.howTo')" @click="howTo = true" />
            <q-btn flat color="white" icon="cake" no-caps :label="$t('nav.dedication')" :to="{ name: 'dedication' }" />
          </div>
        </div>
      </div>

      <div class="collage" aria-hidden="true">
        <div class="card c1"><img :src="paintingById['night-bathing'].src" alt=""></div>
        <div class="card c2"><img :src="paintingById['red-tango'].src" alt=""></div>
        <div class="card c3"><img :src="paintingById['st-george'].src" alt=""></div>
      </div>
    </div>

    <div class="signature hand">Vanda Wild</div>

    <q-dialog v-model="howTo">
      <q-card class="paper-card howto">
        <q-card-section>
          <div class="display text-h4 text-red q-mb-md">{{ $t('title.howTo') }}</div>
          <p v-for="(p, i) in howToText" :key="i" class="row no-wrap">
            <q-icon :name="howIcons[i]" color="primary" size="22px" class="q-mr-md q-mt-xs" />
            <span>{{ p }}</span>
          </p>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat color="primary" :label="$t('common.ok')" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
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

const router = useRouter()
const { t, tm, rt } = useI18n()
const $q = useQuasar()
const game = useGameStore()
const meta = useMetaStore()
const howTo = ref(false)
const bg = paintingById['st-george'].src

const hasSave = computed(() => game.s.path.length > 1)
const titleWords = computed(() => t('app.title').split(' '))
const howToText = computed(() => tm('title.howToText').map(m => rt(m)))
const howIcons = ['record_voice_over', 'casino', 'toll', 'school', 'favorite']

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
  background: #2a0b09; color: #fbeedd;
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
    radial-gradient(ellipse at 15% 30%, rgba(125, 26, 20, .75), transparent 60%),
    radial-gradient(ellipse at 90% 90%, rgba(16, 33, 63, .9), transparent 60%),
    linear-gradient(180deg, rgba(20, 8, 8, .35), rgba(20, 8, 8, .7));
}
.top-bar { position: relative; z-index: 2; }
.cover-inner {
  position: relative; z-index: 1;
  max-width: 1180px; margin: 0 auto; padding: 2vh 28px 80px;
  display: grid; grid-template-columns: 1.05fr 1fr; gap: 40px; align-items: center;
  min-height: calc(100vh - 80px);
}
.kicker { font-size: 1.5rem; color: #ffcf8a; line-height: 1.2; .q-icon { vertical-align: -2px; } }
.cover-title {
  font-size: clamp(3rem, 7vw, 5.6rem);
  font-weight: 700; line-height: .95; color: #fff6e6;
  text-shadow: 0 4px 30px rgba(0, 0, 0, .45);
  margin: 10px 0 16px;
  .amp { font-style: italic; color: #e1a33b; font-weight: 500; }
}
.cover-alt { font-size: 2.2rem; color: #e1a33b; margin: -6px 0 14px; transform: rotate(-2deg); display: inline-block; }
.cover-sub { font-style: italic; font-size: 1.2rem; opacity: .85; max-width: 460px; }
.actions { max-width: 380px; }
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

@media (max-width: 900px) {
  .cover-inner { grid-template-columns: 1fr; padding-top: 0; }
  .collage { height: 360px; order: -1; margin: 0 auto; width: 340px; }
  .c1 { width: 180px; top: 60px; }
  .c2 { width: 160px; top: 10px; }
  .c3 { width: 190px; left: 80px; top: 100px; }
}
</style>
