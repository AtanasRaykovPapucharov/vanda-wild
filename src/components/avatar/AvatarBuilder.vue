<!--
  Редакторът на лица (от Китариста): сглобяваш лице от части или качваш снимка.
  Промените са чернова до „Запази“ – тогава лицето отива в persist(face).

  <AvatarBuilder v-model="open" :face="profile.face" :seed="profile.id" :persist="async (face) => …" />
-->
<template>
  <q-dialog v-model="open" class="gbh-dialog">
    <q-card class="avatar-builder glass-strong">
      <q-card-section class="ab-head">
        <div class="ab-title font-display">{{ t('avatar.title') }}</div>
        <q-btn v-close-popup flat round dense icon="sym_r_close" :aria-label="t('terms.close')" />
      </q-card-section>

      <q-card-section class="ab-body">
        <div class="ab-preview">
          <UserAvatar face-fallback :avatar="draft" :seed="seed" :size="148" :alt="t('avatar.preview')" />
          <p class="ab-sizes">
            <UserAvatar face-fallback :avatar="draft" :seed="seed" :size="34" />
            <UserAvatar face-fallback :avatar="draft" :seed="seed" :size="22" />
            <span>{{ t('avatar.sizes') }}</span>
          </p>
          <div class="ab-preview-actions">
            <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_casino" :label="t('avatar.surprise')" @click="surprise" />
            <q-btn
              unelevated
              rounded
              no-caps
              class="btn-ghost"
              icon="sym_r_undo"
              :label="t('avatar.undo')"
              :disable="!history.length"
              @click="undo"
            />
            <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_download" :label="t('avatar.download')" @click="download" />
            <q-btn
              unelevated
              rounded
              no-caps
              class="btn-ghost"
              icon="sym_r_photo_camera"
              :label="t('avatar.upload')"
              :loading="busy"
              @click="fileInput?.click()"
            />
            <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" hidden @change="upload" />
            <button v-if="image" type="button" class="ab-link" @click="setImage(null)">
              {{ t('avatar.removePhoto') }}
            </button>
            <button v-else type="button" class="ab-link" @click="reset">
              {{ t('avatar.reset') }}
            </button>
          </div>
          <p class="ab-note">{{ image ? t('avatar.photoNote') : t('avatar.builtNote') }}</p>
        </div>

        <div class="ab-controls" :class="{ 'is-muted': image }">
          <section v-for="g in GROUPS" :key="g.key" class="ab-group">
            <h3 class="ab-group-title">{{ t(`avatar.groups.${g.key}`) }}</h3>
            <div v-for="part in g.parts" :key="part" class="ab-part">
              <span v-if="g.parts.length > 1" class="ab-part-label">{{ t(`avatar.parts.${part}`) }}</span>
              <button
                type="button"
                class="ab-dice"
                :aria-label="t('avatar.rollPart', { part: t(`avatar.parts.${part}`) })"
                :title="t('avatar.rollPart', { part: t(`avatar.parts.${part}`) })"
                @click="rollPart(part)"
              >
                <q-icon name="sym_r_casino" size="16px" />
              </button>
              <div class="ab-options" role="radiogroup" :aria-label="t(`avatar.parts.${part}`)">
                <button
                  v-for="(value, i) in AVATAR_OPTIONS[part]"
                  :key="value"
                  type="button"
                  role="radio"
                  :aria-checked="!image && config[part] === value"
                  :aria-label="optionLabel(part, value, i)"
                  :title="optionLabel(part, value, i)"
                  :class="[isColorPart(part) ? 'ab-swatch' : 'ab-pill', { 'is-on': !image && config[part] === value }]"
                  :style="isColorPart(part) ? { backgroundColor: value } : undefined"
                  @click="set(part, value)"
                >
                  <template v-if="!isColorPart(part)">{{ optionLabel(part, value, i) }}</template>
                </button>
              </div>
            </div>
          </section>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="ab-actions">
        <q-btn v-close-popup flat rounded no-caps :label="t('books.cancel')" />
        <q-btn unelevated rounded no-caps class="btn-gold" :label="t('avatar.save')" :loading="saving" @click="save" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import UserAvatar from './UserAvatar.vue'
import {
  AVATAR_OPTIONS,
  isColorPart,
  randomConfig,
  sanitizeConfig,
  sanitizeAvatar,
  seededConfig,
  fileToAvatarImage,
  avatarSrc
} from './avatar.js'

const open = defineModel({ type: Boolean, default: false })
const props = defineProps({
  /** запазеното лице ({ kind, … } или null) */
  face: { type: Object, default: null },
  /** за лицето по подразбиране – id на профила */
  seed: { type: String, default: 'gbh' },
  /** името във файла при „Изтегли“ */
  name: { type: String, default: '' },
  /** async (face) => void – записва лицето; ако хвърли грешка, прозорецът остава отворен */
  persist: { type: Function, required: true }
})

const { t } = useI18n()
const $q = useQuasar()

// контролите, групирани както би мислил човек
const GROUPS = [
  { key: 'skin', parts: ['skin'] },
  { key: 'hair', parts: ['hair', 'hairColor'] },
  { key: 'eyes', parts: ['eyes', 'eyeColor'] },
  { key: 'face', parts: ['brows', 'browColor', 'nose', 'mouth'] },
  // четири групи, за да могат шапка и очила заедно
  { key: 'accessory', parts: ['headwear', 'eyewear', 'ears', 'extras'] },
  { key: 'clothes', parts: ['shirt', 'background'] }
]

const config = ref(seededConfig(props.seed))
const image = ref(null) // data URL на качена снимка или null
const fileInput = ref(null)
const busy = ref(false)
const saving = ref(false)

const draft = computed(() => (image.value ? { kind: 'image', src: image.value } : { kind: 'built', config: config.value }))

// всеки път започваме от запазеното
watch(open, (isOpen) => {
  if (!isOpen) return
  const saved = sanitizeAvatar(props.face, props.seed)
  image.value = saved?.kind === 'image' ? saved.src : null
  config.value = sanitizeConfig(saved?.kind === 'built' ? saved.config : null, props.seed)
  history.value = []
})

/* Всяка промяна може да се върне – пробването не струва нищо. */
const history = ref([])
const remember = () => {
  history.value.push({ config: config.value, image: image.value })
  if (history.value.length > 40) history.value.shift()
}
function undo() {
  const last = history.value.pop()
  if (!last) return
  config.value = last.config
  image.value = last.image
}

function set(part, value) {
  remember()
  image.value = null // избор на част = рисуваме, не снимка
  config.value = { ...config.value, [part]: value }
}

function setImage(src) {
  remember()
  image.value = src
}

/** Друг избор само за една част – лицето се побутва, не се прави наново. */
function rollPart(part) {
  remember()
  image.value = null
  const list = AVATAR_OPTIONS[part]
  const others = list.filter((v) => v !== config.value[part])
  const value = others[Math.floor(Math.random() * others.length)] ?? list[0]
  config.value = { ...config.value, [part]: value }
}

function surprise() {
  remember()
  image.value = null
  config.value = randomConfig()
}

function reset() {
  remember()
  image.value = null
  config.value = seededConfig(props.seed)
}

/** Лицето като PNG, за да се ползва другаде. */
async function download() {
  const src = avatarSrc(draft.value, props.seed)
  try {
    const img = new Image()
    img.decoding = 'sync'
    await new Promise((ok, no) => {
      img.onload = ok
      img.onerror = no
      img.src = src
    })
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 512
    canvas.getContext('2d').drawImage(img, 0, 0, 512, 512)
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `${(props.name || 'avatar').replace(/[^\p{L}\p{N}_-]+/gu, '-')}-avatar.png`
    a.click()
  } catch {
    $q.notify({ type: 'warning', message: t('avatar.downloadFailed') })
  }
}

async function upload(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  busy.value = true
  try {
    setImage(await fileToAvatarImage(file))
  } catch {
    $q.notify({ type: 'negative', message: t('avatar.badImage') })
  } finally {
    busy.value = false
  }
}

async function save() {
  const clean = sanitizeAvatar(draft.value, props.seed)
  if (!clean) {
    $q.notify({ type: 'negative', message: t('avatar.badImage') })
    return
  }
  saving.value = true
  try {
    await props.persist(clean)
    open.value = false
  } catch (e) {
    $q.notify({ type: 'negative', message: e?.message || t('errors.generic') })
  } finally {
    saving.value = false
  }
}

const optionLabel = (part, value, i) =>
  isColorPart(part) ? t('avatar.colorN', { n: i + 1 }) : t(`avatar.options.${part}.${value}`)
</script>

<style lang="scss" scoped>
.avatar-builder {
  width: 860px;
  max-width: calc(100vw - 24px);
}

.ab-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0;
}

.ab-title {
  font-size: 1.4rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.ab-body {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 24px;
  max-height: 70vh;
  overflow-y: auto;
}

.ab-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  position: sticky;
  top: 0;
  align-self: start;

  > .user-avatar {
    box-shadow: 0 20px 40px -24px rgba(0, 0, 0, 0.7);
  }
}

.ab-sizes {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 4px 0 0;
  font-size: 0.8rem;
  color: var(--muted);
}

.ab-preview-actions {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  width: 100%;

  .q-btn {
    justify-content: flex-start;
  }
}

.ab-link {
  all: unset;
  align-self: center;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--muted);
  text-decoration: underline;

  &:hover,
  &:focus-visible {
    color: var(--text);
  }
}

.ab-note {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.4;
  color: var(--muted);
  text-align: center;
}

.ab-controls {
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: opacity 0.2s ease;

  &.is-muted {
    opacity: 0.55;
  }
}

.ab-group-title {
  margin: 0 0 6px;
  font-size: 1rem;
  font-weight: 700;
}

.ab-part {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  margin-bottom: 6px;
}

.ab-part-label {
  min-width: 5.5rem;
  font-size: 0.88rem;
  color: var(--muted);
}

.ab-dice {
  all: unset;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  color: var(--muted);
  cursor: pointer;

  &:hover,
  &:focus-visible {
    border-color: var(--gold);
    color: var(--gold);
  }
}

.ab-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ab-swatch {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid var(--line-strong);
  cursor: pointer;
  padding: 0;

  &.is-on {
    border-color: var(--text);
    box-shadow: 0 0 0 3px var(--gold);
  }
}

.ab-pill {
  min-height: 32px;
  padding: 4px 12px;
  border: 1.5px solid var(--line-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.88rem;
  cursor: pointer;

  &:hover {
    background: var(--surface-hover);
  }

  &.is-on {
    border-color: var(--gold);
    background: color-mix(in srgb, var(--gold) 16%, transparent);
    font-weight: 700;
  }
}

.ab-swatch:focus-visible,
.ab-pill:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .ab-body {
    grid-template-columns: 1fr;
  }

  .ab-preview {
    position: static;
  }

  .ab-preview-actions {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ab-controls {
    transition: none;
  }
}
</style>
