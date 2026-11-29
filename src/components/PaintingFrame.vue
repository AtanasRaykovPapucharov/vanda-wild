<template>
  <figure class="painting-frame" :class="{ tilt }">
    <div class="frame cursor-pointer" @click="open = true">
      <div class="mat">
        <img :src="p.src" :alt="info.title" loading="lazy">
      </div>
    </div>
    <figcaption v-if="caption" class="caption">
      <span class="display">{{ quote(info.title) }}</span>
      <span class="by"> · Vanda Wild</span>
    </figcaption>

    <q-dialog v-model="open" maximized transition-show="fade" transition-hide="fade">
      <div class="viewer" @click.self="open = false">
        <q-btn round flat icon="close" color="white" class="close" @click="open = false" />
        <div class="viewer-inner">
          <img :src="p.src" :alt="info.title">
          <div class="viewer-text">
            <div class="display title">{{ info.title }}</div>
            <div class="sub">Vanda Wild · {{ info.medium }}</div>
            <p v-if="info.vanda" class="quote">{{ quote(info.vanda) }}</p>
            <p v-if="info.look" class="look"><q-icon name="visibility" class="q-mr-xs" />{{ info.look }}</p>
          </div>
        </div>
      </div>
    </q-dialog>
  </figure>
</template>

<script setup>
import { ref, computed } from 'vue'
import { paintingById } from 'src/content/structure'
import { useContent, useQuote } from 'src/content'

const props = defineProps({ id: String, caption: { type: Boolean, default: true }, tilt: Boolean })
const content = useContent()
const quote = useQuote()
const p = computed(() => paintingById[props.id])
const info = computed(() => content.value.paintings[props.id] || {})
const open = ref(false)
</script>

<style scoped lang="scss">
.painting-frame { margin: 0; text-align: center; }
.painting-frame .frame { max-width: 100%; transition: transform .35s ease, box-shadow .35s; }
.painting-frame .frame:hover { transform: translateY(-3px) rotate(-.4deg); }
.tilt .frame { transform: rotate(-1.2deg); }
.caption { margin-top: 12px; font-size: 1.05rem; color: var(--text-soft); }
.caption .display { font-size: 1.25rem; font-weight: 700; color: var(--text); }
.caption .by { font-style: italic; font-size: .9rem; }
.viewer {
  background: rgba(18, 10, 10, .94);
  display: flex; align-items: center; justify-content: center;
  padding: 24px; overflow: auto;
}
.close { position: fixed; top: 12px; right: 12px; z-index: 2; }
.viewer-inner {
  display: flex; gap: 28px; align-items: center; max-width: 1200px; width: 100%;
  img { max-height: 86vh; max-width: 62%; box-shadow: 0 20px 60px rgba(0, 0, 0, .6); border: 10px solid #f7f1e6; }
}
.viewer-text { color: #f3e7d3; }
.viewer-text .title { font-size: 2.4rem; color: #fff; }
.viewer-text .sub { opacity: .7; font-style: italic; margin: 6px 0 18px; }
.viewer-text .quote { font-family: var(--hand); font-size: 1.6rem; line-height: 1.25; color: #ffd8a8; }
.viewer-text .look { opacity: .85; line-height: 1.6; }
@media (max-width: 800px) {
  .viewer-inner { flex-direction: column; img { max-width: 100%; max-height: 60vh; } }
}
</style>
