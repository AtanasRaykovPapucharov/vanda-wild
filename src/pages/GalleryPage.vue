<template>
  <q-page class="gallery-page">
    <div class="wall">
      <div class="page-wrap">
        <header class="text-center q-mb-xl">
          <div class="poster-kicker">Vanda Wild</div>
          <h2 class="poster-title">{{ $t('gallery.title') }}</h2>
          <div class="poster-sub">{{ $t('gallery.subtitle') }}</div>
          <q-chip class="q-mt-md" color="accent" text-color="dark" icon="collections">{{ $t('gallery.discovered', { n: found.length, total: PAINTINGS.length }) }}</q-chip>
        </header>

        <div class="hang">
          <div v-for="(p, i) in PAINTINGS" :key="p.id" class="slot" :class="['s' + (i % 4), { star: p.star }]">
            <div class="spot" />
            <template v-if="found.includes(p.id)">
              <PaintingFrame :id="p.id" :caption="false" />
              <div class="plaque">
                <div class="display pt">{{ content.paintings[p.id].title }}</div>
                <div class="pm">{{ content.paintings[p.id].medium }}</div>
                <div v-if="p.star" class="pstar"><q-icon name="star" size="14px" /> {{ $t('gallery.star') }}</div>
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

        <div v-if="found.length" class="statement paper-card q-pa-lg q-mt-xl">
          <div class="display st-h">{{ $t('gallery.vandaSays') }}</div>
          <p class="hand st-text">{{ content.exhibitionStatement }}</p>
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

const game = useGameStore()
const c = useContent()
const content = computed(() => c.value)
const found = computed(() => game.s.paintings)
</script>

<style scoped lang="scss">
.gallery-page { background: hsl(var(--nh), 45%, 4%); }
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
</style>
