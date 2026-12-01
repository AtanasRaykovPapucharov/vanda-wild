<!-- Admin → Потребители: акаунтите в хъба (auth.users + profiles) -->
<template>
  <div>
    <div class="adm-toolbar">
      <q-input v-model="search" outlined dense clearable debounce="0" class="adm-search" :placeholder="$t('admin.users.search')">
        <template #prepend><q-icon name="sym_r_search" /></template>
      </q-input>
      <q-space />
      <span class="text-muted text-caption">{{ $t('admin.users.total', { n: pagination.rowsNumber }) }}</span>
      <q-btn flat round dense icon="sym_r_download" :aria-label="$t('admin.csv')" :disable="!items.length" @click="csv(columns, 'users.csv')">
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
      :no-data-label="$t('admin.users.empty')"
      binary-state-sort
      @request="onRequest"
    >
      <template #body-cell-email="{ row }">
        <q-td>
          <div class="adm-who">
            <UserAvatar :seed="row.id" :name="row.name || row.email" :size="34" />
            <div class="adm-who__text">
              <div class="adm-who__name">
                {{ row.name || '—' }}
                <span v-if="row.is_admin" class="adm-pill adm-pill--admin">admin</span>
              </div>
              <div class="adm-who__sub">{{ row.email }}</div>
            </div>
          </div>
        </q-td>
      </template>
      <template #body-cell-access="{ row }">
        <q-td><span class="adm-pill" :class="`adm-pill--acc-${accClass(row.access)}`">{{ accLabel(row.access) }}</span></q-td>
      </template>
      <template #body-cell-confirmed="{ row }">
        <q-td class="text-center">
          <q-icon :name="row.confirmed ? 'sym_r_check_circle' : 'sym_r_schedule'" :class="row.confirmed ? 'text-positive' : 'text-muted'" size="18px">
            <q-tooltip>{{ row.confirmed ? $t('admin.users.confirmedYes') : $t('admin.users.confirmedNo') }}</q-tooltip>
          </q-icon>
        </q-td>
      </template>
      <template #body-cell-readers="{ row }">
        <q-td class="text-right">
          <q-btn flat dense rounded no-caps size="sm" icon="sym_r_group" :label="String(row.readers)" @click="$emit('profiles', row.email)">
            <q-tooltip>{{ $t('admin.users.showProfiles') }}</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import UserAvatar from '@/components/avatar/UserAvatar.vue'
import { usePrefsStore } from '@/stores/prefs.js'
import { useAdminTable } from './useAdminTable.js'

defineEmits(['profiles'])
const { t, te } = useI18n()
const prefs = usePrefsStore()
const { items, loading, error, search, pagination, load, onRequest, csv } = useAdminTable('admin_users')

const date = (v) => (v ? prefs.formatDate(v, { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
const dateTime = (v) => (v ? prefs.formatDate(v, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')
const accClass = (a) => (a === 'free' ? 'free' : a === 'books' ? 'books' : a === 'lifetime' ? 'life' : 'sub')
const accLabel = (a) => (te(`admin.users.access.${a}`) ? t(`admin.users.access.${a}`) : a)

const columns = computed(() => [
  { name: 'email', label: t('admin.users.user'), field: 'email', align: 'left', sortable: true, csv: (r) => `${r.name ?? ''} <${r.email}>` },
  { name: 'access', label: t('admin.users.accessCol'), field: 'access', align: 'left', csv: (r) => accLabel(r.access) },
  { name: 'created_at', label: t('admin.users.created'), field: 'created_at', align: 'left', sortable: true, format: date },
  { name: 'last_sign_in_at', label: t('admin.users.lastSignIn'), field: 'last_sign_in_at', align: 'left', sortable: true, format: dateTime },
  { name: 'confirmed', label: t('admin.users.confirmed'), field: 'confirmed', align: 'center' },
  { name: 'readers', label: t('admin.users.readers'), field: 'readers', align: 'right', sortable: true },
  { name: 'minutes', label: t('admin.users.minutes'), field: 'minutes', align: 'right', sortable: true },
  { name: 'last_played', label: t('admin.users.lastPlayed'), field: 'last_played', align: 'left', sortable: true, format: dateTime },
  { name: 'stories', label: t('admin.users.stories'), field: 'stories', align: 'right', sortable: true }
])
</script>
