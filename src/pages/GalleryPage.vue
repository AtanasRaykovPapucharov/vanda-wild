<template>
  <q-page class="gallery-page">
    <div class="wall">
      <div class="page-wrap">
        <header class="text-center q-mb-xl">
          <div class="poster-kicker">Vanda Wild</div>
          <h2 class="poster-title">{{ $t('gallery.title') }}</h2>
          <div class="poster-sub">{{ $t('gallery.subtitle') }}</div>
          <q-chip class="q-mt-md" color="accent" text-color="dark" icon="collections">{{ $t('gallery.discovered', { n: found.length, total: PAINTINGS.length }) }}</q-chip>
          <!-- the wall, or the same paintings as postcards signed by Vanda -->
          <div v-if="POSTCARDS.enabled" class="view-switch q-mt-md" role="tablist">
            <button type="button" role="tab" :aria-selected="view === 'wall'" :class="{ on: view === 'wall' }" @click="setView('wall')">
              <q-icon name="museum" size="18px" /> {{ $t('gallery.wall') }}
            </button>
            <button type="button" role="tab" :aria-selected="view === 'cards'" :class="{ on: view === 'cards' }" @click="setView('cards')">
              <q-icon name="local_post_office" size="18px" /> {{ $t('postcard.cards') }}
            </button>
          </div>
        </header>

        <!-- postcards: every painting of the exhibition -->
        <section v-if="view === 'cards'" class="cards">
          <p class="cards-lead">{{ $t('postcard.lead') }}<span v-if="POSTCARDS.price"> {{ $t('postcard.price', { price: POSTCARDS.price }) }}</span></p>
          <div class="cards-grid">
            <button v-for="(p, i) in PAINTINGS" :key="p.id" type="button" class="pcard" :style="{ '--r': ((i % 3) - 1) * 1.6 + 'deg' }" @click="postcardFor = p.id">
              <span class="pcard-img"><img :src="p.src" :alt="content.paintings[p.id].title" loading="lazy"></span>
              <span class="pcard-title">{{ content.paintings[p.id].title }}</span>
              <span class="pcard-add" :class="{ inbag: profile.inCart(p.id) }">
                <q-icon :name="profile.inCart(p.id) ? 'mark_email_read' : 'add'" size="16px" />
                {{ profile.inCart(p.id) ? $t('postcard.added') : $t('postcard.short') }}
              </span>
            </button>
          </div>
          <div class="text-center q-mt-xl">
            <q-btn unelevated rounded no-caps color="accent" text-color="dark" icon="local_post_office" :label="$t('postcard.bagN', { n: profile.cartCount })" @click="bagOpen = true" />
          </div>
        </section>

        <div v-else class="hang">
          <div v-for="(p, i) in PAINTINGS" :key="p.id" class="slot" :class="['s' + (i % 4), { star: p.star }]">
            <div class="spot" />
            <template v-if="found.includes(p.id)">
              <PaintingFrame :id="p.id" :caption="false" postcard />
              <div class="plaque">
                <div class="display pt">{{ content.paintings[p.id].title }}</div>
                <div class="pm">{{ content.paintings[p.id].medium }}</div>
                <div v-if="p.star" class="pstar"><q-icon name="star" size="14px" /> {{ $t('gallery.star') }}</div>
                <button v-if="POSTCARDS.enabled" type="button" class="pc-btn" :class="{ inbag: profile.inCart(p.id) }" @click="postcardFor = p.id">
                  <q-icon :name="profile.inCart(p.id) ? 'mark_email_read' : 'local_post_office'" size="15px" /> {{ $t('postcard.short') }}
                </button>
              </div>
            </template>
            <template v-else>
              <div class="cloth">
                <q-icon name="help_outline" size="40px" />
              </div>
              <div class="plaque">
                <div class="display pt">{{ $t('gallery.hidden') }}</div>
                <div class="pm">{{ $t('gallery.hiddenHint') }}</div>
              </div>
            </template>
          </div>
        </div>

        <div v-if="found.length && view === 'wall'" class="statement paper-card q-pa-lg q-mt-xl">
          <div class="display st-h">{{ $t('gallery.vandaSays') }}</div>
          <p class="hand st-text">{{ content.exhibitionStatement }}</p>
        </div>

        <!-- postcards: one quiet line at the end of the wall -->
        <div v-if="POSTCARDS.enabled && view === 'wall'" class="pc-teaser q-mt-xl">
          <q-icon name="local_post_office" size="22px" />
          <span>{{ $t('postcard.teaser') }}</span>
          <q-btn flat dense no-caps color="amber-3" :label="$t('postcard.teaserBtn')" @click="setView('cards')" />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore } from 'stores/game'
import { useContent } from 'src/content'
import { PAINTINGS } from 'src/content/structure'
import PaintingFrame from 'components/PaintingFrame.vue'
import { useProfileStore } from 'stores/profile'
import { useRoute, useRouter } from 'vue-router'
import { postcardFor, bagOpen } from 'src/composables/ui'
import { POSTCARDS } from 'src/config'

const game = useGameStore()
const c = useContent()
const content = computed(() => c.value)
const found = computed(() => game.s.paintings)
const profile = useProfileStore()
const route = useRoute()
const router = useRouter()
const view = computed(() => (POSTCARDS.enabled && route.query.view === 'cards') ? 'cards' : 'wall')
const setView = (v) => router.replace({ query: v === 'cards' ? { view: 'cards' } : {} })
</script>

<style scoped lang="scss">
.gallery-page { background: hsl(var(--nh), 45%, 4%); overflow-x: clip; }
.wall { overflow-x: clip; }
.wall {
  min-height: 100%;
  padding: 10px 0 60px;
  background:
    radial-gradient(ellipse at 50% 0%, hsla(var(--ah), 90%, 55%, .2), transparent 55%),
    var(--noise),
    linear-gradient(180deg, hsl(var(--nh), 40%, 9%), hsl(var(--nh), 45%, 4%));
  color: #f6e6cf;
}
.poster-kicker { font-family: var(--hand); font-size: 2rem; color: #ffd2b8; }
.poster-title { font-size: clamp(2.6rem, 6vw, 4.4rem); color: #fff2dc; font-weight: 700; }
.poster-sub { font-style: italic; opacity: .8; }
.view-switch {
  display: inline-flex; padding: 4px; gap: 4px; border-radius: 999px;
  background: rgba(255, 240, 220, .08); border: 1px solid rgba(255, 210, 122, .28);
  button {
    display: inline-flex; align-items: center; gap: 6px; padding: 7px 16px; border: 0; border-radius: 999px;
    background: transparent; color: #f6e6cf; font: 600 .85rem var(--sans); cursor: pointer; transition: background .2s, color .2s;
    &.on { background: #e3a83c; color: #24160a; }
    &:not(.on):hover { background: rgba(255, 240, 220, .1); }
  }
}
.cards-lead { text-align: center; color: #f6e6cf; font-style: italic; max-width: 560px; margin: 0 auto 30px; }
.cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 34px 26px; }
@media (max-width: 599px) { .cards-grid { grid-template-columns: 1fr 1fr; gap: 26px 16px; } .pcard-title { font-size: .95rem; } }
.pcard {
  display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 0; border: 0; background: none; cursor: pointer; color: #f6e6cf;
  transform: rotate(var(--r)); transition: transform .3s cubic-bezier(.2, .8, .2, 1);
  &:hover, &:focus-visible { transform: rotate(0) translateY(-6px); .pcard-img { box-shadow: 0 22px 44px rgba(0, 0, 0, .6), 0 0 40px hsla(var(--ah), 85%, 55%, .25); } }
}
.pcard-img {
  display: block; width: 100%; aspect-ratio: 2 / 3; padding: 9px; background: #fbf6ec; border-radius: 4px;
  box-shadow: 0 14px 30px rgba(0, 0, 0, .55); transition: box-shadow .3s;
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
}
.pcard-title { font-family: var(--serif-display); font-weight: 700; font-size: 1.05rem; line-height: 1.15; text-align: center; }
.pcard-add {
  display: inline-flex; align-items: center; gap: 4px; padding: 4px 12px; border-radius: 999px;
  font: 600 .72rem var(--sans); letter-spacing: .06em; text-transform: uppercase;
  border: 1px solid rgba(255, 210, 122, .45); color: #ffd27a;
  &.inbag { border-color: rgba(127, 223, 166, .5); color: #9be8b9; }
}
.pc-btn {
  margin-top: 8px; display: inline-flex; align-items: center; gap: 5px;
  font: 600 .72rem var(--sans); letter-spacing: .06em; text-transform: uppercase;
  color: #7a2c3a; background: transparent; border: 1px solid rgba(122, 44, 58, .4); border-radius: 999px;
  padding: 4px 10px; cursor: pointer; transition: background .2s, color .2s;
  &:hover, &:focus-visible { background: #7a2c3a; color: #fff4e4; }
  &.inbag { color: #1d6a43; border-color: rgba(29, 106, 67, .45); }
}
.pc-teaser {
  display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
  color: #f6e6cf; opacity: .9; font-style: italic; text-align: center;
}

.hang {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 54px 40px;
  align-items: start;
}
.slot { position: relative; text-align: center; padding-top: 16px; }
.slot.s1 { margin-top: 40px; }
.slot.s3 { margin-top: 24px; }
.slot.star { grid-column: span 1; }
.spot {
  position: absolute; left: 50%; top: -30px; width: 140%; height: 120%; transform: translateX(-50%);
  background: radial-gradient(ellipse at 50% 0%, rgba(255, 244, 220, .16), transparent 60%);
  pointer-events: none;
}
.slot :deep(.frame) { max-width: 100%; }
.plaque {
  display: inline-block; margin-top: 16px; padding: 8px 14px; min-width: 70%;
  background: #f4ead8; color: #2b2220; border-radius: 2px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, .35);
  .pt { font-size: 1.1rem; font-weight: 700; line-height: 1.15; }
  .pm { font-size: .75rem; font-style: italic; color: #6b5a50; }
  .pstar { font-size: .75rem; color: var(--accent-text); font-weight: 700; margin-top: 2px; }
}
.cloth {
  aspect-ratio: 4 / 5; border-radius: 3px;
  background:
    repeating-linear-gradient(100deg, rgba(255, 255, 255, .05) 0 6px, transparent 6px 22px),
    linear-gradient(160deg, var(--drawer-top, #7a2e1a), var(--drawer-bot, #3a140b) 75%);
  display: grid; place-items: center; color: rgba(255, 222, 165, .85);
  box-shadow: 0 18px 30px rgba(0, 0, 0, .45);
  clip-path: polygon(0 4%, 12% 0, 30% 3%, 50% 0, 72% 3%, 88% 0, 100% 4%, 98% 100%, 2% 100%);
}
.statement { color: var(--text); max-width: 760px; margin-left: auto; margin-right: auto; transform: rotate(-.5deg); }
.st-h { font-size: 1.6rem; color: var(--accent-text); }
.st-text { font-size: 1.6rem; line-height: 1.3; margin: 8px 0 0; }

/* a finger-sized postcard button */
.pc-btn { min-height: 38px; padding-left: 14px; padding-right: 14px; }
</style>
