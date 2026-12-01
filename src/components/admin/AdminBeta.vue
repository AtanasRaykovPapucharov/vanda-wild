<template>
  <div>
    <div class="adm-toolbar">
      <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_add" :label="$t('admin.beta.new')" @click="openNew" />
      <q-btn flat round dense icon="sym_r_refresh" :loading="loading" :aria-label="$t('admin.refresh')" @click="load" />
    </div>

    <div v-if="!loading && !drafts.length" class="adm-empty">{{ $t('admin.beta.empty') }}</div>

    <div class="adm-list">
      <article v-for="d in drafts" :key="d.id" class="adm-card glass">
        <div class="adm-card__top">
          <span class="adm-pill" :class="`adm-pill--${isOpen(d) ? 'open' : 'closed'}`">
            {{ $t(`admin.polls.state.${isOpen(d) ? 'open' : 'closed'}`) }}
          </span>
          <span v-if="d.book_slug" class="tag">{{ bookTitle(d.book_slug) }}</span>
          <span v-if="d.closes_at" class="text-muted text-caption">{{ $t('admin.polls.until', { date: prefs.formatDate(d.closes_at, dateOpts) }) }}</span>
          <q-space />
          <q-btn flat dense round size="sm" icon="sym_r_open_in_new" :href="d.url" target="_blank" :aria-label="$t('admin.beta.open')" />
          <q-btn flat dense round size="sm" icon="sym_r_delete" color="negative" :aria-label="$t('admin.delete')" @click="remove(d)" />
        </div>
        <h3 class="adm-card__title">{{ d.title }}</h3>
        <p v-if="d.description" class="text-muted q-mb-sm">{{ d.description }}</p>

        <div class="fb-head">
          <q-icon name="sym_r_star" color="warning" />
          <strong>{{ avg(d) }}</strong>
          <span class="text-muted">· {{ $t('admin.beta.count', { n: d.beta_feedback?.length ?? 0 }) }}</span>
        </div>
        <div v-for="f in d.beta_feedback ?? []" :key="f.id" class="fb">
          <div class="fb__stars">{{ '★'.repeat(f.rating) }}<span class="text-muted">{{ '★'.repeat(5 - f.rating) }}</span></div>
          <div class="fb__text">{{ f.text }}</div>
          <div class="text-caption text-muted">{{ prefs.formatDate(f.created_at, dateOpts) }}</div>
        </div>
      </article>
    </div>

    <q-dialog v-model="dialog" class="gbh-dialog">
      <q-card class="adm-dialog glass-strong">
        <q-form @submit.prevent="create">
          <q-card-section>
            <div class="text-h6 font-display">{{ $t('admin.beta.new') }}</div>
          </q-card-section>
          <q-card-section class="stack-form">
            <q-select v-model="form.book" outlined emit-value map-options :options="bookOptions" :label="$t('admin.book')" />
            <q-input v-model="form.title" outlined :label="$t('admin.beta.titleBg')" :rules="[(v) => !!v?.trim() || $t('admin.required')]" />
            <q-input v-model="form.title_en" outlined :label="$t('admin.beta.titleEn')" />
            <q-input v-model="form.description" outlined autogrow :label="$t('admin.polls.description')" />
            <q-input
              v-model="form.url"
              outlined
              type="url"
              :label="$t('admin.beta.url')"
              :rules="[(v) => /^https?:\/\/.+/.test(v || '') || $t('admin.beta.urlRule')]"
            />
            <q-input v-model="form.closes" outlined type="date" stack-label :label="$t('admin.beta.closes')" clearable />
          </q-card-section>
          <q-card-actions align="right" class="q-pa-md">
            <q-btn v-close-popup flat rounded no-caps :label="$t('books.cancel')" />
            <q-btn type="submit" unelevated rounded no-caps class="btn-gold" :label="$t('admin.create')" :loading="saving" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase.js'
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
const drafts = ref([])
const loading = ref(false)
const dialog = ref(false)
const saving = ref(false)
const blank = () => ({ book: '', title: '', title_en: '', description: '', url: '', closes: '' })
const form = reactive(blank())

const isOpen = (d) => !d.closes_at || new Date(d.closes_at).getTime() > Date.now()
const avg = (d) => {
  const f = d.beta_feedback ?? []
  return f.length ? (f.reduce((s, x) => s + x.rating, 0) / f.length).toFixed(1) : '–'
}

async function load() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('beta_drafts')
      .select('id, book_slug, title, title_en, description, url, opens_at, closes_at, beta_feedback(id, rating, text, created_at)')
      .order('opens_at', { ascending: false })
    if (error) throw error
    drafts.value = data ?? []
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
    const { error } = await supabase.from('beta_drafts').insert({
      book_slug: form.book || null,
      title: form.title.trim(),
      title_en: form.title_en.trim() || null,
      description: form.description.trim() || null,
      url: form.url.trim(),
      closes_at: form.closes ? new Date(`${form.closes}T23:59:59`).toISOString() : null
    })
    if (error) throw error
    dialog.value = false
    $q.notify({ type: 'positive', message: t('admin.saved') })
    load()
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    saving.value = false
  }
}

function remove(d) {
  $q.dialog({
    title: t('admin.beta.deleteTitle'),
    message: d.title,
    class: 'gbh-dialog',
    ok: { label: t('admin.delete'), unelevated: true, rounded: true, noCaps: true, color: 'negative' },
    cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
  }).onOk(async () => {
    const { error } = await supabase.from('beta_drafts').delete().eq('id', d.id)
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
.fb-head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 8px 0 6px;
}

.fb {
  padding: 10px 0;
  border-top: 1px solid var(--line);

  &__stars {
    color: var(--gold);
    letter-spacing: 2px;
    font-size: 0.9rem;
  }

  &__text {
    white-space: pre-wrap;
    margin: 2px 0;
  }
}
</style>
