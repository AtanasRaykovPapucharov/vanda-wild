<template>
  <div>
    <div class="adm-toolbar">
      <q-btn-toggle
        v-model="filter"
        rounded
        unelevated
        no-caps
        toggle-color="warning"
        toggle-text-color="dark"
        class="adm-toggle"
        :options="filters.map((f) => ({ value: f, label: f === 'all' ? $t('admin.all') : $t(`community.status.${f}`) }))"
      />
      <q-btn flat round dense icon="sym_r_refresh" :loading="loading" :aria-label="$t('admin.refresh')" @click="load" />
    </div>

    <div v-if="!loading && !shown.length" class="adm-empty">{{ $t('admin.names.empty') }}</div>

    <div class="adm-list">
      <article v-for="s in shown" :key="s.id" class="adm-card glass name">
        <div class="name__main">
          <div class="row items-center q-gutter-xs">
            <q-icon :name="s.kind === 'place' ? 'sym_r_location_on' : 'sym_r_person'" size="18px" class="text-muted" />
            <h3 class="adm-card__title q-my-none">{{ s.name }}</h3>
            <q-icon v-if="s.guaranteed" name="sym_r_verified" color="warning" size="18px">
              <q-tooltip>{{ $t('community.guaranteedTip') }}</q-tooltip>
            </q-icon>
          </div>
          <div class="text-caption text-muted">
            {{ s.kind === 'place' ? $t('community.kindPlace') : $t('community.kindCharacter') }} ·
            {{ s.book_slug ? bookTitle(s.book_slug) : $t('community.anyBook') }} ·
            {{ prefs.formatDate(s.created_at, { day: 'numeric', month: 'short' }) }}
          </div>
          <p v-if="s.note" class="q-mt-xs q-mb-none">{{ s.note }}</p>
        </div>
        <q-select
          :model-value="s.status"
          outlined
          dense
          emit-value
          map-options
          class="name__status"
          :options="STATUSES.map((v) => ({ value: v, label: $t(`community.status.${v}`) }))"
          @update:model-value="(v) => setStatus(s, v)"
        />
      </article>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { supabase } from '@/lib/supabase.js'
import { useBooksStore } from '@/stores/books.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { useBookOptions } from './useBookOptions.js'

const STATUSES = ['new', 'accepted', 'used', 'rejected']
const filters = ['new', 'accepted', 'used', 'rejected', 'all']

const $q = useQuasar()
const books = useBooksStore()
const prefs = usePrefsStore()
const errorText = useErrorText()
const { bookTitle } = useBookOptions()

const items = ref([])
const loading = ref(false)
const filter = ref('new')
const shown = computed(() => (filter.value === 'all' ? items.value : items.value.filter((s) => s.status === filter.value)))

async function load() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('name_suggestions')
      .select('id, book_slug, kind, name, note, guaranteed, status, created_at')
      .order('guaranteed', { ascending: false })
      .order('created_at', { ascending: false })
    if (error) throw error
    items.value = data ?? []
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    loading.value = false
  }
}

async function setStatus(s, status) {
  const prev = s.status
  s.status = status
  const { error } = await supabase.from('name_suggestions').update({ status }).eq('id', s.id)
  if (error) {
    s.status = prev
    $q.notify({ type: 'negative', message: errorText(error) })
  }
}

onMounted(() => {
  books.load()
  load()
})
</script>

<style lang="scss" scoped>
.name {
  display: flex;
  gap: 16px;
  align-items: flex-start;

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__status {
    width: 150px;
    flex: none;
  }

  @media (max-width: 599px) {
    flex-direction: column;

    &__status {
      width: 100%;
    }
  }
}
</style>
