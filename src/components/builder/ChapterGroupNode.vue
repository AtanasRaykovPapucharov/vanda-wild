<!-- Блокът на една глава на картата: цветна рамка около частите ѝ + име и брой части -->
<template>
  <div class="gnode" :class="{ 'gnode--focus': data.focus, 'gnode--dim': data.dim, 'gnode--drop': data.drop }" :style="{ '--g': data.color }">
    <div class="gnode__label">
      <span class="gnode__dot" />
      <span class="gnode__name ellipsis">{{ data.name }}</span>
      <span class="gnode__count">{{ $t('builder.partsCount', { n: data.count }, data.count) }} · №{{ data.ranges }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({ data: { type: Object, required: true } })
</script>

<style lang="scss" scoped>
.gnode {
  width: 100%;
  height: 100%;
  border-radius: 22px;
  border: 1.5px dashed color-mix(in srgb, var(--g) 60%, transparent);
  background: color-mix(in srgb, var(--g) 7%, transparent);
  transition: background 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;

  &--focus {
    border-style: solid;
    border-color: var(--g);
    background: color-mix(in srgb, var(--g) 13%, transparent);
  }

  &--drop {
    border-style: solid;
    border-width: 2.5px;
    border-color: var(--g);
    background: color-mix(in srgb, var(--g) 18%, transparent);
  }

  &--dim {
    opacity: 0.35;
  }

  &__label {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 14px 0;
    color: var(--text);
    min-width: 0;
  }

  &__dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--g);
    flex: none;
  }

  &__name {
    font-weight: 800;
    font-size: 14px;
    min-width: 0;
  }

  &__count {
    flex: none;
    margin-left: auto;
    font-size: 11px;
    color: var(--muted);
    white-space: nowrap;
  }
}
</style>
