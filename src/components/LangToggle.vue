<template>
  <div class="lang-toggle row no-wrap items-center" role="group" :aria-label="$t('settings.language')">
    <q-btn
      v-for="l in LOCALES" :key="l.code"
      :label="l.label" dense unelevated size="sm" class="q-px-sm"
      :flat="meta.locale !== l.code"
      :color="meta.locale === l.code ? (dark ? 'white' : 'primary') : undefined"
      :text-color="meta.locale === l.code ? (dark ? 'primary' : 'white') : (dark ? 'white' : 'dark')"
      :title="l.name"
      @click="meta.locale = l.code"
    />
  </div>
</template>

<script setup>
import { LOCALES } from 'src/i18n'
import { useMetaStore } from 'stores/meta'
defineProps({ dark: Boolean })
const meta = useMetaStore()
</script>

<style scoped>
.lang-toggle { gap: 2px; }
.lang-toggle .q-btn { border-radius: 14px; min-width: 38px; }
</style>
