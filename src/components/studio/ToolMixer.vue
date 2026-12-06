<template>
  <!-- paint mixer: how to get a colour from the tubes you have -->
  <div class="tool">
    <div class="target-row">
      <label class="target" :style="{ background: target }">
        <input v-model="target" type="color" :aria-label="$t('studio.mixer.target')">
        <span :style="{ color: inkOn(target) }">{{ target.toUpperCase() }}</span>
      </label>
      <div class="col">
        <div class="lbl">{{ $t('studio.mixer.target') }}</div>
        <div class="hint">{{ studioImg ? $t('studio.mixer.pickHint') : $t('studio.mixer.colorHint') }}</div>
      </div>
      <q-btn unelevated rounded no-caps color="accent" text-color="dark" icon="science" :loading="busy" :label="$t('studio.mixer.find')" @click="run">
        <template #loading><q-spinner class="q-mr-sm" />{{ Math.round(progress * 100) }}%</template>
      </q-btn>
    </div>

    <div v-if="studioImg" class="picker">
      <canvas ref="pick" @click="sample" />
    </div>

    <div class="tubes">
      <div class="lbl">{{ $t('studio.mixer.tubes') }}</div>
      <div class="tube-row">
        <button v-for="tb in TUBES" :key="tb.id" type="button" class="tube" :class="{ on: owned.includes(tb.id) }" :aria-pressed="owned.includes(tb.id)" @click="toggle(tb.id)">
          <span class="blob" :style="{ background: tb.hex }" />{{ $t('studio.tube.' + tb.id) }}
        </button>
      </div>
    </div>

    <div v-if="recipes.length" class="recipes">
      <div v-for="(r, i) in recipes" :key="i" class="recipe">
        <div class="compare">
          <span :style="{ background: target }" :title="$t('studio.mixer.target')" />
          <span :style="{ background: r.hex }" :title="$t('studio.mixer.result')" />
        </div>
        <div class="col">
          <div class="parts">
            <span v-for="p in r.parts" :key="p.id" class="part">
              <span class="blob" :style="{ background: tube(p.id).hex }" /> <b>{{ p.parts }}</b> {{ $t('studio.mixer.parts', p.parts) }} {{ $t('studio.tube.' + p.id) }}
            </span>
          </div>
          <div class="match">{{ $t('studio.mixer.match', { n: r.match }) }}</div>
        </div>
        <q-btn flat round dense icon="tune" :aria-label="$t('studio.mixer.tryIt')" @click="manual = clone(r.parts)">
          <q-tooltip>{{ $t('studio.mixer.tryIt') }}</q-tooltip>
        </q-btn>
      </div>
    </div>

    <div class="manual">
      <div class="lbl">{{ $t('studio.mixer.manual') }}</div>
      <div class="manual-grid">
        <div v-for="id in owned" :key="id" class="mrow">
          <span class="blob" :style="{ background: tube(id).hex }" />
          <span class="mname">{{ $t('studio.tube.' + id) }}</span>
          <q-btn round dense flat size="sm" icon="remove" :disable="!partOf(id)" @click="addPart(id, -1)" />
          <b class="q">{{ partOf(id) }}</b>
          <q-btn round dense flat size="sm" icon="add" @click="addPart(id, 1)" />
        </div>
      </div>
      <div class="manual-result">
        <span class="big" :style="{ background: manualHex }" />
        <span class="big" :style="{ background: target }" />
        <span class="hint">{{ $t('studio.mixer.manualHint') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { TUBES, DEFAULT_TUBES, findRecipes, mixParts } from 'src/utils/mixer'
import { inkOn, rgbToHex } from 'src/utils/color'
import { useStudioStore } from 'stores/studio'
import { studioImg } from 'src/composables/studioImage'

const route = useRoute()
const studio = useStudioStore()
const target = ref(/^#[0-9a-f]{6}$/i.test(route.query.color || '') ? route.query.color : '#cf5230')
const owned = computed(() => studio.tubes || DEFAULT_TUBES)
const recipes = ref([])
const busy = ref(false)
const progress = ref(0)
const manual = ref([])
const pick = ref(null)
const tube = (id) => TUBES.find(t => t.id === id)
const clone = (x) => JSON.parse(JSON.stringify(x))

function toggle (id) {
  const s = new Set(owned.value)
  if (s.has(id)) s.delete(id); else s.add(id)
  studio.tubes = TUBES.map(t => t.id).filter(x => s.has(x))
}
async function run () {
  busy.value = true; progress.value = 0
  recipes.value = await findRecipes(target.value, owned.value, p => { progress.value = p })
  busy.value = false
  if (recipes.value[0]) manual.value = clone(recipes.value[0].parts)
}
const partOf = (id) => manual.value.find(p => p.id === id)?.parts || 0
function addPart (id, d) {
  const m = manual.value.find(p => p.id === id)
  if (m) { m.parts = Math.max(0, m.parts + d); if (!m.parts) manual.value = manual.value.filter(p => p.parts) } else if (d > 0) manual.value.push({ id, parts: 1 })
}
const manualHex = computed(() => manual.value.length ? mixParts(manual.value) : '#ffffff')

function drawPick () {
  const img = studioImg.value; const c = pick.value
  if (!img || !c) return
  const W = Math.min(900, c.parentElement.clientWidth)
  c.width = W; c.height = Math.round(img.naturalHeight * W / img.naturalWidth)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
}
function sample (e) {
  const c = pick.value; const r = c.getBoundingClientRect()
  const x = Math.round((e.clientX - r.left) * c.width / r.width); const y = Math.round((e.clientY - r.top) * c.height / r.height)
  // average of a small square, so one stray pixel doesn't decide
  const d = c.getContext('2d').getImageData(Math.max(0, x - 3), Math.max(0, y - 3), 7, 7).data
  let R = 0; let G = 0; let B = 0; let n = 0
  for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++ }
  target.value = rgbToHex(R / n, G / n, B / n)
  run()
}
watch(studioImg, () => nextTick(drawPick))
watch(() => route.query.color, v => { if (/^#[0-9a-f]{6}$/i.test(v || '')) { target.value = v; run() } })
onMounted(() => { nextTick(drawPick); run() })
</script>

<style scoped lang="scss">
@import './tool.scss';
.target-row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.target { position: relative; width: 96px; height: 96px; border-radius: 16px; display: grid; place-items: end center; padding-bottom: 8px; cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .3), inset 0 0 0 1px rgba(255, 255, 255, .25);
  input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  span { font: 700 .72rem var(--sans); letter-spacing: .05em; } }
.lbl { font: 700 .78rem var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--text-soft); margin-bottom: 6px; }
.picker canvas { display: block; max-width: 100%; border-radius: 10px; cursor: crosshair; }
.tube-row { display: flex; flex-wrap: wrap; gap: 6px; }
.tube { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 5px 12px 5px 6px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--line); background: transparent; color: var(--text-soft); font: 500 .82rem var(--sans); border-style: dashed;
  &.on { opacity: 1; color: var(--text); border-color: var(--accent-text); background: hsla(var(--ah), 70%, 55%, .1); } }
.blob { display: inline-block; width: 18px; height: 18px; border-radius: 50% 40% 55% 45%; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .2); flex: none; }
.recipes { display: grid; gap: 10px; }
.recipe { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: 14px; background: var(--surface-2); border: 1px solid var(--line); }
.compare { display: flex; flex: none; span { width: 44px; height: 56px; } span:first-child { border-radius: 10px 0 0 10px; } span:last-child { border-radius: 0 10px 10px 0; } }
.parts { display: flex; flex-wrap: wrap; gap: 4px 14px; }
.part { display: inline-flex; align-items: center; gap: 4px; }
.match { font-size: .82rem; color: var(--text-soft); margin-top: 4px; }
.manual { border-top: 1px dashed var(--line); padding-top: 12px; }
.manual-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 4px 16px; }
.mrow { display: flex; align-items: center; gap: 6px; .mname { flex: 1; font-size: .9rem; } .q { min-width: 18px; text-align: center; } }
.manual-result { display: flex; align-items: center; gap: 0; margin-top: 10px;
  .big { width: 70px; height: 70px; } .big:first-child { border-radius: 12px 0 0 12px; } .big:nth-child(2) { border-radius: 0 12px 12px 0; margin-right: 14px; } }
</style>
