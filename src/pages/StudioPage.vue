<!-- Game Book Studio – „Моите книги-игри“ (засега само за админ) -->
<template>
  <q-page class="page-container studio">
    <header class="studio__head">
      <div>
        <div class="section-kicker rise">{{ $t('builder.kicker') }}</div>
        <h1 class="studio__title rise" style="--d: 80ms">{{ $t('builder.title') }}</h1>
        <p class="text-muted rise" style="--d: 140ms">{{ $t('builder.lead') }}</p>
      </div>
      <div class="studio__actions rise">
        <q-btn flat rounded no-caps size="lg" icon="sym_r_menu_book" :label="$t('builder.guide')" to="/studio/guide" />
        <q-btn outline rounded no-caps size="lg" icon="sym_r_download" :label="$t('builder.import')" @click="importOpen = true" />
        <q-btn unelevated rounded no-caps size="lg" class="btn-gold" icon="sym_r_add" :label="$t('builder.new')" :loading="creating" @click="create" />
      </div>
    </header>

    <div v-if="error" class="adm-empty">{{ error }}</div>

    <div v-else-if="studio.loaded && !studio.list.length" class="studio__empty glass">
      <q-icon name="sym_r_auto_stories" size="44px" class="text-gold" />
      <div class="text-h6">{{ $t('builder.emptyT') }}</div>
      <p class="text-muted">{{ $t('builder.emptyD') }} <router-link to="/studio/guide" class="text-gold">{{ $t('builder.guideHint') }}</router-link></p>
      <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_add" :label="$t('builder.new')" :loading="creating" @click="create" />
    </div>

    <div class="studio__grid">
      <article v-for="s in studio.list" :key="s.id" class="story glass hover-lift">
        <router-link :to="`/studio/${s.id}`" class="story__cover">
          <BookCover :book="coverBook(s)" />
        </router-link>
        <div class="story__body">
          <router-link :to="`/studio/${s.id}`" class="story__name">{{ s.title || $t('builder.noTitle') }}</router-link>
          <span class="story__status" :class="`is-${publishStatus(s).cls}`">
            <q-icon :name="publishStatus(s).icon" size="14px" />{{ $t(`builder.pub.status.${publishStatus(s).key}`) }}
            <q-icon v-if="s.visibility !== 'private' && hasChanges(s)" name="sym_r_edit" size="13px"><q-tooltip>{{ $t('builder.pub.btnUpdate') }}</q-tooltip></q-icon>
          </span>
          <div class="text-caption text-muted">{{ $t('builder.edited', { date: prefs.formatDate(s.updated_at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }) }}</div>
          <div class="story__actions">
            <q-btn unelevated rounded no-caps dense class="btn-ghost q-px-sm" icon="sym_r_edit" :label="$t('builder.edit')" :to="`/studio/${s.id}`" />
            <q-btn unelevated rounded no-caps dense class="btn-gold story__pub q-px-sm" icon="sym_r_publish" :label="$t('builder.publishBtn')" @click="pubId = s.id" />
            <q-btn flat round dense icon="sym_r_more_vert" :aria-label="$t('builder.more')">
              <q-menu anchor="bottom right" self="top right">
                <q-list dense style="min-width: 200px">
                  <q-item v-close-popup clickable :to="`/read/${s.id}?draft=1`">
                    <q-item-section avatar><q-icon name="sym_r_play_arrow" /></q-item-section>
                    <q-item-section>{{ $t('builder.play') }}</q-item-section>
                  </q-item>
                  <q-item v-close-popup clickable :to="`/studio/${s.id}/print`">
                    <q-item-section avatar><q-icon name="sym_r_print" /></q-item-section>
                    <q-item-section>{{ $t('builder.dl.print.t') }}</q-item-section>
                  </q-item>
                  <q-item v-close-popup clickable @click="studio.exportStory(s.id)">
                    <q-item-section avatar><q-icon name="sym_r_file_save" /></q-item-section>
                    <q-item-section>{{ $t('builder.exportJson') }}</q-item-section>
                  </q-item>
                  <q-item v-close-popup clickable @click="duplicate(s)">
                    <q-item-section avatar><q-icon name="sym_r_content_copy" /></q-item-section>
                    <q-item-section>{{ $t('builder.duplicate') }}</q-item-section>
                  </q-item>
                  <q-separator />
                  <q-item v-close-popup clickable class="text-negative" @click="remove(s)">
                    <q-item-section avatar><q-icon name="sym_r_delete" color="negative" /></q-item-section>
                    <q-item-section>{{ $t('admin.delete') }}</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </div>
        </div>
      </article>
    </div>

    <PublishDialog v-if="pubId" :model-value="Boolean(pubId)" :story-id="pubId" @update:model-value="(v) => !v && (pubId = '')" @changed="load" />

    <!-- внос на готова книга-игра -->
    <q-dialog v-model="importOpen">
      <q-card class="gbh-dialog studio-import">
        <q-card-section>
          <div class="text-h6">{{ $t('builder.importTitle') }}</div>
          <div class="text-muted q-mt-xs">{{ $t('builder.importLead') }}</div>
        </q-card-section>
        <q-card-section class="q-pt-none column q-gutter-y-sm">
          <div class="text-caption text-muted text-uppercase text-weight-bold">{{ $t('builder.importReady') }}</div>
          <div v-for="b in READY" :key="b.key" class="studio-import__book">
            <div class="studio-import__cover"><BookCover :book="b.cover" /></div>
            <div class="col">
              <div class="text-weight-bold">{{ b.title[prefs.locale] ?? b.title.bg }}</div>
              <div class="text-caption text-muted">{{ b.from }}</div>
              <div class="text-caption">{{ $t('builder.importStats', { c: b.chapters, p: b.parts }) }}</div>
            </div>
            <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_download" :label="$t('builder.importBtn')" :loading="importing === b.key" @click="importReady(b)" />
          </div>
          <q-separator spaced />
          <div class="text-caption text-muted text-uppercase text-weight-bold">{{ $t('builder.importFile') }}</div>
          <q-file v-model="file" outlined dense accept=".json,application/json" :label="$t('builder.importFileHint')" clearable>
            <template #prepend><q-icon name="sym_r_upload_file" /></template>
          </q-file>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat rounded no-caps :label="$t('books.cancel')" />
          <q-btn unelevated rounded no-caps class="btn-gold" :label="$t('builder.importBtn')" :disable="!file" :loading="importing === 'file'" @click="importFile" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useStudioStore } from '@/stores/studio.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'
import BookCover from '@/components/BookCover.vue'
import { coverBook as makeCover } from '@/builder/cover.js'
import { LANGS } from '@/builder/format.js'
import { hasChanges, publishStatus } from '@/builder/publish.js'
import PublishDialog from '@/components/builder/PublishDialog.vue'

const $q = useQuasar()
const { t } = useI18n()
const router = useRouter()
const studio = useStudioStore()
const prefs = usePrefsStore()
const errorText = useErrorText()
const creating = ref(false)
const importOpen = ref(false)
const pubId = ref('')
const importing = ref('')
const file = ref(null)

// готови книги-игри за внос (JSON-ът се зарежда чак при натискане – отделен файл)
const READY = [
  {
    key: 'tefter',
    title: { bg: 'Тефтерът', en: 'The Ledger' },
    from: 'github.com/AtanasRaykovPapucharov/tefter',
    chapters: 10,
    parts: 145,
    cover: { slug: 'tefter', title: 'Тефтерът', art: 'ledger' },
    load: () => import('@/builder/imports/tefter.json')
  }
]

async function doImport(key, getData) {
  importing.value = key
  try {
    const data = await getData()
    const id = await studio.importStory(data)
    importOpen.value = false
    $q.notify({ type: 'positive', icon: 'sym_r_task_alt', message: t('builder.importOk') })
    await load()
    router.push(`/studio/${id}`)
  } catch (e) {
    $q.notify({ type: 'negative', message: e.message === 'bad_story' || e instanceof SyntaxError ? t('builder.importBad') : errorText(e) })
  } finally {
    importing.value = ''
  }
}
const importReady = (b) => doImport(b.key, async () => (await b.load()).default)
const importFile = () => doImport('file', async () => JSON.parse(await file.value.text()))
const error = ref('')

const coverBook = (s) => makeCover({ id: s.id, cover: s.cover, title: s.title || t('builder.noTitle'), subtitle: s.subtitle })

async function load() {
  try {
    await studio.load()
  } catch (e) {
    error.value = errorText(e)
  }
}

async function create() {
  creating.value = true
  try {
    const lang = LANGS.includes(prefs.locale) ? prefs.locale : 'bg'
    const pick = (key) => Object.fromEntries(LANGS.map((l) => [l, t(`builder.${key}`, {}, { locale: l })]))
    const id = await studio.create({ lang, pick })
    router.push(`/studio/${id}`)
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    creating.value = false
  }
}

async function duplicate(s) {
  try {
    await studio.duplicate(s.id, t('builder.copySuffix'))
    load()
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  }
}

function remove(s) {
  $q.dialog({
    title: t('builder.deleteTitle'),
    message: s.title,
    class: 'gbh-dialog',
    ok: { label: t('admin.delete'), unelevated: true, rounded: true, noCaps: true, color: 'negative' },
    cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
  }).onOk(async () => {
    try {
      await studio.remove(s.id)
    } catch (e) {
      $q.notify({ type: 'negative', message: errorText(e) })
    }
  })
}

onMounted(load)
</script>

<style lang="scss" scoped>
.story__status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
  margin: 2px 0 4px;
  padding: 1px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--muted);
  background: var(--surface-hover, rgba(255, 255, 255, 0.06));

  &.is-link {
    color: #10154a;
    background: #c9d1ff;
  }

  &.is-public {
    color: #0b2a20;
    background: #8ff0d0;
  }

  &.is-pending {
    color: #2a1a05;
    background: #ffd98f;
  }

  &.is-rejected {
    color: #3a0a14;
    background: #ffb3c2;
  }
}

.studio-import {
  width: min(560px, 94vw);

  &__book {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px;
    border-radius: 14px;
    border: 1px solid var(--line);
  }

  &__cover {
    width: 56px;
    flex: none;
  }
}

.studio__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.studio {
  padding-top: 40px;
  padding-bottom: 60px;

  &__head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 28px;
  }

  &__title {
    font-size: clamp(2.2rem, 5vw, 3.4rem);
    margin: 6px 0 8px;
  }

  &__empty {
    display: grid;
    justify-items: center;
    gap: 8px;
    padding: 40px 24px;
    text-align: center;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 18px;
  }
}

.story {
  display: flex;
  gap: 16px;
  padding: 16px;

  &__cover {
    width: 96px;
    flex: none;
    display: block;
  }

  &__body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__name {
    font-weight: 700;
    font-size: 1.05rem;
    color: var(--text);
    text-decoration: none;
    line-height: 1.25;
  }

  &__actions {
    margin-top: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding-top: 10px;
  }
}
</style>
