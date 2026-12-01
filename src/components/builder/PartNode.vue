<!-- Една част на картата (Vue Flow node): №, вид, заглавие, начало на текста, проблеми -->
<template>
  <div
    class="pnode"
    :class="{
      'pnode--selected': selected || data.selected,
      'pnode--start': data.isStart,
      'pnode--dim': data.dim,
      'pnode--error': data.level === 'error',
      'pnode--warn': data.level === 'warn'
    }"
    :style="{ '--t': meta.color, '--g': data.chapterColor }"
  >
    <Handle type="target" :position="Position.Top" class="pnode__handle" />
    <div class="pnode__top">
      <span class="pnode__num">№{{ data.num }}</span>
      <q-icon :name="data.type === 'ending' ? endMeta.icon : meta.icon" size="15px" class="pnode__icon" :style="data.type === 'ending' ? { color: endMeta.color } : null" />
      <span class="pnode__title ellipsis">{{ data.title || $t(`builder.types.${data.type}`) }}</span>
      <q-icon v-if="data.level === 'error' || data.level === 'warn'" :name="data.level === 'error' ? 'sym_r_error' : 'sym_r_warning'" size="16px" class="pnode__alert" />
      <q-icon v-else-if="data.level === 'info'" name="sym_r_translate" size="15px" class="pnode__tr" />
    </div>
    <div class="pnode__text">{{ data.preview || '…' }}</div>
    <div class="pnode__foot">
      <span v-if="data.isStart" class="pnode__badge">{{ $t('builder.start') }}</span>
      <span class="pnode__kind">{{ $t(`builder.types.${data.type}`) }}</span>
      <span v-if="data.exits" class="pnode__exits"><q-icon name="sym_r_call_split" size="12px" />{{ data.exits }}</span>
      <span v-if="data.vars" class="pnode__exits"><q-icon name="sym_r_tune" size="12px" />{{ data.vars }}</span>
    </div>
    <Handle v-if="data.type !== 'ending'" type="source" :position="Position.Bottom" class="pnode__handle pnode__handle--out">
      <q-tooltip anchor="bottom middle" self="top middle" :delay="500">{{ $t('builder.dragHint') }}</q-tooltip>
    </Handle>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { ENDING_META, TYPE_META } from '@/builder/meta.js'

const props = defineProps({
  data: { type: Object, required: true },
  selected: { type: Boolean, default: false }
})
const meta = computed(() => TYPE_META[props.data.type] ?? TYPE_META.story)
const endMeta = computed(() => ENDING_META[props.data.endingKind] ?? ENDING_META.neutral)
</script>

<style lang="scss" scoped>
.pnode {
  width: 224px;
  min-height: 96px;
  padding: 9px 12px 9px 14px;
  border-radius: 14px;
  background: var(--surface-strong, var(--bg));
  border: 1px solid var(--line-strong);
  border-left: 4px solid var(--g);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.18);
  color: var(--text);
  font-size: 12px;
  transition: box-shadow 0.15s ease, border-color 0.15s ease, opacity 0.2s ease;

  &--selected {
    border-color: var(--t);
    border-left-color: var(--g);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--t) 35%, transparent), 0 10px 26px rgba(0, 0, 0, 0.25);
  }

  &--start {
    outline: 2px dashed color-mix(in srgb, var(--gold) 70%, transparent);
    outline-offset: 4px;
  }

  &--dim {
    opacity: 0.28;
  }

  &__top {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__num {
    flex: none;
    font-weight: 800;
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 6px;
    color: var(--text);
    background: color-mix(in srgb, var(--g) 26%, transparent);
  }

  &__icon {
    color: var(--t);
    flex: none;
  }

  &__title {
    font-weight: 700;
    font-size: 13px;
    flex: 1;
    min-width: 0;
  }

  &__alert {
    flex: none;
    color: #ffb36b;
  }

  &--error &__alert {
    color: #ff6f7d;
  }

  &__tr {
    flex: none;
    color: var(--muted);
  }

  &__text {
    color: var(--muted);
    margin: 4px 0 6px;
    line-height: 1.35;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__foot {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 10.5px;
    color: var(--muted);
  }

  &__badge {
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 1px 7px;
    border-radius: 999px;
    color: var(--soon-text);
    background: var(--soon-bg);
    border: 1px solid var(--soon-line);
  }

  &__kind {
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 700;
    color: var(--t);
  }

  &__exits {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  &__exits:first-of-type {
    margin-left: auto;
  }

  :deep(.pnode__handle) {
    width: 12px;
    height: 12px;
    background: var(--bg);
    border: 2px solid var(--t);
  }

  :deep(.pnode__handle--out) {
    width: 16px;
    height: 16px;
    background: var(--t);
    border-color: var(--bg);
    cursor: crosshair;
  }
}
</style>
