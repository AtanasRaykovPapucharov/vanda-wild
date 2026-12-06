<template>
  <!-- where the picture comes from: your photo, a painting by Vanda, or a page of your sketchbook -->
  <div class="img-source">
    <q-btn unelevated rounded no-caps color="primary" icon="photo_camera" :label="$t('studio.photo')" @click="input?.click()" />
    <q-btn outline rounded no-caps color="secondary" icon="collections" :label="$t('studio.painting')">
      <q-menu anchor="bottom left" self="top left" class="src-menu">
        <div class="src-grid">
          <button v-for="p in PAINTINGS" :key="p.id" v-close-popup type="button" class="src-thumb" :aria-label="title(p.id)" @click="usePainting(p)">
            <img :src="p.src" alt="" loading="lazy">
          </button>
        </div>
      </q-menu>
    </q-btn>
    <q-btn v-if="sketch.sketches.length" outline rounded no-caps color="secondary" icon="brush" :label="$t('studio.fromSketch')">
      <q-menu anchor="bottom left" self="top left" class="src-menu">
        <div class="src-grid">
          <button v-for="s in sketch.sketches" :key="s.id" v-close-popup type="button" class="src-thumb" @click="useSketch(s)">
            <img :src="s.dataUrl" alt="" loading="lazy">
          </button>
        </div>
      </q-menu>
    </q-btn>
    <input ref="input" type="file" accept="image/*" capture="environment" hidden @change="onFile">
    <span v-if="studioName" class="src-name"><q-icon name="image" size="16px" /> {{ studioName }}</span>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { PAINTINGS } from 'src/content/structure'
import { useContent } from 'src/content'
import { useSketchStore } from 'stores/sketch'
import { setStudioImage, fileToImage, studioName } from 'src/composables/studioImage'

const $q = useQuasar()
const { t } = useI18n()
const content = useContent()
const sketch = useSketchStore()
const input = ref(null)
const title = (id) => content.value.paintings[id]?.title || id

async function onFile (e) {
  const f = e.target.files?.[0]
  e.target.value = ''
  if (!f) return
  try { await setStudioImage(await fileToImage(f), t('studio.yourPhoto')) } catch (err) { $q.notify({ message: t('avatar.badImage'), color: 'negative' }) }
}
const usePainting = (p) => setStudioImage(p.src, '„' + title(p.id) + '“')
const useSketch = (s) => setStudioImage(s.dataUrl, t('studio.yourSketch'))
</script>

<style scoped lang="scss">
.img-source { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.src-name { font-size: .85rem; color: var(--text-soft); display: inline-flex; align-items: center; gap: 4px; }
.src-grid { display: grid; grid-template-columns: repeat(4, 72px); gap: 8px; padding: 10px; max-height: 60vh; overflow: auto; }
.src-thumb { padding: 0; border: 2px solid transparent; border-radius: 6px; background: none; cursor: pointer; overflow: hidden;
  img { width: 100%; height: 72px; object-fit: cover; display: block; }
  &:hover, &:focus-visible { border-color: var(--accent-text); } }
</style>
