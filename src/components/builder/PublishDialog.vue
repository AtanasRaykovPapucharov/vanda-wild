<!-- „Публикувай и свали“: кой може да чете книгата-игра, линк, статистика и сваляне (сайт, печат/PDF, JSON) -->
<template>
  <q-dialog :model-value="modelValue" @update:model-value="(v) => emit('update:modelValue', v)" @before-show="open">
    <q-card class="gbh-dialog pub">
      <!-- заглавие -->
      <div class="pub__head">
        <div class="pub__cover"><BookCover v-if="row" :book="coverBook" /></div>
        <div class="col">
          <div class="pub__title ellipsis">{{ row?.title || $t('builder.noTitle') }}</div>
          <span v-if="row" class="pub__status" :class="`is-${status.cls}`"><q-icon :name="status.icon" size="15px" />{{ $t(`builder.pub.status.${status.key}`) }}</span>
        </div>
        <q-btn v-close-popup flat round dense icon="sym_r_close" :aria-label="$t('builder.pub.close')" />
      </div>

      <q-tabs v-model="tab" dense no-caps inline-label align="left" active-color="warning" indicator-color="warning" class="pub__tabs">
        <q-tab name="publish" icon="sym_r_public" :label="$t('builder.pub.tabPublish')" />
        <q-tab name="download" icon="sym_r_download" :label="$t('builder.pub.tabDownload')" />
      </q-tabs>

      <q-card-section class="pub__body">
        <div v-if="!row" class="flex flex-center q-pa-lg"><q-spinner-dots size="32px" color="warning" /></div>

        <!-- ПУБЛИКУВАЙ -->
        <template v-else-if="tab === 'publish'">
          <div v-if="changes" class="pub__note pub__note--changes">
            <q-icon name="sym_r_edit" size="18px" />
            <span>{{ $t('builder.pub.changes', { date: when(row.published_at) }) }}</span>
          </div>
          <div v-if="row.review_status === 'rejected'" class="pub__note pub__note--bad">
            <q-icon name="sym_r_block" size="18px" />
            <span>{{ $t('builder.pub.rejected') }}<template v-if="row.review_note"> „{{ row.review_note }}“</template></span>
          </div>
          <div v-else-if="row.visibility === 'public' && row.review_status === 'pending'" class="pub__note">
            <q-icon name="sym_r_hourglass_top" size="18px" />
            <span>{{ $t('builder.pub.pending') }}</span>
          </div>

          <div class="pub__label">{{ $t('builder.pub.who') }}</div>
          <div class="pub__options" role="radiogroup">
            <button
              v-for="v in VISIBILITY"
              :key="v.key"
              class="pub__opt"
              :class="{ 'is-on': choice === v.key, 'is-current': row.visibility === v.key && (v.key === 'private' || row.published_at) }"
              role="radio"
              :aria-checked="choice === v.key"
              @click="choice = v.key"
            >
              <q-icon :name="v.icon" size="22px" class="pub__opticon" />
              <span class="pub__optt">{{ $t(`builder.pub.vis.${v.key}.t`) }}</span>
              <span class="pub__optd">{{ v.key === 'public' && auth.isAdmin ? $t('builder.pub.vis.public.dAdmin') : $t(`builder.pub.vis.${v.key}.d`) }}</span>
              <q-icon v-if="choice === v.key" name="sym_r_check_circle" size="18px" class="pub__optcheck" />
            </button>
          </div>

          <div class="pub__actions">
            <span class="text-caption text-muted">{{ row.published_at ? $t('builder.pub.lastPublished', { date: when(row.published_at) }) : $t('builder.pub.never') }}</span>
            <q-space />
            <q-btn unelevated rounded no-caps :class="primary.gold ? 'btn-gold' : 'btn-ghost'" :icon="primary.icon" :label="primary.label" :disable="primary.disabled" :loading="busy" @click="publish" />
          </div>

          <!-- линк -->
          <template v-if="link">
            <div class="pub__label">{{ $t('builder.pub.link') }}</div>
            <div class="pub__link">
              <q-input :model-value="link" readonly outlined dense class="col" @focus="(e) => e.target.select()" />
              <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_content_copy" :label="$t('builder.pub.copy')" @click="copy" />
              <q-btn v-if="canShare" flat round dense icon="sym_r_ios_share" :aria-label="$t('builder.pub.share')" @click="share">
                <q-tooltip>{{ $t('builder.pub.share') }}</q-tooltip>
              </q-btn>
              <q-btn flat round dense icon="sym_r_open_in_new" :href="link" target="_blank" :aria-label="$t('builder.pub.open')">
                <q-tooltip>{{ $t('builder.pub.open') }}</q-tooltip>
              </q-btn>
            </div>
            <div class="text-caption text-muted">{{ $t('builder.pub.linkHint') }}</div>
          </template>

          <!-- статистика -->
          <template v-if="row.published_at && row.visibility !== 'private'">
            <div class="pub__label">{{ $t('builder.pub.stats') }}</div>
            <div v-if="stats" class="pub__kpis">
              <div v-for="k in KPIS" :key="k.key" class="pub__kpi">
                <q-icon :name="k.icon" size="18px" />
                <b>{{ stats[k.key] }}</b>
                <span>{{ $t(`builder.pub.kpi.${k.key}`) }}</span>
              </div>
            </div>
            <div v-if="endingRows.length" class="pub__endings">
              <div v-for="e in endingRows" :key="e.id" class="pub__ending">
                <span class="ellipsis">{{ e.label }}</span>
                <div class="pub__bar"><i :style="{ width: `${e.pct}%`, background: e.color }" /></div>
                <b>{{ e.n }}</b>
              </div>
            </div>
            <div v-else-if="stats" class="text-caption text-muted">{{ $t('builder.pub.noReaders') }}</div>
          </template>
        </template>

        <!-- СВАЛИ -->
        <template v-else>
          <p class="text-muted q-mt-none">{{ $t('builder.dl.lead') }}</p>
          <div class="pub__dl">
            <article v-for="d in DOWNLOADS" :key="d.key" class="pub__dlcard">
              <div class="pub__dlicon" :style="{ '--c': d.color }"><q-icon :name="d.icon" size="24px" /></div>
              <div class="col">
                <div class="pub__optt">{{ $t(`builder.dl.${d.key}.t`) }}</div>
                <div class="pub__optd">{{ $t(`builder.dl.${d.key}.d`) }}</div>
              </div>
              <q-btn unelevated rounded no-caps :class="d.key === 'html' ? 'btn-gold' : 'btn-ghost'" :icon="d.btnIcon" :label="$t(`builder.dl.${d.key}.btn`)" :loading="dlBusy === d.key" @click="download(d.key)" />
            </article>
          </div>
          <div class="text-caption text-muted q-mt-md row items-center no-wrap q-gutter-x-xs">
            <q-icon name="sym_r_info" size="16px" />
            <span>{{ $t('builder.dl.note') }}</span>
          </div>
        </template>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { copyToClipboard, useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import BookCover from '@/components/BookCover.vue'
import { coverBook as makeCover } from '@/builder/cover.js'
import { useStudioStore } from '@/stores/studio.js'
import { useAuthStore } from '@/stores/auth.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { SITE_URL } from '@/config/app.js'
import { VISIBILITY, hasChanges, publishStatus } from '@/builder/publish.js'
import { downloadHtml } from '@/builder/exportHtml.js'
import { ENDING_META } from '@/builder/meta.js'
import { partLabel } from '@/builder/format.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  storyId: { type: String, required: true },
  /** преди публикуване: запази промените в редактора */
  beforePublish: { type: Function, default: null }
})
const emit = defineEmits(['update:modelValue', 'changed'])

const $q = useQuasar()
const { t } = useI18n()
const router = useRouter()
const studio = useStudioStore()
const auth = useAuthStore()
const prefs = usePrefsStore()
const errorText = useErrorText()

const KPIS = [
  { key: 'readers', icon: 'sym_r_group' },
  { key: 'finished', icon: 'sym_r_flag' },
  { key: 'active7', icon: 'sym_r_bolt' },
  { key: 'avg_parts', icon: 'sym_r_route' }
]
const DOWNLOADS = [
  { key: 'html', icon: 'sym_r_language', btnIcon: 'sym_r_download', color: '#8c9cff' },
  { key: 'print', icon: 'sym_r_print', btnIcon: 'sym_r_open_in_new', color: '#f5c06b' },
  { key: 'json', icon: 'sym_r_data_object', btnIcon: 'sym_r_download', color: '#5fe0b5' }
]

const tab = ref('publish')
const row = ref(null)
const story = ref(null) // цялата книга – само за сваляне/имената на краищата
const stats = ref(null)
const choice = ref('private')
const busy = ref(false)
const dlBusy = ref('')

const status = computed(() => publishStatus(row.value))
const changes = computed(() => row.value?.visibility !== 'private' && hasChanges(row.value))
const published = computed(() => row.value?.published_at && row.value?.visibility !== 'private')
const link = computed(() => (published.value ? `${SITE_URL}/read/${props.storyId}` : ''))
const canShare = typeof navigator !== 'undefined' && Boolean(navigator.share)
const when = (d) => prefs.formatDate(d, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const coverBook = computed(() => makeCover({ id: props.storyId, cover: row.value?.cover, title: row.value?.title || t('builder.noTitle') }))

const primary = computed(() => {
  const cur = published.value ? row.value.visibility : 'private'
  if (choice.value !== cur) {
    if (choice.value === 'private') return { label: t('builder.pub.btnHide'), icon: 'sym_r_visibility_off', gold: false }
    return { label: t('builder.pub.btnPublish'), icon: 'sym_r_publish', gold: true }
  }
  if (cur !== 'private' && changes.value) return { label: t('builder.pub.btnUpdate'), icon: 'sym_r_sync', gold: true }
  if (cur === 'private') return { label: t('builder.pub.btnDraft'), icon: 'sym_r_edit_note', disabled: true }
  return { label: t('builder.pub.btnDone'), icon: 'sym_r_check', disabled: true }
})

const endingRows = computed(() => {
  const e = stats.value?.endings ?? {}
  const total = Object.values(e).reduce((a, b) => a + b, 0)
  if (!total) return []
  return Object.entries(e)
    .sort((a, b) => b[1] - a[1])
    .map(([id, n]) => {
      const kind = story.value?.parts[id]?.ending?.kind ?? 'neutral'
      return {
        id,
        n,
        pct: Math.round((n / total) * 100),
        color: ENDING_META[kind].color,
        label: story.value?.parts[id] ? partLabel(story.value, id, prefs.locale, t) : id
      }
    })
})

async function open() {
  tab.value = 'publish'
  row.value = null
  stats.value = null
  try {
    row.value = await studio.meta(props.storyId)
    choice.value = row.value?.published_at ? row.value.visibility : 'private'
    if (published.value) {
      stats.value = await studio.stats(props.storyId).catch(() => null)
      story.value = (await studio.get(props.storyId))?.data ?? null
    }
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  }
}

async function publish() {
  busy.value = true
  try {
    if (props.beforePublish) await props.beforePublish()
    const res = await studio.publish(props.storyId, choice.value)
    Object.assign(row.value, res)
    emit('changed', res)
    const key = choice.value === 'private' ? 'hidden' : res.review_status === 'pending' ? 'sentForReview' : 'published'
    $q.notify({ type: 'positive', icon: 'sym_r_task_alt', message: t(`builder.pub.ok.${key}`) })
    if (published.value && !stats.value) stats.value = await studio.stats(props.storyId).catch(() => null)
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    busy.value = false
  }
}

async function copy() {
  await copyToClipboard(link.value)
  $q.notify({ icon: 'sym_r_content_copy', message: t('builder.pub.copied'), timeout: 1400 })
}
async function share() {
  try {
    await navigator.share({ title: row.value.title, url: link.value })
  } catch {
    /* отказано */
  }
}

async function download(kind) {
  if (kind === 'print') {
    if (props.beforePublish) await props.beforePublish()
    window.open(router.resolve(`/studio/${props.storyId}/print`).href, '_blank', 'noopener')
    return
  }
  dlBusy.value = kind
  try {
    if (props.beforePublish) await props.beforePublish()
    if (kind === 'json') await studio.exportStory(props.storyId)
    else {
      const s = await studio.get(props.storyId)
      await downloadHtml(s.data, { id: props.storyId, author: auth.displayName || '', site: SITE_URL })
    }
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    dlBusy.value = ''
  }
}
</script>

<style lang="scss" scoped>
.pub {
  width: min(640px, 96vw);
  max-height: 92vh;
  display: flex;
  flex-direction: column;

  &__head {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px 18px 10px;
  }

  &__cover {
    width: 46px;
    flex: none;
  }

  &__title {
    font-weight: 800;
    font-size: 1.15rem;
  }

  &__status {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 4px;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 0.75rem;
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

  &__tabs {
    padding: 0 12px;
    border-bottom: 1px solid var(--line);
  }

  &__body {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__label {
    margin-top: 6px;
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__note {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 12px;
    font-size: 0.9rem;
    border: 1px solid var(--line);

    &--changes {
      border-color: color-mix(in srgb, var(--gold) 50%, transparent);
      background: color-mix(in srgb, var(--gold) 10%, transparent);
    }

    &--bad {
      border-color: color-mix(in srgb, #ff8fa8 50%, transparent);
      background: color-mix(in srgb, #ff8fa8 10%, transparent);
    }
  }

  &__options {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;

    @media (max-width: 559px) {
      grid-template-columns: 1fr;
    }
  }

  &__opt {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 14px;
    text-align: left;
    border-radius: 16px;
    border: 1.5px solid var(--line);
    background: transparent;
    color: var(--text);
    font: inherit;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;

    &:hover {
      border-color: var(--line-strong);
    }

    &.is-on {
      border-color: var(--gold);
      background: color-mix(in srgb, var(--gold) 9%, transparent);
    }
  }

  &__opticon {
    color: var(--gold);
    margin-bottom: 4px;
  }

  &__optcheck {
    position: absolute;
    top: 10px;
    right: 10px;
    color: var(--gold);
  }

  &__optt {
    font-weight: 800;
  }

  &__optd {
    font-size: 0.82rem;
    line-height: 1.4;
    color: var(--muted);
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__link {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;

    @media (max-width: 499px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  &__kpi {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px 12px;
    border-radius: 14px;
    border: 1px solid var(--line);

    .q-icon {
      color: var(--gold);
    }

    b {
      font-family: var(--font-display);
      font-size: 1.4rem;
      line-height: 1.1;
    }

    span {
      font-size: 0.75rem;
      color: var(--muted);
    }
  }

  &__endings {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__ending {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) 32px;
    align-items: center;
    gap: 10px;
    font-size: 0.85rem;

    b {
      text-align: right;
    }
  }

  &__bar {
    height: 8px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--text) 8%, transparent);
    overflow: hidden;

    i {
      display: block;
      height: 100%;
      border-radius: 999px;
    }
  }

  &__dl {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__dlcard {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px;
    border-radius: 16px;
    border: 1px solid var(--line);

    @media (max-width: 499px) {
      flex-wrap: wrap;
    }
  }

  &__dlicon {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    flex: none;
    border-radius: 14px;
    color: var(--c);
    background: color-mix(in srgb, var(--c) 15%, transparent);
  }
}
</style>
