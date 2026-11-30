<template>
  <q-page class="page-wrap">
    <h2 class="page-title q-mb-md"><span class="brush-underline">{{ $t('map.title') }}</span>
      <span class="sub">{{ content.mapIntro }}</span>
    </h2>

    <MapView :visited="game.s.locations" :current="game.node.loc" selectable
      :options="game.node.hub ? hubLocs : []" :done="game.hubVisited" @select="onSelect" />

    <div class="row items-center q-gutter-md q-mt-sm text-caption text-ink-soft">
      <span class="row items-center"><span class="lg-dot known" /> {{ $t('map.legendVisited') }}</span>
      <span class="row items-center"><span class="lg-dot" /> {{ $t('map.legendUnknown') }}</span>
      <span class="row items-center"><span class="lg-dot here" /> {{ $t('map.youAreHere') }}</span>
    </div>

    <div class="row q-col-gutter-md q-mt-md">
      <div v-for="l in LOCATIONS" :key="l.id" class="col-12 col-sm-6 col-md-4">
        <div class="paper-card loc-card q-pa-md" :class="{ unknown: !known(l.id), sel: sel === l.id }" @click="sel = l.id">
          <div class="row items-center no-wrap">
            <q-avatar :color="known(l.id) ? 'primary' : 'deep-purple-2'" :text-color="known(l.id) ? 'white' : 'deep-purple-5'" size="38px" :icon="known(l.id) ? l.icon : 'help'" />
            <div class="q-ml-md col">
              <div class="display loc-name">{{ known(l.id) ? content.locations[l.id].name : $t('map.unknown') }}</div>
              <q-badge v-if="game.node.loc === l.id" color="accent" text-color="dark" :label="$t('map.youAreHere')" />
            </div>
          </div>
          <p v-if="known(l.id)" class="q-mt-sm q-mb-none desc">{{ content.locations[l.id].desc }}</p>
          <p v-else class="q-mt-sm q-mb-none desc text-ink-soft"><i>…</i></p>
          <q-btn v-if="isHubOption(l.id)" class="q-mt-sm" color="secondary" unelevated rounded no-caps icon="directions_walk" :label="$t('map.go')" @click.stop="goHub(l.id)" />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from 'stores/game'
import { useContent } from 'src/content'
import { LOCATIONS } from 'src/content/structure'
import MapView from 'components/MapView.vue'

const game = useGameStore()
const router = useRouter()
const c = useContent()
const content = computed(() => c.value)
const sel = ref(null)
const known = (id) => game.s.locations.includes(id)
const hubLocs = computed(() => game.node.hub?.options.map(o => o.loc) || [])
const isHubOption = (id) => hubLocs.value.includes(id) && !game.hubVisited.includes(id)

function onSelect (id) {
  if (isHubOption(id)) return goHub(id)
  sel.value = id
}
function goHub (id) {
  const o = game.node.hub.options.find(x => x.loc === id)
  game.hubGo(o)
  router.push({ name: 'story' })
}
</script>

<style scoped lang="scss">
.loc-card { height: 100%; cursor: pointer; transition: transform .2s, box-shadow .2s; }
.loc-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-lift); }
.loc-card.sel { outline: 2px solid var(--ochre); }
.loc-card.unknown { border-style: dashed; color: var(--text-soft); .loc-name { color: var(--text-soft); } }
.loc-name { font-size: 1.3rem; font-weight: 700; }
.desc { line-height: 1.55; font-size: .95rem; }
.lg-dot { width: 14px; height: 14px; border-radius: 50%; display: inline-block; margin-right: 6px; border: 2px dashed #a493c2; background: #efe8f7; }
.lg-dot.known { background: var(--red); border: 2px solid #fbf6ec; }
.lg-dot.here { background: transparent; border: 3px solid #e3a83c; }
</style>
