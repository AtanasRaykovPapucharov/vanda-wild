<template>
  <div class="hud q-pa-md">
    <div class="row items-center no-wrap q-mb-md">
      <Medallion who="j" :size="48" />
      <div class="q-mx-sm col">
        <div class="display hud-name">{{ $t('pov.j') }}</div>
        <div class="text-caption text-ink-soft">{{ $t('chapter', { n: node.ch }) }} · {{ $t('chapters.' + node.ch) }}</div>
      </div>
    </div>

    <SkillBar v-for="k in SKILLS" :key="k" :skill="k" compact />

    <q-separator class="q-my-md" />

    <div class="row items-center q-mb-xs">
      <q-icon name="favorite" color="primary" size="20px" class="q-mr-sm" :class="{ beat: bondPulse }" />
      <div class="display hud-label col">{{ $t('hud.bond') }}</div>
      <div class="text-weight-bold text-primary">{{ game.s.bond }}</div>
    </div>
    <div class="bond-track">
      <div class="bond-fill" :style="{ width: game.s.bond + '%' }" />
      <div class="bond-mark" style="left:60%" title="60" />
    </div>
    <div class="row justify-between items-center q-mt-sm">
      <Medallion who="j" :size="26" />
      <svg viewBox="0 0 120 20" class="thread" aria-hidden="true">
        <path :d="threadPath" fill="none" style="stroke: var(--gold)" stroke-width="2" stroke-linecap="round" />
      </svg>
      <Medallion who="v" :size="26" />
    </div>

    <q-separator class="q-my-md" />

    <div class="row items-center q-mb-sm">
      <q-icon name="toll" color="orange-8" size="20px" class="q-mr-sm" />
      <div class="display hud-label col">{{ $t('hud.coins') }}</div>
      <div class="coins row no-wrap">
        <span v-for="i in game.s.coins" :key="i" class="coin" />
        <span v-if="!game.s.coins" class="text-ink-soft">0</span>
      </div>
      <q-tooltip>{{ $t('hud.coinsHint') }}</q-tooltip>
    </div>

    <div class="display hud-label q-mt-md q-mb-xs">
      <q-icon name="backpack" size="18px" class="q-mr-xs text-ochre" />{{ $t('hud.items') }}
    </div>
    <div class="row q-gutter-xs">
      <q-chip v-for="it in game.s.items" :key="it" dense square :icon="ITEMS[it]" class="item-chip">
        {{ $t('items.' + it) }}
      </q-chip>
    </div>

    <div v-if="game.perks.length" class="q-mt-md">
      <div class="display hud-label q-mb-xs"><q-icon name="auto_awesome" size="18px" class="q-mr-xs text-ochre" />{{ $t('progress.perks') }}</div>
      <div class="row q-gutter-xs">
        <q-chip v-for="p in game.perks" :key="p" dense color="accent" text-color="dark" :icon="perkIcon(p)">
          {{ $t(`perks.${p}.name`) }}
          <q-tooltip max-width="240px">{{ $t(`perks.${p}.desc`) }}</q-tooltip>
        </q-chip>
      </div>
    </div>

    <!-- the whole journal (skills, endings, choice tree) sits at the foot of the column -->
    <div class="hud-foot">
      <router-link :to="{ name: 'progress' }" class="hud-progress" active-class="on" @click="closeOnSmall">
        <q-icon name="insights" size="22px" />
        <span class="col">
          <span class="display p-title">{{ $t('nav.progress') }}</span>
          <span class="p-sub">{{ $t('hud.progressHint') }}</span>
        </span>
        <q-icon name="chevron_right" size="20px" />
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useGameStore } from 'stores/game'
import { SKILLS, ITEMS, PERKS, NODES } from 'src/content/structure'
import SkillBar from './SkillBar.vue'
import Medallion from './Medallion.vue'
import { useQuasar } from 'quasar'
import { drawerOpen } from 'src/composables/ui'

const $q = useQuasar()
// on phones and tablets the column slides over the page: close it after the jump
function closeOnSmall () { if ($q.screen.width <= 1023) drawerOpen.value = false }

const game = useGameStore()
const node = computed(() => game.node || NODES.start)
const perkIcon = (id) => PERKS.find(p => p.id === id)?.icon

// the red thread between them grows tighter with love
const threadPath = computed(() => {
  const amp = 8 - (game.s.bond / 100) * 7
  return `M2 10 C 30 ${10 - amp}, 50 ${10 + amp}, 60 10 S 95 ${10 - amp}, 118 10`
})

const bondPulse = ref(false)
watch(() => game.s.bond, () => {
  bondPulse.value = true
  setTimeout(() => { bondPulse.value = false }, 900)
})
</script>

<style scoped lang="scss">
.hud { min-height: 100%; display: flex; flex-direction: column; }
.hud-foot { margin-top: auto; padding-top: 18px; }
.hud-progress {
  display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 14px;
  color: var(--text); text-decoration: none;
  background: rgba(0, 0, 0, .22); border: 1px solid rgba(255, 236, 214, .22);
  transition: background .2s, border-color .2s;
  &:hover, &:focus-visible { background: rgba(0, 0, 0, .32); border-color: rgba(255, 236, 214, .45); }
  &.on { border-color: #ffd27a; box-shadow: inset 0 0 0 1px #ffd27a; }
  .q-icon { color: #ffd27a; }
  .col { display: flex; flex-direction: column; min-width: 0; }
  .p-title { font-size: 1.15rem; font-weight: 700; line-height: 1.2; }
  .p-sub { font: 500 .74rem var(--sans); color: var(--text-soft); }
}
.hud-name { font-size: 1.5rem; color: var(--blue-text); }
.hud-label { font-size: 1.1rem; font-weight: 700; }
.bond-track {
  position: relative; height: 10px; border-radius: 6px;
  background: var(--track); overflow: visible;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, .12);
}
.bond-fill {
  height: 100%; border-radius: 6px;
  background: linear-gradient(90deg, hsl(var(--nh), 35%, 40%), var(--red-deep) 55%, var(--orange));
  transition: width .8s cubic-bezier(.2, .8, .2, 1);
}
.bond-mark { position: absolute; top: -3px; width: 2px; height: 16px; background: var(--ochre); border-radius: 2px; }
.thread { flex: 1; height: 20px; margin: 0 6px; }
.coin {
  width: 16px; height: 16px; border-radius: 50%; margin-left: -4px;
  background: radial-gradient(circle at 35% 30%, #ffe9a8, #e3a83c 55%, #d9622b);
  border: 1px solid #8a5a0e;
  box-shadow: 0 1px 2px rgba(0, 0, 0, .25);
}
.item-chip { background: var(--surface-2); border: 1px solid var(--line); color: var(--text); font-size: .78rem; }
.beat { animation: beat .9s ease; }
@keyframes beat { 0%, 100% { transform: scale(1); } 30% { transform: scale(1.35); } 60% { transform: scale(.95); } }
</style>
