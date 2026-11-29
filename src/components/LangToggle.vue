<template>
  <q-btn-dropdown v-if="compact" flat dense no-caps :label="current.label" class="lang-compact" content-class="lang-menu">
    <q-list dense style="min-width: 160px">
      <q-item v-for="l in LOCALES" :key="l.code" v-close-popup clickable :active="meta.locale === l.code" active-class="text-primary text-weight-bold" @click="meta.locale = l.code">
        <q-item-section side class="text-weight-bold">{{ l.label }}</q-item-section>
        <q-item-section>{{ l.name }}</q-item-section>
      </q-item>
    </q-list>
  </q-btn-dropdown>
  <div v-else class="lang-toggle" :class="{ 'on-dark': dark }" role="group" :aria-label="$t('settings.language')">
    <button v-for="l in LOCALES" :key="l.code" type="button" class="lang" :class="{ on: meta.locale === l.code }" :title="l.name" :aria-pressed="meta.locale === l.code" @click="meta.locale = l.code">
      {{ l.label }}
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { LOCALES } from 'src/i18n'
import { useMetaStore } from 'stores/meta'
defineProps({ dark: Boolean, compact: Boolean })
const meta = useMetaStore()
const current = computed(() => LOCALES.find(l => l.code === meta.locale) || LOCALES[0])
</script>

<style scoped>
.lang-toggle {
  display: inline-flex; padding: 3px; border-radius: 20px; gap: 2px;
  background: hsla(var(--nh), 40%, 20%, .07);
}
.lang-toggle.on-dark { background: rgba(255, 255, 255, .12); }
.lang {
  appearance: none; border: 0; cursor: pointer; font: 600 .72rem var(--sans); letter-spacing: .08em;
  padding: 5px 10px; border-radius: 16px; background: transparent; color: inherit; opacity: .75;
  transition: background .2s, color .2s, opacity .2s;
}
.lang:hover { opacity: 1; }
.lang.on { background: var(--red); color: #fff; opacity: 1; box-shadow: 0 2px 6px hsla(var(--ah), 62%, 50%, .35); }
.lang-compact { font-family: var(--sans); font-weight: 600; letter-spacing: .06em; padding: 0 4px; }
</style>
