<template>
  <div class="tool">
    <div class="row q-gutter-xs q-mb-sm">
      <q-chip v-for="p in choices" :key="p.id" clickable dense :outline="pick !== p.id" color="primary" :text-color="pick === p.id ? 'white' : 'primary'" @click="pick = p.id">{{ content.paintings[p.id].title }}</q-chip>
    </div>
    <div class="row q-col-gutter-md items-center">
      <div class="col-12 col-sm-7">
        <div class="img-wrap"><img :src="src" :style="{ filter }" alt=""></div>
      </div>
      <div class="col-12 col-sm-5">
        <div class="lab">{{ t('course.tools.squint.amount') }} · {{ amount }}%</div>
        <q-slider v-model="amount" :min="0" :max="100" color="primary" />
        <q-toggle v-model="bw" :label="t('course.tools.squint.bw')" color="primary" />
        <p class="text-caption text-ink-soft q-mt-sm">{{ t('course.tools.squint.hint') }}</p>
      </div>
    </div>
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
const choices = PAINTINGS.filter(p => ['st-george', 'night-bathing', 'guarded-child', 'girl-coins', 'lute-girl'].includes(p.id))
const pick = ref('guarded-child')
const amount = ref(60)
const bw = ref(false)
const src = computed(() => paintingById[pick.value].src)
const filter = computed(() => bw.value
  ? `grayscale(1) contrast(6) brightness(1.1) blur(${amount.value / 40}px)`
  : `grayscale(${amount.value / 100}) blur(${amount.value / 14}px)`)
</script>

<style scoped>
.img-wrap { overflow: hidden; border-radius: 4px; box-shadow: var(--shadow-soft); background: #000; }
.img-wrap img { display: block; width: 100%; transition: filter .2s; }
.lab { font-family: var(--serif-display); font-weight: 700; }
</style>
