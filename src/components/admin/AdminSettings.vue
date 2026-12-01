<template>
  <div class="adm-list">
    <div v-for="s in SETTINGS" :key="s.key" class="adm-card glass setting">
      <q-icon :name="s.icon" size="26px" class="setting__icon" />
      <div class="col">
        <div class="adm-card__title">{{ $t(`admin.settings.${s.key}.t`) }}</div>
        <div class="text-muted">{{ $t(`admin.settings.${s.key}.d`) }}</div>
      </div>
      <q-toggle
        :model-value="values[s.key] === true"
        color="warning"
        :disable="busy === s.key"
        @update:model-value="(v) => set(s.key, v)"
      />
    </div>
    <p class="text-caption text-muted">{{ $t('admin.settings.note') }}</p>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase.js'
import { useAuthStore } from '@/stores/auth.js'
import { useErrorText } from '@/composables/useErrorText.js'

// настройки в public.app_settings (стойност true/false)
const SETTINGS = [{ key: 'community_for_all', icon: 'sym_r_forum' }]

const $q = useQuasar()
const { t } = useI18n()
const auth = useAuthStore()
const errorText = useErrorText()
const values = reactive({})
const busy = ref('')

async function load() {
  const { data, error } = await supabase.from('app_settings').select('key, value')
  if (error) return $q.notify({ type: 'negative', message: errorText(error) })
  for (const r of data ?? []) values[r.key] = r.value
}

async function set(key, value) {
  busy.value = key
  const { error } = await supabase.from('app_settings').upsert({ key, value, updated_at: new Date().toISOString() })
  busy.value = ''
  if (error) return $q.notify({ type: 'negative', message: errorText(error) })
  values[key] = value
  auth.loadFlags()
  $q.notify({ type: 'positive', message: t('admin.saved') })
}

onMounted(load)
</script>

<style lang="scss" scoped>
.setting {
  display: flex;
  align-items: center;
  gap: 16px;

  &__icon {
    color: var(--gold);
  }
}
</style>
