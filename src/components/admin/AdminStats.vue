<template>
  <div>
    <div class="adm-toolbar">
      <q-btn-toggle
        v-model="days"
        rounded
        unelevated
        no-caps
        toggle-color="warning"
        toggle-text-color="dark"
        class="adm-toggle"
        :options="[7, 30, 90].map((d) => ({ value: d, label: $t('admin.stats.days', { n: d }) }))"
      />
      <q-btn flat round dense icon="sym_r_refresh" :loading="loading" :aria-label="$t('admin.refresh')" @click="load" />
    </div>

    <div v-if="error" class="adm-empty">{{ error }}</div>

    <template v-else-if="s">
      <div class="adm-kpis">
        <div v-for="k in kpis" :key="k.key" class="adm-kpi glass">
          <q-icon :name="k.icon" size="22px" class="adm-kpi__icon" />
          <div class="adm-kpi__value">{{ k.value }}</div>
          <div class="adm-kpi__label">{{ $t(`admin.stats.${k.key}`) }}</div>
        </div>
      </div>

      <!-- по дни -->
      <div class="card-kicker q-mt-xl"><q-icon name="sym_r_bar_chart" />{{ $t('admin.stats.perDay') }}</div>
      <div class="chart glass">
        <div v-if="!s.by_day.length" class="adm-empty">{{ $t('admin.stats.noPlay') }}</div>
        <div v-else class="chart__bars">
          <div v-for="d in s.by_day" :key="d.day" class="chart__col">
            <div class="chart__bar" :style="{ height: `${Math.max(4, (d.minutes / maxMinutes) * 100)}%` }">
              <q-tooltip>
                {{ prefs.formatDate(d.day, { day: 'numeric', month: 'short' }) }} ·
                {{ $t('admin.stats.tipDay', { m: d.minutes, r: d.readers }) }}
              </q-tooltip>
            </div>
          </div>
        </div>
        <div class="chart__axis text-muted">
          <span>{{ prefs.formatDate(s.by_day[0]?.day, { day: 'numeric', month: 'short' }) }}</span>
          <span>{{ prefs.formatDate(s.by_day.at(-1)?.day, { day: 'numeric', month: 'short' }) }}</span>
        </div>
      </div>

      <!-- по книги -->
      <div class="card-kicker q-mt-xl"><q-icon name="sym_r_menu_book" />{{ $t('admin.stats.byBook') }}</div>
      <div class="adm-table glass">
        <div class="adm-table__row adm-table__row--head">
          <span>{{ $t('admin.stats.book') }}</span>
          <span>{{ $t('admin.stats.readers') }}</span>
          <span>{{ $t('admin.stats.minutes') }}</span>
          <span>{{ $t('admin.stats.completionsShort') }}</span>
        </div>
        <div v-for="b in s.books" :key="b.slug" class="adm-table__row">
          <span class="ellipsis">{{ books.bySlug(b.slug)?.title ?? b.title }}</span>
          <span>{{ b.readers }}</span>
          <span>{{ fmtMinutes(b.minutes) }}</span>
          <span>{{ b.completions }}</span>
        </div>
      </div>
    </template>

    <div v-else class="adm-kpis">
      <q-skeleton v-for="n in 8" :key="n" height="104px" class="rounded-borders" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { rpc } from '@/lib/supabase.js'
import { useBooksStore } from '@/stores/books.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'

const { t } = useI18n()
const books = useBooksStore()
const prefs = usePrefsStore()
const errorText = useErrorText()

const days = ref(30)
const s = ref(null)
const loading = ref(false)
const error = ref('')

const fmtMinutes = (m) => {
  if (m < 60) return t('admin.stats.m', { m })
  const h = Math.floor(m / 60)
  // от 10 часа нагоре минутите са излишни
  return h >= 10 || m % 60 === 0 ? t('admin.stats.h', { h }) : t('admin.stats.hm', { h, m: m % 60 })
}
const maxMinutes = computed(() => Math.max(1, ...(s.value?.by_day ?? []).map((d) => d.minutes)))

const kpis = computed(() => [
  { key: 'users', icon: 'sym_r_group', value: s.value.users },
  { key: 'newUsers', icon: 'sym_r_person_add', value: s.value.new_users },
  { key: 'readerProfiles', icon: 'sym_r_family_restroom', value: s.value.reader_profiles },
  { key: 'activeReaders', icon: 'sym_r_local_library', value: s.value.active_readers },
  { key: 'playTime', icon: 'sym_r_timer', value: fmtMinutes(s.value.minutes) },
  { key: 'completions', icon: 'sym_r_emoji_events', value: s.value.completions },
  { key: 'openBugs', icon: 'sym_r_bug_report', value: s.value.open_bugs },
  { key: 'newSuggestions', icon: 'sym_r_theater_comedy', value: s.value.new_suggestions }
])

async function load() {
  loading.value = true
  error.value = ''
  try {
    s.value = await rpc('admin_stats', { p_days: days.value })
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}

watch(days, load)
onMounted(() => {
  books.load()
  load()
})
</script>

<style lang="scss" scoped>
.chart {
  padding: 18px 18px 10px;

  &__bars {
    display: flex;
    align-items: flex-end;
    gap: 3px;
    height: 160px;
  }

  &__col {
    flex: 1;
    height: 100%;
    display: flex;
    align-items: flex-end;
  }

  &__bar {
    width: 100%;
    border-radius: 4px 4px 1px 1px;
    background: var(--gold-grad);
    opacity: 0.85;

    &:hover {
      opacity: 1;
    }
  }

  &__axis {
    display: flex;
    justify-content: space-between;
    font-size: 0.78rem;
    margin-top: 8px;
  }
}
</style>
