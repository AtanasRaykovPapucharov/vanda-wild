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
        :options="[
          { value: 'open', label: $t('admin.bugs.open') },
          { value: 'done', label: $t('admin.bugs.done') },
          { value: 'all', label: $t('admin.all') }
        ]"
      />
      <q-btn flat round dense icon="sym_r_refresh" :loading="loading" :aria-label="$t('admin.refresh')" @click="load" />
    </div>

    <div v-if="!loading && !shown.length" class="adm-empty">{{ $t('admin.bugs.empty') }}</div>

    <div class="adm-list">
      <article v-for="b in shown" :key="b.id" class="adm-card glass">
        <div class="adm-card__top">
          <span class="adm-pill" :class="`adm-pill--bug-${b.status}`">{{ $t(`admin.bugs.status.${b.status}`) }}</span>
          <span class="tag">{{ areaLabel(b.area) }}</span>
          <span class="text-muted text-caption">{{ prefs.formatDate(b.created_at, dateOpts) }}</span>
          <q-space />
          <q-btn flat dense round size="sm" :icon="open[b.id] ? 'sym_r_expand_less' : 'sym_r_expand_more'" @click="open[b.id] = !open[b.id]" />
        </div>
        <p class="bug__desc">{{ b.description }}</p>

        <q-slide-transition>
          <div v-show="open[b.id]">
            <div v-if="b.expected" class="bug__meta"><strong>{{ $t('admin.bugs.expected') }}:</strong> {{ b.expected }}</div>
            <div v-if="b.page_url" class="bug__meta ellipsis"><strong>URL:</strong> <a :href="b.page_url" target="_blank" rel="noopener">{{ b.page_url }}</a></div>
            <div v-if="b.email" class="bug__meta"><strong>{{ $t('auth.email') }}:</strong> <a :href="`mailto:${b.email}`">{{ b.email }}</a></div>
            <div class="bug__meta text-muted">{{ [b.viewport, b.locale, b.theme].filter(Boolean).join(' · ') }}</div>
            <div v-if="b.user_agent" class="bug__meta text-muted text-caption">{{ b.user_agent }}</div>

            <div class="bug__edit">
              <q-select
                v-model="b.status"
                outlined
                dense
                emit-value
                map-options
                class="bug__status"
                :options="STATUSES.map((v) => ({ value: v, label: $t(`admin.bugs.status.${v}`) }))"
              />
              <q-input v-model="b.notes" outlined dense autogrow class="col" :label="$t('admin.bugs.notes')" />
              <q-btn unelevated rounded no-caps class="btn-ghost" :label="$t('auth.save')" :loading="saving === b.id" @click="save(b)" />
            </div>
          </div>
        </q-slide-transition>
      </article>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase.js'
import { useBooksStore } from '@/stores/books.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { useBookOptions } from './useBookOptions.js'

const STATUSES = ['new', 'seen', 'in_progress', 'fixed', 'wontfix']

const $q = useQuasar()
const { t } = useI18n()
const books = useBooksStore()
const prefs = usePrefsStore()
const errorText = useErrorText()
const { bookTitle } = useBookOptions()

const dateOpts = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
const items = ref([])
const loading = ref(false)
const saving = ref('')
const filter = ref('open')
const open = reactive({})

const shown = computed(() => {
  if (filter.value === 'all') return items.value
  const done = ['fixed', 'wontfix']
  return items.value.filter((b) => (filter.value === 'done' ? done.includes(b.status) : !done.includes(b.status)))
})
const areaLabel = (a) => (a === 'hub' ? 'Game Book Hub' : a === 'other' ? t('admin.bugs.other') : bookTitle(a))

async function load() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('bug_reports')
      .select('id, created_at, area, description, expected, email, page_url, user_agent, viewport, locale, theme, status, notes')
      .order('created_at', { ascending: false })
      .limit(300)
    if (error) throw error
    items.value = data ?? []
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    loading.value = false
  }
}

async function save(b) {
  saving.value = b.id
  const { error } = await supabase.from('bug_reports').update({ status: b.status, notes: b.notes || null }).eq('id', b.id)
  saving.value = ''
  if (error) $q.notify({ type: 'negative', message: errorText(error) })
  else $q.notify({ type: 'positive', message: t('admin.saved') })
}

onMounted(() => {
  books.load()
  load()
})
</script>

<style lang="scss" scoped>
.bug {
  &__desc {
    white-space: pre-wrap;
    margin: 10px 0 4px;
  }

  &__meta {
    font-size: 0.88rem;
    margin-top: 6px;
  }

  &__edit {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: flex-start;
    margin-top: 14px;
  }

  &__status {
    width: 170px;
  }
}
</style>
