<!-- „Корица и фон“: илюстрация или своя снимка за корицата + фон за четенето, с жив преглед -->
<template>
  <q-dialog :model-value="modelValue" :maximized="$q.screen.lt.sm" transition-show="jump-up" @update:model-value="(v) => emit('update:modelValue', v)">
    <div class="cdlg">
      <header class="cdlg__head">
        <div>
          <div class="cdlg__title">{{ $t('builder.media.title') }}</div>
          <div class="cdlg__sub">{{ $t('builder.media.sub') }}</div>
        </div>
        <q-space />
        <q-btn v-close-popup flat round dense icon="sym_r_close" :aria-label="$t('builder.media.done')" />
      </header>

      <q-tabs v-model="view" dense no-caps inline-label align="left" active-color="warning" indicator-color="warning" class="cdlg__tabs">
        <q-tab name="cover" icon="sym_r_import_contacts" :label="$t('builder.media.tabCover')" />
        <q-tab name="bg" icon="sym_r_wallpaper" :label="$t('builder.media.tabBg')">
          <q-badge v-if="story.background?.image" rounded color="positive" class="q-ml-xs" >✓</q-badge>
        </q-tab>
      </q-tabs>

      <!-- ================= КОРИЦА ================= -->
      <div v-if="view === 'cover'" class="cdlg__body">
        <div class="cdlg__preview">
          <div
            class="cdlg__cover"
            :class="{ 'is-pickable': hasImage }"
            @pointerdown="startFocus"
          >
            <BookCover :book="book" />
            <i v-if="hasImage" class="cdlg__dot" :style="{ left: `${cover.focus.x}%`, top: `${cover.focus.y}%` }" />
          </div>
          <div class="cdlg__tip">
            <q-icon :name="hasImage ? 'sym_r_ads_click' : 'sym_r_info'" size="16px" />
            {{ hasImage ? $t('builder.media.focusHint') : $t('builder.media.previewHint') }}
          </div>
        </div>

        <div class="cdlg__ctrl">
          <div class="cdlg__step">{{ $t('builder.media.kind') }}</div>
          <div class="seg">
            <button class="seg__btn" :class="{ 'is-on': mode === 'art' }" @click="setMode('art')">
              <q-icon name="sym_r_palette" size="20px" />
              <b>{{ $t('builder.media.modeArt') }}</b>
              <span>{{ $t('builder.media.modeArtHint') }}</span>
            </button>
            <button class="seg__btn" :class="{ 'is-on': mode === 'photo' }" @click="setMode('photo')">
              <q-icon name="sym_r_add_photo_alternate" size="20px" />
              <b>{{ $t('builder.media.modePhoto') }}</b>
              <span>{{ $t('builder.media.modePhotoHint') }}</span>
            </button>
          </div>

          <!-- илюстрация -->
          <template v-if="mode === 'art'">
            <div class="cdlg__step">{{ $t('builder.coverArt') }}</div>
            <div class="arts">
              <button
                v-for="a in COVER_ARTS"
                :key="a"
                class="arts__item"
                :class="{ 'is-on': cover.art === a }"
                :aria-pressed="cover.art === a"
                @click="cover.art = a"
              >
                <span class="arts__img"><BookArt :art="a" :slug="`u-${storyId}`" :accent="cover.accent" /></span>
                <span class="arts__name">{{ $t(`builder.arts.${a}`) }}</span>
              </button>
            </div>
            <div class="cdlg__step">
              {{ $t('builder.coverColor') }}
              <span class="cdlg__note">{{ $t('builder.media.colorNote') }}</span>
            </div>
            <div class="swatches">
              <button
                v-for="c in SWATCHES"
                :key="c"
                class="swatches__item"
                :class="{ 'is-on': cover.accent?.toLowerCase() === c }"
                :style="{ background: c }"
                :aria-label="c"
                @click="cover.accent = c"
              />
              <label class="swatches__item swatches__custom" :class="{ 'is-on': !SWATCHES.includes(cover.accent?.toLowerCase()) }" :title="$t('builder.media.customColor')">
                <q-icon name="sym_r_colorize" size="16px" />
                <input v-model="cover.accent" type="color" />
              </label>
            </div>
          </template>

          <!-- своя снимка -->
          <template v-else>
            <ImageDrop
              v-if="!hasImage"
              ref="coverDrop"
              :label="$t('builder.media.dropCover')"
              :hint="$t('builder.media.dropCoverHint')"
              :busy="busy === 'cover'"
              aspect="16 / 9"
              @file="(f) => upload('cover', f)"
            />
            <template v-else>
              <div class="cdlg__row">
                <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_swap_horiz" :loading="busy === 'cover'" :label="$t('builder.media.replace')" @click="pickAgain('cover')" />
                <q-btn flat rounded no-caps icon="sym_r_delete" :label="$t('builder.media.remove')" @click="clearCover" />
              </div>
              <q-toggle v-model="cover.showTitle" color="warning" :label="$t('builder.media.showTitle')" />
              <div class="cdlg__note">{{ $t('builder.media.showTitleHint') }}</div>
              <div class="cdlg__step">{{ $t('builder.media.focus') }}</div>
              <div class="focus">
                <button v-for="f in FOCUS" :key="f.k" class="focus__btn" :class="{ 'is-on': cover.focus.x === f.x && cover.focus.y === f.y }" @click="cover.focus = { x: f.x, y: f.y }">
                  {{ $t(`builder.media.focusAt.${f.k}`) }}
                </button>
              </div>
            </template>
            <input ref="coverFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="(e) => onPicked('cover', e)" />
          </template>
          <div v-if="err" class="cdlg__err"><q-icon name="sym_r_error" size="18px" />{{ err }}</div>
        </div>
      </div>

      <!-- ================= ФОН ================= -->
      <div v-else class="cdlg__body">
        <div class="cdlg__preview">
          <div class="readprev">
            <div class="readprev__bg" :style="bgStyle" />
            <div class="readprev__shade" :style="{ opacity: bg ? bg.dim / 100 : 0 }" />
            <div class="readprev__card">
              <div class="readprev__num">№1</div>
              <div class="readprev__line" />
              <div class="readprev__line" />
              <div class="readprev__line readprev__line--short" />
              <div class="readprev__choice readprev__choice--first" />
              <div class="readprev__choice" />
            </div>
          </div>
          <div class="cdlg__tip"><q-icon name="sym_r_info" size="16px" />{{ $t('builder.media.bgPreviewHint') }}</div>
        </div>

        <div class="cdlg__ctrl">
          <div class="cdlg__note cdlg__lead">{{ $t('builder.media.bgLead') }}</div>
          <ImageDrop
            v-if="!bg"
            :label="$t('builder.media.dropBg')"
            :hint="$t('builder.media.dropBgHint')"
            :busy="busy === 'background'"
            icon="sym_r_wallpaper"
            aspect="16 / 9"
            @file="(f) => upload('background', f)"
          />
          <template v-else>
            <div class="cdlg__row">
              <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_swap_horiz" :loading="busy === 'background'" :label="$t('builder.media.replace')" @click="pickAgain('background')" />
              <q-btn flat rounded no-caps icon="sym_r_delete" :label="$t('builder.media.remove')" @click="story.background = null" />
            </div>
            <div class="cdlg__step">{{ $t('builder.media.dim') }} <span class="cdlg__val">{{ bg.dim }}%</span></div>
            <q-slider v-model="bg.dim" :min="0" :max="90" :step="5" color="warning" label :label-value="`${bg.dim}%`" />
            <div class="cdlg__step">{{ $t('builder.media.blur') }} <span class="cdlg__val">{{ bg.blur }}px</span></div>
            <q-slider v-model="bg.blur" :min="0" :max="12" :step="1" color="warning" label :label-value="`${bg.blur}px`" />
            <div class="cdlg__note">{{ $t('builder.media.dimHint') }}</div>
          </template>
          <input ref="bgFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="(e) => onPicked('background', e)" />
          <div v-if="err" class="cdlg__err"><q-icon name="sym_r_error" size="18px" />{{ err }}</div>
        </div>
      </div>

      <footer class="cdlg__foot">
        <span class="cdlg__note"><q-icon name="sym_r_lock" size="14px" /> {{ $t('builder.media.privacy') }}</span>
        <q-space />
        <q-btn v-close-popup unelevated rounded no-caps class="btn-gold" icon="sym_r_check" :label="$t('builder.media.done')" />
      </footer>
    </div>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import BookCover from '@/components/BookCover.vue'
import BookArt from '@/components/BookArt.vue'
import ImageDrop from './ImageDrop.vue'
import { COVER_ARTS } from '@/builder/format.js'
import { coverBook } from '@/builder/cover.js'
import { uploadImage } from '@/builder/media.js'
import { useErrorText } from '@/composables/useErrorText.js'

const SWATCHES = ['#6b7bff', '#e0a43a', '#d9534f', '#3fb68b', '#2f9bd6', '#a35de0', '#e2689c', '#8a8f98']
const FOCUS = [
  { k: 'top', x: 50, y: 15 },
  { k: 'center', x: 50, y: 50 },
  { k: 'bottom', x: 50, y: 85 }
]

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  story: { type: Object, required: true },
  storyId: { type: String, required: true },
  lang: { type: String, required: true },
  start: { type: String, default: 'cover' }
})
const emit = defineEmits(['update:modelValue'])
const $q = useQuasar()
const { t } = useI18n()
const errorText = useErrorText()

const view = ref(props.start)
watch(
  () => props.modelValue,
  (v) => {
    if (v) {
      view.value = props.start
      err.value = ''
    }
  }
)

const cover = computed(() => props.story.cover)
const bg = computed(() => props.story.background)
const hasImage = computed(() => Boolean(cover.value.image))
const book = computed(() => coverBook({ id: props.storyId, story: props.story, lang: props.lang }))
const bgStyle = computed(() => (bg.value ? { backgroundImage: `url("${bg.value.image}")`, filter: bg.value.blur ? `blur(${bg.value.blur}px)` : null } : null))

// „Илюстрация“ / „Своя снимка“ – снимката не се трие, докато не качиш друга или не я махнеш
const photoMode = ref(false)
const mode = computed(() => (hasImage.value || photoMode.value ? 'photo' : 'art'))
function setMode(m) {
  err.value = ''
  if (m === 'art') {
    photoMode.value = false
    if (hasImage.value) stash.value = { image: cover.value.image, path: cover.value.path }
    delete cover.value.image
    delete cover.value.path
  } else {
    photoMode.value = true
    if (stash.value) Object.assign(cover.value, stash.value) // връщане към снимката, качена преди малко
  }
}
const stash = ref(null)

function clearCover() {
  delete cover.value.image
  delete cover.value.path
  stash.value = null
}

// ---------- качване ----------
const busy = ref('')
const err = ref('')
const coverFile = ref(null)
const bgFile = ref(null)

function pickAgain(kind) {
  ;(kind === 'cover' ? coverFile : bgFile).value?.click()
}
function onPicked(kind, e) {
  const f = e.target.files?.[0]
  e.target.value = ''
  if (f) upload(kind, f)
}

async function upload(kind, file) {
  if (busy.value) return
  err.value = ''
  busy.value = kind
  try {
    const img = await uploadImage(props.storyId, kind, file)
    if (kind === 'cover') {
      Object.assign(cover.value, { image: img.url, path: img.path, focus: { x: 50, y: 50 } })
      cover.value.showTitle ??= true
      stash.value = null
    } else {
      props.story.background = { image: img.url, path: img.path, dim: bg.value?.dim ?? 35, blur: bg.value?.blur ?? 0 }
    }
    $q.notify({ type: 'positive', icon: 'sym_r_check', message: t('builder.media.uploaded'), timeout: 1400 })
  } catch (e) {
    const code = e?.code
    err.value = ['not_image', 'too_big'].includes(code) ? t(`builder.media.err.${code}`) : errorText(e)
  } finally {
    busy.value = ''
  }
}

// ---------- фокус (коя част от снимката се вижда): щракни или влачи ----------
function startFocus(e) {
  if (!hasImage.value) return
  const el = e.currentTarget
  const set = (ev) => {
    const r = el.getBoundingClientRect()
    const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)))
    cover.value.focus = { x: clamp(((ev.clientX - r.left) / r.width) * 100), y: clamp(((ev.clientY - r.top) / r.height) * 100) }
  }
  set(e)
  const move = (ev) => set(ev)
  const up = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}
</script>

<style lang="scss" scoped>
.cdlg {
  width: min(940px, 96vw);
  max-width: 96vw !important;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  background: #151935;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-lg);
  overflow: hidden;

  @media (max-width: 599px) {
    width: 100vw;
    max-height: none;
    height: 100%;
    border-radius: 0;
  }

  &__head {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 18px 20px 6px;
  }

  &__title {
    font-size: 1.25rem;
    font-weight: 800;
  }

  &__sub {
    color: var(--muted);
    font-size: 0.86rem;
  }

  &__tabs {
    padding: 0 12px;
    border-bottom: 1px solid var(--line);
  }

  &__body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: grid;
    grid-template-columns: 300px 1fr;
    gap: 26px;
    padding: 20px;

    @media (max-width: 760px) {
      grid-template-columns: 1fr;
    }
  }

  &__preview {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  &__cover {
    position: relative;
    width: 240px;
    max-width: 70vw;
    user-select: none;
    touch-action: none;

    &.is-pickable {
      cursor: crosshair;
    }
  }

  &__dot {
    position: absolute;
    z-index: 5;
    width: 22px;
    height: 22px;
    margin: -11px 0 0 -11px;
    border-radius: 50%;
    border: 3px solid #fff;
    background: color-mix(in srgb, var(--gold) 70%, transparent);
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.45);
    pointer-events: none;
  }

  &__tip {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    max-width: 280px;
    font-size: 0.8rem;
    color: var(--muted);
    line-height: 1.4;

    .q-icon {
      flex: none;
      margin-top: 1px;
      color: var(--gold);
    }
  }

  &__ctrl {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  &__step {
    margin-top: 6px;
    font-size: 0.76rem;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__val {
    margin-left: 6px;
    color: var(--gold);
    letter-spacing: 0;
  }

  &__note {
    font-size: 0.8rem;
    color: var(--muted);
    font-weight: 400;
    text-transform: none;
    letter-spacing: 0;
    line-height: 1.4;
  }

  &__lead {
    font-size: 0.88rem;
  }

  &__row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__err {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--q-negative) 14%, transparent);
    color: var(--text);
    font-size: 0.86rem;

    .q-icon {
      color: var(--q-negative);
    }
  }

  &__foot {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 20px;
    border-top: 1px solid var(--line);
  }
}

.seg {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;

  &__btn {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    padding: 12px 14px;
    border-radius: 14px;
    border: 1.5px solid var(--line-strong);
    background: transparent;
    color: var(--text);
    text-align: left;
    cursor: pointer;
    font: inherit;
    transition: border-color 0.15s, background 0.15s;

    .q-icon {
      color: var(--muted);
      margin-bottom: 2px;
    }

    b {
      font-size: 0.95rem;
    }

    span {
      font-size: 0.76rem;
      color: var(--muted);
      line-height: 1.35;
    }

    &:hover {
      border-color: var(--gold);
    }

    &.is-on {
      border-color: var(--gold);
      background: color-mix(in srgb, var(--gold) 12%, transparent);

      .q-icon {
        color: var(--gold);
      }
    }
  }
}

.arts {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;

  @media (max-width: 760px) {
    grid-template-columns: repeat(3, 1fr);
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 0;
    border: none;
    background: none;
    color: var(--text);
    cursor: pointer;
    font: inherit;
  }

  &__img {
    position: relative;
    display: block;
    aspect-ratio: 3 / 4;
    border-radius: 10px;
    overflow: hidden;
    outline: 2px solid transparent;
    outline-offset: 2px;
    transition: outline-color 0.15s, transform 0.15s;

    :deep(svg) {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
  }

  &__item:hover &__img {
    transform: translateY(-2px);
  }

  &__item.is-on &__img {
    outline-color: var(--gold);
  }

  &__name {
    font-size: 0.74rem;
    color: var(--muted);
    text-align: center;
  }

  &__item.is-on &__name {
    color: var(--text);
    font-weight: 700;
  }
}

.swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  &__item {
    position: relative;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.15);
    cursor: pointer;
    padding: 0;

    &.is-on {
      box-shadow:
        0 0 0 2px var(--surface),
        0 0 0 4px var(--gold);
    }
  }

  &__custom {
    display: flex;
    align-items: center;
    justify-content: center;
    background: conic-gradient(#f55, #fd5, #5d5, #5df, #55f, #f5f, #f55);
    color: #fff;

    input {
      position: absolute;
      inset: 0;
      opacity: 0;
      cursor: pointer;
    }
  }
}

.focus {
  display: flex;
  gap: 6px;

  &__btn {
    flex: 1;
    padding: 7px 10px;
    border-radius: 10px;
    border: 1px solid var(--line-strong);
    background: transparent;
    color: var(--text);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;

    &.is-on {
      border-color: var(--gold);
      background: color-mix(in srgb, var(--gold) 12%, transparent);
    }
  }
}

// мини „страница за четене“ върху фона
.readprev {
  position: relative;
  width: 280px;
  max-width: 80vw;
  aspect-ratio: 4 / 3;
  border-radius: 14px;
  overflow: hidden;
  background: #0b0a1f;
  border: 1px solid var(--line);

  &__bg {
    position: absolute;
    inset: -14px;
    background-size: cover;
    background-position: center;
  }

  &__shade {
    position: absolute;
    inset: 0;
    background: #07061a;
  }

  &__card {
    position: absolute;
    left: 14%;
    right: 14%;
    top: 12%;
    bottom: 10%;
    padding: 12px;
    border-radius: 10px;
    background: #1d2145;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__num {
    font-weight: 800;
    color: var(--gold);
    font-size: 0.8rem;
  }

  &__line {
    height: 6px;
    border-radius: 3px;
    background: color-mix(in srgb, var(--text) 22%, transparent);

    &--short {
      width: 60%;
    }
  }

  &__choice {
    height: 14px;
    border-radius: 7px;
    border: 1px solid color-mix(in srgb, var(--gold) 50%, transparent);
    margin-top: 2px;

    &--first {
      margin-top: auto;
    }
  }
}
</style>

<style lang="scss">
body.body--light .cdlg {
  background: #fffdf8;
}
</style>
