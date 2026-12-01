<!-- Admin → Профили: читателските профили (членовете на семейството) -->
<template>
  <div>
    <div class="adm-toolbar">
      <q-input v-model="search" outlined dense clearable debounce="0" class="adm-search" :placeholder="$t('admin.profiles.search')">
        <template #prepend><q-icon name="sym_r_search" /></template>
      </q-input>
      <q-space />
      <span class="text-muted text-caption">{{ $t('admin.profiles.total', { n: pagination.rowsNumber }) }}</span>
      <q-btn flat round dense icon="sym_r_download" :aria-label="$t('admin.csv')" :disable="!items.length" @click="csv(columns, 'profiles.csv')">
        <q-tooltip>{{ $t('admin.csv') }}</q-tooltip>
      </q-btn>
      <q-btn flat round dense icon="sym_r_refresh" :loading="loading" :aria-label="$t('admin.refresh')" @click="load()" />
    </div>

    <div v-if="error" class="adm-empty">{{ error }}</div>
    <q-table
      v-else
      v-model:pagination="pagination"
      flat
      class="adm-qtable glass"
      row-key="id"
      :rows="items"
      :columns="columns"
      :loading="loading"
      :rows-per-page-options="[10, 25, 50, 100]"
      :no-data-label="$t('admin.profiles.empty')"
      binary-state-sort
      @request="onRequest"
    >
      <template #body-cell-name="{ row }">
        <q-td>
          <div class="adm-who">
            <UserAvatar :avatar="row.face" :seed="row.id" :name="row.name" :color="row.color" :size="34" face-fallback />
            <div class="adm-who__text">
              <div class="adm-who__name">
                {{ row.name }}
                <span v-if="row.is_owner" class="adm-pill">{{ $t('admin.profiles.main') }}</span>
              </div>
            </div>
          </div>
        </q-td>
      </template>
      <template #body-cell-owner_email="{ row }">
        <q-td>
          <div class="adm-who__name">{{ row.owner_name || '—' }}</div>
          <div class="adm-who__sub">{{ row.owner_email }}</div>
        </q-td>
      </template>
      <template #body-cell-consent="{ row }">
        <q-td class="text-center">
          <q-icon v-if="row.is_owner" name="sym_r_remove" class="text-muted" size="18px" />
          <q-icon v-else :name="row.parent_consent_at ? 'sym_r_verified_user' : 'sym_r_help'" :class="row.parent_consent_at ? 'text-positive' : 'text-warning'" size="18px">
            <q-tooltip>{{ row.parent_consent_at ? date(row.parent_consent_at) : $t('admin.profiles.noConsent') }}</q-tooltip>
          </q-icon>
        </q-td>
      </template>
    </q-table>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import UserAvatar from '@/components/avatar/UserAvatar.vue'
import { usePrefsStore } from '@/stores/prefs.js'
import { useAdminTable } from './useAdminTable.js'

const props = defineProps({ filter: { type: String, default: '' } })
const { t } = useI18n()
const prefs = usePrefsStore()
const { items, loading, error, search, pagination, load, onRequest, csv } = useAdminTable('admin_reader_profiles')
watch(
  () => props.filter,
  (v) => {
    if (v) search.value = v
  },
  { immediate: true }
)

const date = (v) => (v ? prefs.formatDate(v, { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
const dateTime = (v) => (v ? prefs.formatDate(v, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')

const columns = computed(() => [
  { name: 'name', label: t('admin.profiles.name'), field: 'name', align: 'left', sortable: true },
  { name: 'owner_email', label: t('admin.profiles.owner'), field: 'owner_email', align: 'left', sortable: true, csv: (r) => `${r.owner_name ?? ''} <${r.owner_email}>` },
  { name: 'created_at', label: t('admin.profiles.created'), field: 'created_at', align: 'left', sortable: true, format: date },
  { name: 'books', label: t('admin.profiles.books'), field: 'books', align: 'right', sortable: true },
  { name: 'completions', label: t('admin.profiles.completions'), field: 'completions', align: 'right', sortable: true },
  { name: 'minutes', label: t('admin.profiles.minutes'), field: 'minutes', align: 'right', sortable: true },
  { name: 'last_played', label: t('admin.profiles.lastPlayed'), field: 'last_played', align: 'left', sortable: true, format: dateTime },
  { name: 'consent', label: t('admin.profiles.consent'), field: 'parent_consent_at', align: 'center', csv: (r) => (r.is_owner ? '' : r.parent_consent_at ?? '') }
])
</script>
