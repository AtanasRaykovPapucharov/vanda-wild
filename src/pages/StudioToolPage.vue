<template>
  <q-page class="studio-tool">
    <div class="page-wrap">
      <div class="row items-center no-wrap q-mb-md">
        <q-btn flat round icon="arrow_back" :to="{ name: 'studio' }" :aria-label="$t('studio.back')" />
        <div class="q-ml-sm col">
          <div class="script kicker">{{ $t('studio.title') }}</div>
          <h1 class="display tool-title">{{ $t('studio.tools.' + tool) }}</h1>
        </div>
      </div>
      <p class="text-ink-soft q-mb-md">{{ $t('studio.about.' + tool) }}</p>
      <div class="paper-card q-pa-md tool-card">
        <ImageSource v-if="def && !def.noSource" class="q-mb-md" />
        <component :is="COMPONENTS[tool]" />
      </div>
      <!-- other tools -->
      <div class="others q-mt-lg">
        <router-link v-for="tl in TOOLS.filter(x => x.id !== tool)" :key="tl.id" :to="{ name: 'studio-tool', params: { tool: tl.id } }" class="other">
          <q-icon :name="tl.icon" size="18px" /> {{ $t('studio.tools.' + tl.id) }}
        </router-link>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, defineAsyncComponent } from 'vue'
import { STUDIO_TOOLS as TOOLS } from 'src/content/studioTools'
import ImageSource from 'components/studio/ImageSource.vue'

const props = defineProps({ tool: String })
const COMPONENTS = {
  mixer: defineAsyncComponent(() => import('components/studio/ToolMixer.vue')),
  palette: defineAsyncComponent(() => import('components/studio/ToolPalette.vue')),
  values: defineAsyncComponent(() => import('components/studio/ToolValues.vue')),
  grid: defineAsyncComponent(() => import('components/studio/ToolGrid.vue')),
  perspective: defineAsyncComponent(() => import('components/studio/ToolPerspective.vue')),
  proportions: defineAsyncComponent(() => import('components/studio/ToolProportions.vue')),
  portfolio: defineAsyncComponent(() => import('components/studio/Portfolio.vue'))
}
const def = computed(() => TOOLS.find(x => x.id === props.tool))
</script>

<style scoped lang="scss">
.kicker { font-size: 1.2rem; color: var(--gold-text); line-height: 1; }
.tool-title { font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 700; margin: 0; line-height: 1.05; }
.others { display: flex; flex-wrap: wrap; gap: 8px; }
.other { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--line); color: var(--text-soft); text-decoration: none; font: 600 .82rem var(--sans);
  &:hover, &:focus-visible { color: var(--accent-text); border-color: var(--accent-text); } }
@media (max-width: 599px) { .tool-card { padding: 12px !important; } }
</style>
