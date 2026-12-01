<template>
  <div>
    <div class="adm-toolbar">
      <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_add" :label="$t('admin.polls.new')" @click="openNew" />
      <q-btn flat round dense icon="sym_r_refresh" :loading="loading" :aria-label="$t('admin.refresh')" @click="load" />
    </div>

    <div v-if="!loading && !polls.length" class="adm-empty">{{ $t('admin.polls.empty') }}</div>

    <div class="adm-list">
      <article v-for="p in polls" :key="p.id" class="adm-card glass">
        <div class="adm-card__top">
          <span class="adm-pill" :class="`adm-pill--${state(p)}`">{{ $t(`admin.polls.state.${state(p)}`) }}</span>
          <span v-if="p.book_slug" class="tag">{{ bookTitle(p.book_slug) }}</span>
          <span class="text-muted text-caption">{{ $t('admin.polls.until', { date: prefs.formatDate(p.closes_at, dateOpts) }) }}</span>
          <q-space />
          <q-btn v-if="state(p) === 'open'" flat dense rounded no-caps size="sm" icon="sym_r_stop_circle" :label="$t('admin.polls.closeNow')" @click="closeNow(p)" />
          <q-btn flat dense round size="sm" icon="sym_r_delete" color="negative" :aria-label="$t('admin.delete')" @click="remove(p)" />
        </div>
        <h3 class="adm-card__title">{{ p.question }}</h3>
        <div v-if="p.question_en" class="text-caption text-muted">EN: {{ p.question_en }}</div>
        <p v-if="p.description" class="text-muted q-mt-xs q-mb-none">{{ p.description }}</p>

        <div class="results">
          <div v-for="o in sorted(p.poll_options)" :key="o.id" class="results__row">
            <div class="results__label">
              <span>{{ o.label }}</span>
              <span class="text-muted">{{ votes(p, o) }} · {{ pct(p, o) }}%</span>
            </div>
            <div class="results__track"><div class="results__fill" :style="{ width: `${pct(p, o)}%` }" /></div>
          </div>
          <div class="text-caption text-muted">{{ $t('admin.polls.total', { n: results[p.id]?.total ?? 0 }) }}</div>
        </div>
      </article>
    </div>

    <!-- ново гласуване -->
    <q-dialog v-model="dialog" class="gbh-dialog">
      <q-card class="adm-dialog glass-strong">
        <q-form @submit.prevent="create">
          <q-card-section>
            <div class="text-h6 font-display">{{ $t('admin.polls.new') }}</div>
          </q-card-section>
          <q-card-section class="stack-form">
            <q-select v-model="form.book" outlined emit-value map-options :options="bookOptions" :label="$t('admin.book')" />
            <q-input v-model="form.question" outlined :label="$t('admin.polls.question')" :rules="[(v) => (v?.trim().length ?? 0) >= 3 || $t('admin.required')]" />
            <q-input v-model="form.question_en" outlined :label="$t('admin.polls.questionEn')" />
            <q-input v-model="form.description" outlined autogrow :label="$t('admin.polls.description')" />
            <q-input v-model="form.closes" outlined type="date" :label="$t('admin.polls.closes')" stack-label :rules="[(v) => !!v || $t('admin.required')]" />

            <div class="text-caption text-muted">{{ $t('admin.polls.options') }}</div>
            <div v-for="(o, i) in form.options" :key="i" class="opt">
              <q-input v-model="o.label" outlined dense class="col" :label="$t('admin.polls.option', { n: i + 1 })" />
              <q-input v-model="o.label_en" outlined dense class="col" label="EN" />
              <q-btn flat round dense icon="sym_r_close" :disable="form.options.length <= 2" @click="form.options.splice(i, 1)" />
            </div>
            <div>
              <q-btn flat rounded no-caps icon="sym_r_add" :label="$t('admin.polls.addOption')" :disable="form.options.length >= 6" @click="form.options.push({ label: '', label_en: '' })" />
            </div>
          </q-card-section>
          <q-card-actions align="right" class="q-pa-md">
            <q-btn v-close-popup flat rounded no-caps :label="$t('books.cancel')" />
            <q-btn type="submit" unelevated rounded no-caps class="btn-gold" :label="$t('admin.create')" :loading="saving" :disable="filledOptions.length < 2" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { supabase, rpc } from '@/lib/supabase.js'
import { useBooksStore } from '@/stores/books.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { useBookOptions } from './useBookOptions.js'

const $q = useQuasar()
const { t } = useI18n()
const books = useBooksStore()
const prefs = usePrefsStore()
const errorText = useErrorText()
const { bookOptions, bookTitle } = useBookOptions()

const dateOpts = { day: 'numeric', month: 'short', year: 'numeric' }
const polls = ref([])
const results = ref({})
const loading = ref(false)
const dialog = ref(false)
const saving = ref(false)

const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)
const blank = () => ({
  book: '',
  question: '',
  question_en: '',
  description: '',
  closes: inDays(7),
  options: [
    { label: '', label_en: '' },
    { label: '', label_en: '' }
  ]
})
const form = reactive(blank())
const filledOptions = computed(() => form.options.filter((o) => o.label.trim()))

const state = (p) => {
  const now = Date.now()
  if (new Date(p.opens_at).getTime() > now) return 'scheduled'
  return new Date(p.closes_at).getTime() > now ? 'open' : 'closed'
}
const sorted = (opts) => [...(opts ?? [])].sort((a, b) => a.sort_order - b.sort_order)
const votes = (p, o) => results.value[p.id]?.options?.find((x) => x.id === o.id)?.votes ?? 0
const pct = (p, o) => {
  const total = results.value[p.id]?.total ?? 0
  return total ? Math.round((votes(p, o) / total) * 100) : 0
}

async function load() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('polls')
      .select('id, book_slug, question, question_en, description, opens_at, closes_at, created_at, poll_options(id, label, label_en, sort_order)')
      .order('created_at', { ascending: false })
    if (error) throw error
    polls.value = data ?? []
    const pairs = await Promise.all(polls.value.map(async (p) => [p.id, await rpc('get_poll_results', { p_poll: p.id }).catch(() => null)]))
    results.value = Object.fromEntries(pairs)
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    loading.value = false
  }
}

function openNew() {
  Object.assign(form, blank())
  dialog.value = true
}

async function create() {
  saving.value = true
  try {
    const { data: poll, error } = await supabase
      .from('polls')
      .insert({
        book_slug: form.book || null,
        question: form.question.trim(),
        question_en: form.question_en.trim() || null,
        description: form.description.trim() || null,
        // до края на избрания ден
        closes_at: new Date(`${form.closes}T23:59:59`).toISOString()
      })
      .select('id')
      .single()
    if (error) throw error
    const rows = filledOptions.value.map((o, i) => ({
      poll_id: poll.id,
      label: o.label.trim(),
      label_en: o.label_en.trim() || null,
      sort_order: i + 1
    }))
    const r = await supabase.from('poll_options').insert(rows)
    if (r.error) throw r.error
    dialog.value = false
    $q.notify({ type: 'positive', message: t('admin.saved') })
    load()
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    saving.value = false
  }
}

async function closeNow(p) {
  const { error } = await supabase.from('polls').update({ closes_at: new Date().toISOString() }).eq('id', p.id)
  if (error) $q.notify({ type: 'negative', message: errorText(error) })
  else load()
}

function remove(p) {
  $q.dialog({
    title: t('admin.polls.deleteTitle'),
    message: p.question,
    class: 'gbh-dialog',
    ok: { label: t('admin.delete'), unelevated: true, rounded: true, noCaps: true, color: 'negative' },
    cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
  }).onOk(async () => {
    const { error } = await supabase.from('polls').delete().eq('id', p.id)
    if (error) $q.notify({ type: 'negative', message: errorText(error) })
    else load()
  })
}

onMounted(() => {
  books.load()
  load()
})
</script>

<style lang="scss" scoped>
.results {
  margin-top: 14px;
  display: grid;
  gap: 10px;

  &__label {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 0.92rem;
    margin-bottom: 4px;
  }

  &__track {
    height: 8px;
    border-radius: 999px;
    background: var(--surface-hover);
    overflow: hidden;
  }

  &__fill {
    height: 100%;
    border-radius: 999px;
    background: var(--gold-grad);
    transition: width 0.4s var(--ease-out);
  }
}

.opt {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
