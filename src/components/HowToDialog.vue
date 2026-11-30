<template>
  <q-dialog :model-value="modelValue" @update:model-value="v => $emit('update:modelValue', v)">
    <q-card class="paper-card howto">
      <q-card-section class="row items-center no-wrap q-pb-none howto-head">
        <VawLogo :size="44" />
        <div class="display howto-title">{{ $t('title.howTo') }}</div>
        <q-space />
        <q-btn flat round dense icon="close" v-close-popup :aria-label="$t('common.close')" />
      </q-card-section>
      <q-card-section>
        <div v-for="(p, i) in text" :key="i" class="row no-wrap q-mb-md">
          <q-avatar size="34px" color="primary" text-color="white" :icon="icons[i]" class="q-mr-md" />
          <div class="col howto-p">{{ p }}</div>
        </div>
      </q-card-section>
      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn class="btn-paint" unelevated color="primary" :label="$t('tips.ok')" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import VawLogo from './VawLogo.vue'
defineProps({ modelValue: Boolean })
defineEmits(['update:modelValue'])
const { tm, rt } = useI18n()
const text = computed(() => tm('title.howToText').map(m => rt(m)))
const icons = ['record_voice_over', 'touch_app', 'casino', 'school', 'undo', 'favorite']
</script>

<style scoped>
.howto { max-width: 580px; width: 94vw; }
.howto-head { gap: 14px; }
.howto-title { font-size: 1.9rem; font-weight: 700; }
.howto-p { line-height: 1.6; padding-top: 4px; }
</style>
