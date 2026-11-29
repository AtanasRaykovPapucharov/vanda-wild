<template>
  <q-btn flat round dense :icon="icon" :aria-label="$t('settings.theme')" @click="meta.cycleTheme()">
    <q-tooltip>{{ $t('settings.theme') }}: {{ $t('settings.theme_' + meta.theme) }}</q-tooltip>
  </q-btn>
</template>

<script setup>
import { computed } from 'vue'
import { useMetaStore } from 'stores/meta'
const meta = useMetaStore()
const icon = computed(() => ({ auto: 'brightness_auto', dark: 'dark_mode', light: 'light_mode' })[meta.theme])
</script>
