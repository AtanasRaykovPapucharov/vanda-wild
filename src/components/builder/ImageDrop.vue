<!-- Поле за картинка: пусни файл, щракни или постави (Ctrl+V). Показва прогрес и грешки. -->
<template>
  <div
    class="idrop"
    :class="{ 'is-over': over, 'is-busy': busy, 'has-image': Boolean(image) }"
    :style="{ aspectRatio: aspect }"
    role="button"
    tabindex="0"
    :aria-label="label"
    @click="!busy && pick()"
    @keydown.enter.prevent="!busy && pick()"
    @keydown.space.prevent="!busy && pick()"
    @dragenter.prevent="over = true"
    @dragover.prevent="over = true"
    @dragleave.prevent="over = false"
    @drop.prevent="onDrop"
    @paste="onPaste"
  >
    <slot v-if="image" />
    <div v-if="!image || over || busy" class="idrop__empty" :class="{ 'idrop__empty--overlay': image }">
      <q-spinner-dots v-if="busy" size="28px" color="warning" />
      <q-icon v-else :name="over ? 'sym_r_download' : icon" size="30px" />
      <b>{{ busy ? $t('builder.media.uploading') : over ? $t('builder.media.dropNow') : label }}</b>
      <span v-if="!busy && !over">{{ hint }}</span>
    </div>
    <input ref="input" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="onPick" />
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  image: { type: String, default: '' },
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  icon: { type: String, default: 'sym_r_add_photo_alternate' },
  aspect: { type: String, default: 'auto' },
  busy: { type: Boolean, default: false }
})
const emit = defineEmits(['file'])
const input = ref(null)
const over = ref(false)

function pick() {
  input.value?.click()
}
defineExpose({ pick })

function send(file) {
  if (file && file.type.startsWith('image/')) emit('file', file)
}
function onPick(e) {
  send(e.target.files?.[0])
  e.target.value = ''
}
function onDrop(e) {
  over.value = false
  send(e.dataTransfer?.files?.[0])
}
function onPaste(e) {
  const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/'))
  if (f) send(f)
}
</script>

<style lang="scss" scoped>
.idrop {
  position: relative;
  width: 100%;
  min-height: 120px;
  border-radius: 16px;
  border: 2px dashed var(--line-strong);
  background: color-mix(in srgb, var(--text) 3%, transparent);
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.15s, background 0.15s;

  &:hover,
  &:focus-visible {
    border-color: var(--gold);
    outline: none;
  }

  &.is-over {
    border-color: var(--gold);
    background: color-mix(in srgb, var(--gold) 12%, transparent);
  }

  &.has-image {
    border-style: solid;
    border-color: var(--line);
  }

  &__empty {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 14px;
    text-align: center;
    color: var(--muted);

    .q-icon {
      color: var(--gold);
      margin-bottom: 4px;
    }

    b {
      color: var(--text);
      font-size: 0.92rem;
    }

    span {
      font-size: 0.75rem;
      line-height: 1.35;
    }

    &--overlay {
      background: rgba(10, 8, 28, 0.72);
      color: #e9e7ff;

      b {
        color: #fff;
      }
    }
  }
}
</style>
