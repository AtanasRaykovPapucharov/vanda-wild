<!-- Малкият индикатор в менюто: какъв достъп има потребителят -->
<template>
  <router-link v-if="auth.access" :to="chip.to" class="chip" :class="`chip--${chip.tone}`">
    <span class="chip__dot" />
    <span>{{ chip.label }}</span>
  </router-link>
</template>

<script setup>
import { PLANS_PATH } from '@/config/app.js'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'

const { t } = useI18n()
const auth = useAuthStore()

const chip = computed(() => {
  if (auth.isLifetime) return { label: t('chip.lifetime'), tone: 'ok', to: '/account' }
  if (auth.hasAllAccess) return { label: t('chip.all'), tone: 'ok', to: '/account' }
  if (auth.freeAvailable) return { label: t('chip.free'), tone: 'gift', to: '/library' }
  if (auth.onFreeTier) return { label: t('free.chip'), tone: 'books', to: '/library' }
  const n = auth.ownedBooks.length
  if (n) return { label: t('chip.books', { n }, n), tone: 'books', to: '/account' }
  return { label: t('chip.plans'), tone: 'off', to: PLANS_PATH }
})
</script>

<style lang="scss" scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--line);
  white-space: nowrap;

  &__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 22%, transparent);
  }

  &--ok .chip__dot {
    color: var(--mint);
  }
  &--books .chip__dot {
    color: var(--indigo);
  }
  &--gift .chip__dot {
    color: var(--gold);
    animation: pulse 1.8s ease-in-out infinite;
  }
  &--off .chip__dot {
    color: var(--rose);
  }
}

@keyframes pulse {
  50% {
    box-shadow: 0 0 0 7px color-mix(in srgb, currentColor 10%, transparent);
  }
}
</style>
