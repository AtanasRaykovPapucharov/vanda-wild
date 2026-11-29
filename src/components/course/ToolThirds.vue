<template>
  <div class="tool">
    <div class="row q-gutter-xs q-mb-sm">
      <q-chip v-for="p in PAINTINGS" :key="p.id" clickable dense :outline="pick !== p.id" color="primary" :text-color="pick === p.id ? 'white' : 'primary'" @click="pick = p.id">{{ content.paintings[p.id].title }}</q-chip>
    </div>
    <div class="wrap">
      <img :src="paintingById[pick].src" alt="">
      <svg viewBox="0 0 300 300" preserveAspectRatio="none" class="ov">
        <g v-if="grid" stroke="#fff" stroke-width="1.2" vector-effect="non-scaling-stroke" opacity=".9">
          <line x1="100" y1="0" x2="100" y2="300" /><line x1="200" y1="0" x2="200" y2="300" />
          <line x1="0" y1="100" x2="300" y2="100" /><line x1="0" y1="200" x2="300" y2="200" />
        </g>
        <g v-if="diag" stroke="#ffcf4a" stroke-width="1.2" vector-effect="non-scaling-stroke" opacity=".9">
          <line x1="0" y1="0" x2="300" y2="300" /><line x1="300" y1="0" x2="0" y2="300" />
        </g>
      </svg>
      <div v-if="grid" class="dots"><span v-for="d in 4" :key="d" :class="'d' + d" /></div>
    </div>
    <div class="row q-gutter-md q-mt-sm">
      <q-toggle v-model="grid" :label="t('course.tools.thirds.grid')" color="primary" />
      <q-toggle v-model="diag" :label="t('course.tools.thirds.diag')" color="accent" />
    </div>
    <div class="text-caption text-ink-soft">{{ t('course.tools.thirds.hint') }}</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PAINTINGS, paintingById } from 'src/content/structure'
import { useContent } from 'src/content'
const { t } = useI18n()
const c = useContent()
const content = computed(() => c.value)
const pick = ref('red-tango')
const grid = ref(true)
const diag = ref(false)
</script>

<style scoped>
.wrap { position: relative; display: inline-block; max-width: 100%; box-shadow: var(--shadow-soft); }
.wrap img { display: block; max-width: 100%; max-height: 520px; }
.ov { position: absolute; inset: 0; width: 100%; height: 100%; }
.dots span { position: absolute; width: 14px; height: 14px; margin: -7px; border-radius: 50%; background: var(--red); border: 2px solid #fff; }
.d1 { left: 33.33%; top: 33.33%; } .d2 { left: 66.66%; top: 33.33%; } .d3 { left: 33.33%; top: 66.66%; } .d4 { left: 66.66%; top: 66.66%; }
</style>
