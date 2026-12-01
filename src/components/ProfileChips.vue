<!-- Избор на читателски профил (колекция, отчет) -->
<template>
  <div v-if="profiles.length > 1" class="chips">
    <button
      v-for="p in profiles"
      :key="p.id"
      type="button"
      class="chip"
      :class="{ 'is-on': p.id === modelValue }"
      :style="{ '--c': p.color }"
      @click="$emit('update:modelValue', p.id)"
    >
      <UserAvatar :avatar="p.face" :seed="p.id" :name="p.name" :color="p.color" :size="28" />{{ p.name }}
    </button>
  </div>
</template>

<script setup>
import UserAvatar from '@/components/avatar/UserAvatar.vue'

defineProps({
  profiles: { type: Array, default: () => [] },
  modelValue: { type: String, default: null }
})
defineEmits(['update:modelValue'])
</script>

<style lang="scss" scoped>
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.chip {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 14px 5px 5px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.9rem;
  border: 1px solid var(--line);
  background: var(--surface);
  transition: border-color 0.2s ease, background 0.2s ease;

  &:focus-visible {
    outline: 2px solid var(--c);
  }

  &.is-on {
    border-color: var(--c);
    background: color-mix(in srgb, var(--c) 18%, transparent);
  }

}
</style>
