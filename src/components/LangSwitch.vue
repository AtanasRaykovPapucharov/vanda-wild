<!-- БГ | EN превключвател -->
<template>
  <div class="lang" role="group" :aria-label="$t('lang.label')">
    <span class="lang__pill" :style="{ transform: `translateX(${index * 100}%)` }" />
    <button
      v-for="l in LOCALES"
      :key="l.code"
      type="button"
      class="lang__btn"
      :class="{ 'is-active': prefs.locale === l.code }"
      :aria-pressed="prefs.locale === l.code"
      :title="l.label"
      @click="prefs.setLocale(l.code)"
    >
      {{ l.short }}
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { LOCALES } from '@/i18n/index.js'
import { usePrefsStore } from '@/stores/prefs.js'

const prefs = usePrefsStore()
const index = computed(() => Math.max(0, LOCALES.findIndex((l) => l.code === prefs.locale)))
</script>

<style lang="scss" scoped>
.lang {
  position: relative;
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  padding: 3px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--line);

  &__pill {
    position: absolute;
    top: 3px;
    bottom: 3px;
    left: 3px;
    width: calc(50% - 3px);
    border-radius: 999px;
    background: var(--text);
    transition: transform 0.35s var(--ease-out);
  }

  &__btn {
    position: relative;
    z-index: 1;
    border: 0;
    background: transparent;
    color: var(--muted);
    font: 700 0.74rem/1 var(--font-body);
    letter-spacing: 0.06em;
    padding: 7px 11px;
    border-radius: 999px;
    cursor: pointer;
    transition: color 0.3s ease;

    &.is-active {
      color: var(--bg);
    }

    &:focus-visible {
      outline: 2px solid var(--indigo);
      outline-offset: 2px;
    }
  }
}
</style>
