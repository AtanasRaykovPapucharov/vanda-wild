<!-- Избор „към коя част води“ (групирани по глави, с №) + „Нова част“ (създава я и я свързва) -->
<template>
  <q-select
    :model-value="modelValue || null"
    outlined
    dense
    emit-value
    map-options
    options-dense
    use-input
    input-debounce="0"
    :options="filtered"
    :label="label"
    :class="{ 'target--empty': !modelValue }"
    @filter="onFilter"
    @update:model-value="pick"
  >
    <template #option="{ itemProps, opt }">
      <q-item-label v-if="opt.header" header class="target__header">
        <span class="target__dot" :style="{ background: opt.color }" />{{ opt.label }}
      </q-item-label>
      <q-item v-else v-bind="itemProps">
        <q-item-section avatar class="target__avatar">
          <q-icon :name="opt.icon" :style="{ color: opt.color }" size="18px" />
        </q-item-section>
        <q-item-section>{{ opt.label }}</q-item-section>
      </q-item>
    </template>
    <template v-if="modelValue" #after>
      <q-btn flat round dense size="sm" icon="sym_r_arrow_forward" :aria-label="$t('builder.goTo')" @click="$emit('go', modelValue)">
        <q-tooltip>{{ $t('builder.goTo') }}</q-tooltip>
      </q-btn>
    </template>
  </q-select>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { chapterName, partLabel, partsOf } from '@/builder/format.js'
import { TYPE_META } from '@/builder/meta.js'

const NEW = '__new__'
const props = defineProps({
  modelValue: { type: String, default: '' },
  story: { type: Object, required: true },
  lang: { type: String, required: true },
  self: { type: String, default: '' },
  label: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue', 'create', 'go'])
const { t } = useI18n()
const needle = ref('')

const options = computed(() => {
  const s = props.story
  const out = [{ value: NEW, label: t('builder.newPartHere'), icon: 'sym_r_add_circle', color: 'var(--gold)' }]
  for (const c of s.chapters) {
    const ids = partsOf(s, c.id).filter((id) => id !== props.self)
    if (!ids.length) continue
    out.push({ header: true, value: `h:${c.id}`, label: chapterName(s, c.id, props.lang, t), color: c.color, disable: true })
    for (const id of ids) {
      const p = s.parts[id]
      out.push({ value: id, label: partLabel(s, id, props.lang, t), icon: TYPE_META[p.type].icon, color: TYPE_META[p.type].color })
    }
  }
  return out
})
const filtered = computed(() => {
  const q = needle.value.trim().toLowerCase()
  if (!q) return options.value
  return options.value.filter((o) => o.value === NEW || (!o.header && o.label.toLowerCase().includes(q)))
})
function onFilter(val, update) {
  update(() => (needle.value = val))
}

function pick(v) {
  if (v === NEW) emit('create')
  else emit('update:modelValue', v ?? '')
}
</script>

<style lang="scss" scoped>
.target__avatar {
  min-width: 30px;
}

.target__header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px 2px;
  font-weight: 800;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.target__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.target--empty :deep(.q-field__control) {
  border-color: #ff8f6b;
}
</style>
