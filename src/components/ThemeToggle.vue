<template>
  <q-btn flat round dense :icon="meta.theme === 'dark' ? 'light_mode' : 'dark_mode'" :aria-label="$t('settings.theme')" class="theme-toggle" @click="meta.cycleTheme()">
    <q-tooltip>{{ meta.theme === 'dark' ? $t('settings.theme_light') : $t('settings.theme_dark') }}</q-tooltip>
  </q-btn>
</template>

<script setup>
import { useMetaStore } from 'stores/meta'
const meta = useMetaStore()
</script>

<style scoped>
.theme-toggle { transition: transform .4s; }
.theme-toggle:hover { transform: rotate(25deg); }
</style>
