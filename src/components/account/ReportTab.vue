<template>
  <div class="report">
    <PerkLock v-if="!auth.hasAllAccess" icon="sym_r_monitoring" :text="$t('report.lock')" />

    <div class="row items-center justify-between q-gutter-sm q-mb-md no-print">
      <ProfileChips v-model="profileId" :profiles="family.profiles" class="q-mb-none" />
      <div class="row items-center q-gutter-sm">
        <q-btn-toggle
          v-model="days"
          rounded
          unelevated
          no-caps
          toggle-color="warning" toggle-text-color="dark"
          class="toggle"
          :options="[
            { label: $t('report.days', { n: 7 }), value: 7 },
            { label: $t('report.days', { n: 30 }), value: 30 },
            { label: $t('report.days', { n: 90 }), value: 90 }
          ]"
        />
        <q-btn flat round icon="sym_r_print" :aria-label="$t('report.print')" @click="print" />
      </div>
    </div>

    <h3 class="report__who print-only">{{ $t('report.title') }} – {{ profileName }}</h3>

    <div class="tiles">
      <div class="tile glass">
        <q-icon name="sym_r_timer" />
        <div class="tile__value font-display">{{ fmtMinutes(totals.minutes) }}</div>
        <div class="text-muted">{{ $t('report.time') }}</div>
      </div>
      <div class="tile glass">
        <q-icon name="sym_r_task_alt" />
        <div class="tile__value font-display">{{ totals.tasks ? `${totals.correctPct}%` : '–' }}</div>
        <div class="text-muted">{{ $t('report.correct', { n: totals.tasksCorrect, total: totals.tasks }) }}</div>
      </div>
      <div class="tile glass">
        <q-icon name="sym_r_bookmark" />
        <div class="tile__value font-display">{{ totals.chapters }}</div>
        <div class="text-muted">{{ $t('report.chapters') }}</div>
      </div>
      <div class="tile glass">
        <q-icon name="sym_r_auto_stories" />
        <div class="tile__value font-display">{{ report?.books?.length ?? 0 }}</div>
        <div class="text-muted">{{ $t('report.books') }}</div>
      </div>
    </div>

    <!-- минути по дни -->
    <div class="card-kicker q-mt-lg"><q-icon name="sym_r_bar_chart" />{{ $t('report.perDay') }}</div>
    <div class="chart glass" role="img" :aria-label="$t('report.perDay')">
      <div v-for="d in series" :key="d.day" class="chart__col">
        <div class="chart__bar" :style="{ height: `${(d.minutes / maxMinutes) * 100}%` }">
          <q-tooltip>{{ prefs.formatDate(d.day, { day: 'numeric', month: 'short' }) }}: {{ fmtMinutes(d.minutes) }}</q-tooltip>
        </div>
      </div>
      <div v-if="!totals.minutes" class="chart__empty text-muted">{{ $t('report.empty') }}</div>
    </div>

    <!-- по книги -->
    <div v-if="report?.books?.length" class="card-kicker q-mt-lg"><q-icon name="sym_r_menu_book" />{{ $t('report.byBook') }}</div>
    <div class="list">
      <div v-for="b in report?.books ?? []" :key="b.slug" class="list__row glass">
        <div class="list__title">{{ books.bySlug(b.slug)?.title ?? b.slug }}</div>
        <div class="list__cells">
          <span><q-icon name="sym_r_timer" />{{ fmtMinutes(b.minutes) }}</span>
          <span v-if="b.tasks"><q-icon name="sym_r_task_alt" />{{ b.tasks_correct }}/{{ b.tasks }}</span>
          <span><q-icon name="sym_r_bookmark" />{{ b.chapters }}</span>
          <span class="text-muted">{{ $t('report.last', { date: prefs.formatDate(b.last_played, { day: 'numeric', month: 'short' }) }) }}</span>
        </div>
      </div>
    </div>
    <p class="text-caption text-muted q-mt-md">{{ $t('report.note') }}</p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { useFamilyStore } from '@/stores/family.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { rpc } from '@/lib/supabase.js'
import { isConfigured } from '@/config/app.js'
import PerkLock from '@/components/PerkLock.vue'
import ProfileChips from '@/components/ProfileChips.vue'

const { t } = useI18n()
const auth = useAuthStore()
const books = useBooksStore()
const family = useFamilyStore()
const prefs = usePrefsStore()

const profileId = ref(null)
const days = ref(30)
const report = ref(null)

onMounted(async () => {
  await Promise.all([family.load(), books.load()])
  // отчетът е за децата – по подразбиране първото дете
  profileId.value = family.profiles.find((p) => !p.is_owner)?.id ?? family.profiles[0]?.id ?? null
})

watch([profileId, days], load)

async function load() {
  if (!profileId.value || !isConfigured) return
  try {
    report.value = await rpc('get_profile_report', { p_profile: profileId.value, p_days: days.value })
  } catch (e) {
    console.warn('get_profile_report', e.message)
    report.value = null
  }
}

const profileName = computed(() => family.profiles.find((p) => p.id === profileId.value)?.name ?? '')

const totals = computed(() => {
  const list = report.value?.books ?? []
  const sum = (k) => list.reduce((s, b) => s + Number(b[k] || 0), 0)
  const tasks = sum('tasks')
  const tasksCorrect = sum('tasks_correct')
  return {
    minutes: sum('minutes'),
    tasks,
    tasksCorrect,
    correctPct: tasks ? Math.round((tasksCorrect / tasks) * 100) : 0,
    chapters: sum('chapters')
  }
})

// всеки ден от периода, и тези без игра
const series = computed(() => {
  const map = new Map((report.value?.by_day ?? []).map((d) => [String(d.day).slice(0, 10), Number(d.minutes)]))
  const out = []
  const today = new Date()
  for (let i = days.value - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    out.push({ day: key, minutes: map.get(key) ?? 0 })
  }
  return out
})
const maxMinutes = computed(() => Math.max(10, ...series.value.map((d) => d.minutes)))

function fmtMinutes(m) {
  const n = Number(m || 0)
  if (n < 60) return t('report.min', { n })
  return t('report.hours', { h: Math.floor(n / 60), m: n % 60 })
}

const print = () => window.print()
</script>

<style lang="scss" scoped>
.toggle {
  border: 1px solid var(--line);
}

.report__who {
  font-family: var(--font-display);
  margin: 0 0 12px;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;

  @media (max-width: 767px) {
    grid-template-columns: repeat(2, 1fr);
  }
}

.tile {
  padding: 16px;
  display: grid;
  gap: 2px;

  .q-icon {
    color: var(--gold);
    font-size: 22px;
  }

  &__value {
    font-size: 1.6rem;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
}

.chart {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 160px;
  padding: 16px;

  &__col {
    flex: 1;
    height: 100%;
    display: flex;
    align-items: flex-end;
  }

  &__bar {
    width: 100%;
    min-height: 2px;
    border-radius: 4px 4px 1px 1px;
    background: linear-gradient(180deg, var(--gold), color-mix(in srgb, var(--gold) 40%, transparent));
  }

  &__empty {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    text-align: center;
    padding: 0 20px;
  }
}

.list {
  display: grid;
  gap: 8px;

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    flex-wrap: wrap;
  }

  &__title {
    font-weight: 700;
  }

  &__cells {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    font-size: 0.9rem;

    span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .q-icon {
      color: var(--gold);
    }
  }
}

.print-only {
  display: none;
}

@media print {
  .print-only {
    display: block;
  }
}
</style>
