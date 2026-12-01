<!--
  Поле за текст на два езика: пише в field[lang]. Когато това не е основният език и
  преводът липсва, показва основния текст като подсказка и бутон „Копирай“.
-->
<template>
  <q-input
    :model-value="value"
    outlined
    :dense="dense"
    :type="textarea ? 'textarea' : 'text'"
    :autogrow="textarea"
    :maxlength="maxlength"
    :counter="counter"
    :placeholder="placeholder"
    label-slot
    class="lang-input"
    :class="{ 'lang-input--missing': missing }"
    @update:model-value="set"
  >
    <template #label>
      {{ label }}<span v-if="multi" class="lang-input__tag">{{ lang.toUpperCase() }}</span>
    </template>
    <template v-if="hintText" #hint>
      <span class="lang-input__hint">
        <b>{{ main.toUpperCase() }}:</b> {{ hintText }}
        <a href="#" @click.prevent="set(mainText)">{{ $t('builder.copyMain') }}</a>
      </span>
    </template>
    <template v-else-if="hint" #hint>{{ hint }}</template>
  </q-input>
</template>

<script setup>
import { computed } from 'vue'
import { tr } from '@/builder/format.js'

const props = defineProps({
  /** L-поле { bg, en } – променя се на място */
  field: { type: Object, required: true },
  lang: { type: String, required: true },
  main: { type: String, required: true },
  multi: { type: Boolean, default: false },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  hint: { type: String, default: '' },
  textarea: { type: Boolean, default: false },
  dense: { type: Boolean, default: true },
  maxlength: { type: [Number, String], default: undefined },
  counter: { type: Boolean, default: false }
})

const value = computed(() => tr(props.field, props.lang))
const mainText = computed(() => tr(props.field, props.main))
const missing = computed(() => props.multi && !value.value.trim() && Boolean(mainText.value.trim()))
const hintText = computed(() => {
  if (!missing.value || props.lang === props.main) return ''
  const s = mainText.value.replace(/\s+/g, ' ').trim()
  return s.length > 90 ? `${s.slice(0, 89)}…` : s
})

function set(v) {
  props.field[props.lang] = v ?? ''
}
</script>

<style lang="scss" scoped>
.lang-input__tag {
  display: inline-block;
  margin-left: 6px;
  padding: 0 5px;
  border-radius: 5px;
  font-size: 0.7em;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--soon-text);
  background: var(--soon-bg);
}

.lang-input--missing :deep(.q-field__control) {
  border-style: dashed;
}

.lang-input__hint {
  b {
    color: var(--text);
  }

  a {
    margin-left: 4px;
    color: var(--gold);
    font-weight: 700;
    text-decoration: none;
  }
}
</style>
