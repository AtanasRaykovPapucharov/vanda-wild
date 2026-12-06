<template>
  <!-- palette from a picture: its main colours, warm and cool, their complements, and how to mix them -->
  <div class="tool">
    <div class="controls">
      <div class="ctl grow">
        <span class="lbl">{{ $t('studio.palette.count', { n: k }) }}</span>
        <q-slider v-model="k" :min="3" :max="9" :step="1" color="primary" dense markers />
      </div>
      <q-btn flat rounded no-caps color="primary" icon="refresh" :label="$t('studio.palette.again')" :disable="!studioImg" @click="run" />
      <q-btn flat rounded no-caps color="primary" icon="bookmark_add" :label="$t('studio.palette.save')" :disable="!colors.length" @click="save" />
    </div>
    <div v-if="studioImg" class="pal-wrap">
      <img :src="studioSrc" alt="" class="pal-img">
      <div class="pal">
        <div v-for="c in colors" :key="c.hex" class="sw" :style="{ background: c.hex, color: inkOn(c.hex), flexGrow: Math.max(0.6, c.share * 10) }">
          <span class="hex">{{ c.hex }}</span>
          <span class="tag">{{ isWarm(hexToOklab(c.hex)) ? $t('studio.palette.warm') : $t('studio.palette.cool') }} · {{ Math.round(c.share * 100) }}%</span>
          <span class="comp" :style="{ background: complement(c.hex) }" :title="$t('studio.palette.complement')" />
          <q-btn round dense flat size="sm" icon="science" class="mixbtn" :style="{ color: inkOn(c.hex) }" :aria-label="$t('studio.palette.mix')" @click="toMixer(c.hex)">
            <q-tooltip>{{ $t('studio.palette.mix') }}</q-tooltip>
          </q-btn>
        </div>
      </div>
    </div>
    <div v-else class="empty-hint">{{ $t('studio.needImage') }}</div>
    <p class="hint">{{ $t('studio.palette.hint') }}</p>

    <div v-if="studio.palettes.length" class="saved">
      <div class="saved-h">{{ $t('studio.palette.saved') }}</div>
      <div v-for="p in studio.palettes" :key="p.id" class="saved-row">
        <span class="saved-name">{{ p.name }}</span>
        <span class="mini"><span v-for="h in p.colors" :key="h" :style="{ background: h }" /></span>
        <q-btn flat round dense size="sm" icon="delete_outline" :aria-label="$t('postcard.remove')" @click="studio.removePalette(p.id)" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { studioImg, studioSrc, studioName } from 'src/composables/studioImage'
import { paletteFromImage, isWarm, hexToOklab, complement, inkOn } from 'src/utils/color'
import { useStudioStore } from 'stores/studio'

const studio = useStudioStore()
const router = useRouter()
const k = ref(6)
const colors = ref([])
function run () { if (studioImg.value) colors.value = paletteFromImage(studioImg.value, k.value) }
function save () { studio.savePalette(studioName.value || new Date().toLocaleDateString(), colors.value.map(c => c.hex)) }
function toMixer (hex) { router.push({ name: 'studio-tool', params: { tool: 'mixer' }, query: { color: hex } }) }
watch([studioImg, k], run)
onMounted(run)
</script>

<style scoped lang="scss">
@import './tool.scss';
.pal-wrap { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 16px; align-items: stretch; }
.pal-img { width: 100%; border-radius: 10px; object-fit: contain; max-height: 460px; background: var(--surface-3); }
.pal { display: flex; flex-direction: column; border-radius: 12px; overflow: hidden; min-height: 300px; box-shadow: 0 10px 30px rgba(0, 0, 0, .25); }
.sw { position: relative; display: flex; align-items: center; gap: 10px; padding: 8px 12px; min-height: 44px; }
.hex { font: 700 .9rem var(--sans); letter-spacing: .04em; text-transform: uppercase; }
.tag { font: 500 .75rem var(--sans); opacity: .85; }
.comp { margin-left: auto; width: 22px; height: 22px; border-radius: 50%; box-shadow: 0 0 0 2px rgba(255, 255, 255, .7); }
.mixbtn { margin-left: 2px; }
.saved { border-top: 1px dashed var(--line); padding-top: 10px; }
.saved-h { font: 700 .78rem var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--text-soft); margin-bottom: 6px; }
.saved-row { display: flex; align-items: center; gap: 10px; padding: 4px 0; }
.saved-name { flex: 0 1 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mini { display: flex; flex: 1; height: 22px; border-radius: 6px; overflow: hidden; span { flex: 1; } }
@media (max-width: 700px) { .pal-wrap { grid-template-columns: 1fr; } .pal-img { max-height: 260px; } }
</style>
