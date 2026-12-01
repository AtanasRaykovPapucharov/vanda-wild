<!-- Admin → Studio: публикуваните книги-игри и одобрението за Библиотеката -->
<template>
  <div>
    <div class="adm-toolbar">
      <q-btn-toggle v-model="filter" rounded unelevated no-caps toggle-color="warning" toggle-text-color="dark" class="adm-toggle"
        :options="[{ value: 'pending', label: $t('admin.studio.fPending', { n: counts.pending }) }, { value: 'all', label: $t('admin.studio.fAll', { n: items.length }) }]" />
      <q-space />
      <q-btn flat round dense icon="sym_r_refresh" :loading="loading" :aria-label="$t('admin.refresh')" @click="load" />
    </div>

    <div v-if="error" class="adm-empty">{{ error }}</div>
    <div v-else-if="!loading && !shown.length" class="adm-empty">{{ filter === 'pending' ? $t('admin.studio.noPending') : $t('admin.studio.empty') }}</div>

    <div class="adm-list">
      <article v-for="s in shown" :key="s.id" class="adm-card glass st">
        <div class="st__cover"><BookCover :book="makeCover({ id: s.id, cover: s.cover, title: s.title })" /></div>
        <div class="col">
          <div class="adm-card__top">
            <span class="adm-pill" :class="`adm-pill--st-${s.visibility === 'public' ? s.review_status : 'link'}`">{{ statusLabel(s) }}</span>
            <span class="text-caption text-muted">{{ prefs.formatDate(s.published_at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }}</span>
          </div>
          <div class="adm-card__title">{{ s.title || $t('builder.noTitle') }}</div>
          <div class="text-caption text-muted">{{ s.author }} · {{ $t('admin.studio.meta', { p: s.parts, r: s.readers }) }}</div>
          <div v-if="s.review_note" class="text-caption q-mt-xs">„{{ s.review_note }}“</div>
          <div class="row q-gutter-sm q-mt-sm">
            <q-btn flat rounded no-caps dense icon="sym_r_menu_book" :label="$t('admin.studio.read')" :href="`/read/${s.id}`" target="_blank" />
            <template v-if="s.visibility === 'public' || s.review_status === 'rejected'">
              <q-btn v-if="s.review_status !== 'approved'" unelevated rounded no-caps dense class="btn-gold q-px-md" icon="sym_r_check" :label="$t('admin.studio.approve')" :loading="busy === s.id + 'a'" @click="review(s, 'approved')" />
              <q-btn v-if="s.review_status !== 'rejected'" flat rounded no-caps dense color="negative" icon="sym_r_block" :label="$t('admin.studio.reject')" :loading="busy === s.id + 'r'" @click="reject(s)" />
            </template>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import BookCover from '@/components/BookCover.vue'
import { coverBook as makeCover } from '@/builder/cover.js'
import { supabase } from '@/lib/supabase.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'

const $q = useQuasar()
const { t } = useI18n()
const prefs = usePrefsStore()
const errorText = useErrorText()
const items = ref([])
const loading = ref(false)
const error = ref('')
const busy = ref('')
const filter = ref('pending')

const counts = computed(() => ({ pending: items.value.filter((s) => s.visibility === 'public' && s.review_status === 'pending').length }))
const shown = computed(() => (filter.value === 'pending' ? items.value.filter((s) => s.visibility === 'public' && s.review_status === 'pending') : items.value))
const statusLabel = (s) => (s.visibility === 'public' ? t(`admin.studio.st.${s.review_status}`) : s.review_status === 'rejected' ? t('admin.studio.st.rejected') : t('admin.studio.st.link'))

async function load() {
  loading.value = true
  error.value = ''
  try {
    const { data, error: err } = await supabase.rpc('admin_story_reviews')
    if (err) throw err
    items.value = data ?? []
    if (filter.value === 'pending' && !counts.value.pending) filter.value = 'all'
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}

async function review(s, status, note = null) {
  busy.value = s.id + (status === 'approved' ? 'a' : 'r')
  try {
    const { error: err } = await supabase.rpc('admin_review_story', { p_id: s.id, p_status: status, p_note: note })
    if (err) throw err
    $q.notify({ type: 'positive', message: t(status === 'approved' ? 'admin.studio.approved' : 'admin.studio.rejected') })
    await load()
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    busy.value = ''
  }
}

function reject(s) {
  $q.dialog({
    title: t('admin.studio.rejectTitle'),
    message: t('admin.studio.rejectHint'),
    prompt: { model: '', type: 'textarea', outlined: true, counter: true, maxlength: 500 },
    class: 'gbh-dialog',
    ok: { label: t('admin.studio.reject'), unelevated: true, rounded: true, noCaps: true, color: 'negative' },
    cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
  }).onOk((note) => review(s, 'rejected', note))
}

onMounted(load)
</script>

<style lang="scss" scoped>
.st {
  display: flex;
  gap: 16px;

  &__cover {
    width: 64px;
    flex: none;
  }
}
</style>
