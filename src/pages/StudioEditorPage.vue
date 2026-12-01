<!-- Game Book Studio – редакторът: карта (глави → части) + панел с раздели Книга / Глави / Част / AI -->
<template>
  <q-page class="editor">
    <div v-if="loadError" class="page-container q-py-xl">
      <div class="adm-empty">{{ loadError }}</div>
      <div class="text-center q-mt-md"><q-btn flat rounded no-caps icon="sym_r_arrow_back" :label="$t('builder.backToList')" to="/studio" /></div>
    </div>

    <template v-else-if="story">
      <!-- лента с инструменти -->
      <div class="editor__bar">
        <q-btn flat round dense icon="sym_r_arrow_back" to="/studio" :aria-label="$t('builder.backToList')">
          <q-tooltip>{{ $t('builder.backToList') }}</q-tooltip>
        </q-btn>
        <div class="editor__name ellipsis" @click="openTab('book')">{{ txt(story.title, lang, main) || $t('builder.noTitle') }}</div>
        <span class="editor__status" :class="`is-${status}`">
          <q-icon :name="STATUS_ICON[status]" size="16px" /><span class="gt-xs">{{ $t(`builder.status.${status}`) }}</span>
        </span>
        <div class="editor__undo">
          <q-btn flat round dense icon="sym_r_undo" :disable="!canUndo" :aria-label="$t('builder.undo')" @click="doUndo">
            <q-tooltip>{{ $t('builder.undo') }} · {{ modKey }}+Z</q-tooltip>
          </q-btn>
          <q-btn flat round dense icon="sym_r_redo" class="gt-xs" :disable="!canRedo" :aria-label="$t('builder.redo')" @click="doRedo">
            <q-tooltip>{{ $t('builder.redo') }} · {{ modKey }}+Shift+Z</q-tooltip>
          </q-btn>
        </div>

        <StartChecklist :story="story" :story-id="id" :published-at="publishedAt" :visited="visited" @go="goStep" />

        <!-- брой глави / части / края -->
        <div class="editor__sum gt-sm">
          <button class="editor__chip" @click="openTab('chapters')">
            <q-icon name="sym_r_bookmarks" size="15px" /><b>{{ story.chapters.length }}</b>{{ $t('builder.sum.chapters', { n: story.chapters.length }, story.chapters.length) }}
          </button>
          <button class="editor__chip" @click="openTab('chapters')">
            <q-icon name="sym_r_tag" size="15px" /><b>{{ partCount }}</b>{{ $t('builder.sum.parts', { n: partCount }, partCount) }}
          </button>
          <button class="editor__chip" @click="openTab('chapters')">
            <q-icon name="sym_r_flag" size="15px" /><b>{{ endingCount }}</b>{{ $t('builder.sum.endings', { n: endingCount }, endingCount) }}
          </button>
        </div>
        <q-space />

        <!-- език, на който пишеш -->
        <q-btn-toggle
          v-if="story.langs.length > 1"
          v-model="lang"
          class="editor__lang"
          no-caps
          unelevated
          rounded
          dense
          toggle-color="warning"
          toggle-text-color="dark"
          :options="story.langs.map((l) => ({ value: l, slot: l }))"
        >
          <template v-for="l in story.langs" :key="l" #[l]>
            <span class="editor__langbtn">{{ l.toUpperCase() }}<i v-if="l !== main && missingCount[l]" class="editor__langdot" /></span>
            <q-tooltip>{{ l === main ? $t('builder.mainLangTip') : $t('builder.missingTip', { n: missingCount[l] ?? 0 }, missingCount[l] ?? 0) }}</q-tooltip>
          </template>
        </q-btn-toggle>

        <q-btn flat rounded no-caps dense icon="sym_r_add" class="editor__add" :label="$q.screen.gt.sm ? $t('builder.addPart') : ''" @click="addPartHere()">
          <q-tooltip>{{ $t('builder.addPartHint') }}</q-tooltip>
        </q-btn>
        <q-btn flat rounded no-caps dense icon="sym_r_account_tree" class="gt-xs" :label="$q.screen.gt.sm ? $t('builder.arrange') : ''" @click="arrange">
          <q-tooltip>{{ $t('builder.arrangeHint') }}</q-tooltip>
        </q-btn>
        <q-btn flat rounded no-caps dense class="editor__problems-btn" :icon="LEVEL_ICON[worst]" :class="LEVEL_CLASS[worst]" :label="String(errors + warnings || '')">
          <q-tooltip>{{ $t('builder.problemsTitle') }}</q-tooltip>
          <q-menu anchor="bottom right" self="top right" max-width="400px">
            <q-list dense class="editor__problems">
              <q-item-label header>{{ problems.length ? $t('builder.problemsTitle') : $t('builder.noProblems') }}</q-item-label>
              <q-item v-for="(p, i) in problems" :key="i" v-close-popup clickable @click="goProblem(p)">
                <q-item-section avatar>
                  <q-icon :name="LEVEL_ICON[p.level]" :class="LEVEL_CLASS[p.level]" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ $t(`builder.problems.${p.code}`, p.params ?? {}) }}</q-item-label>
                  <q-item-label v-if="p.part && story.parts[p.part]" caption>{{ partLabel(story, p.part, lang, t) }} · {{ chapterName(story, story.parts[p.part].chapter, lang, t) }}</q-item-label>
                  <q-item-label v-else-if="p.chapter" caption>{{ chapterName(story, p.chapter, lang, t) }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
        <q-btn flat round dense icon="sym_r_help" href="/studio/guide" target="_blank" :aria-label="$t('builder.guide')" class="gt-xs">
          <q-tooltip>{{ $t('builder.guideHint') }}</q-tooltip>
        </q-btn>
        <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_publish" :label="$q.screen.gt.sm ? $t('builder.publishBtn') : ''" @click="pubOpen = true">
          <q-tooltip>{{ $t('builder.pub.tabPublish') }} · {{ $t('builder.pub.tabDownload') }}</q-tooltip>
        </q-btn>
        <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_play_arrow" :label="$q.screen.gt.xs ? $t('builder.play') : ''" @click="play()" />
      </div>

      <div class="editor__body">
        <div class="editor__map">
          <ChapterMap
            ref="mapRef"
            :story="story"
            :lang="lang"
            :selected="selected"
            :focus-chapter="focus"
            :problems="levelByPart"
            @select="select"
            @move="(pid, pos) => story.parts[pid] && (story.parts[pid].pos = pos)"
            @reassign="onReassign"
            @connect="onConnect"
            @disconnect="(from, key) => disconnect(story, from, key)"
            @branch="onBranch"
            @add="onAdd"
          />
          <div v-if="focus" class="editor__focus">
            <i :style="{ background: focusColor }" />{{ $t('builder.focusOn', { name: chapterName(story, focus, lang, t) }) }}
            <q-btn flat dense rounded no-caps size="sm" :label="$t('builder.showAll')" @click="setFocus(null)" />
          </div>
          <div class="editor__legend gt-xs">
            <span v-for="(m, k) in TYPE_META" :key="k"><i :style="{ background: m.color }" />{{ $t(`builder.types.${k}`) }}</span>
          </div>
        </div>

        <aside class="editor__panel">
          <q-tabs v-model="tab" dense no-caps inline-label align="justify" active-color="warning" indicator-color="warning" class="editor__tabs">
            <q-tab name="book" icon="sym_r_menu_book" :label="$t('builder.tabs.book')" />
            <q-tab name="chapters" icon="sym_r_bookmarks" :label="$t('builder.tabs.chapters')" />
            <q-tab name="part" icon="sym_r_tag" :label="selected && story.parts[selected] ? `№${story.parts[selected].num}` : $t('builder.tabs.part')" />
            <q-tab name="ai" icon="sym_r_auto_awesome" :label="$t('builder.tabs.ai')">
              <q-icon v-if="!AI_ENABLED" name="sym_r_lock" size="13px" class="q-ml-xs" />
            </q-tab>
          </q-tabs>

          <div class="editor__panelbody">
            <StoryPanel v-if="tab === 'book'" ref="storyPanel" :story="story" :story-id="id" :lang="lang" @lang="(l) => (lang = l)" @media="visit('cover')" />
            <ChaptersPanel
              v-else-if="tab === 'chapters'"
              :story="story"
              :lang="lang"
              :selected="selected"
              :focus="focus"
              @select="select"
              @focus="setFocus"
              @add-part="addPartIn"
              @delete-chapter="removeChapterAsk"
              @renumber="renumberAsk"
            />
            <template v-else-if="tab === 'part'">
              <PartPanel
                v-if="selected && story.parts[selected]"
                :key="selected"
                :story="story"
                :id="selected"
                :lang="lang"
                :problems="problems.filter((p) => p.part === selected)"
                :create-part="createPart"
                @select="select"
                @delete="removePartAsk"
                @duplicate="duplicatePart"
                @play="play"
              />
              <div v-else class="editor__empty">
                <q-icon name="sym_r_touch_app" size="40px" />
                <div>{{ $t('builder.pickPart') }}</div>
                <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_add" :label="$t('builder.addPart')" @click="addPartHere()" />
                <a href="/studio/guide" target="_blank" class="editor__guide">{{ $t('builder.guideHint') }}</a>
              </div>
            </template>
            <AiPanel v-else :story="story" :lang="lang" :selected="selected" :focus="focus" />
          </div>
        </aside>
      </div>
    </template>

    <div v-else class="flex flex-center q-pa-xl"><q-spinner-dots size="40px" color="warning" /></div>
    <PublishDialog v-if="story" v-model="pubOpen" :story-id="id" :before-publish="saveNow" @changed="(r) => (publishedAt = r?.published_at ?? publishedAt)" />
  </q-page>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import ChapterMap from '@/components/builder/ChapterMap.vue'
import PartPanel from '@/components/builder/PartPanel.vue'
import ChaptersPanel from '@/components/builder/ChaptersPanel.vue'
import StoryPanel from '@/components/builder/StoryPanel.vue'
import AiPanel from '@/components/builder/AiPanel.vue'
import PublishDialog from '@/components/builder/PublishDialog.vue'
import StartChecklist from '@/components/builder/StartChecklist.vue'
import { useHistory } from '@/builder/history.js'
import {
  LIMITS,
  addPart,
  chapterName,
  connect,
  disconnect,
  mainLang,
  missingIn,
  nextNum,
  partLabel,
  partsOf,
  removeChapter,
  removePart,
  renumber,
  tr,
  txt,
  uid,
  validate
} from '@/builder/format.js'
import { autoLayout, placeNew } from '@/builder/layout.js'
import { TYPE_META } from '@/builder/meta.js'
import { AI_ENABLED } from '@/config/app.js'
import { useStudioStore } from '@/stores/studio.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'

const STATUS_ICON = { saved: 'sym_r_cloud_done', saving: 'sym_r_sync', dirty: 'sym_r_edit', error: 'sym_r_cloud_off' }
const LEVEL_ICON = { error: 'sym_r_error', warn: 'sym_r_warning', info: 'sym_r_translate', ok: 'sym_r_check_circle' }
const LEVEL_CLASS = { error: 'text-negative', warn: 'text-warning', info: 'text-info', ok: 'text-positive' }

const $q = useQuasar()
const { t } = useI18n()
const route = useRoute()
const studio = useStudioStore()
const prefs = usePrefsStore()
const errorText = useErrorText()

const id = computed(() => String(route.params.id))
const story = ref(null)
const selected = ref(null)
const focus = ref(null)
const tab = ref('chapters')
const lang = ref('bg')
const loadError = ref('')
const status = ref('saved')
const mapRef = ref(null)
const pubOpen = ref(false)
const publishedAt = ref(null)
const storyPanel = ref(null)
const modKey = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl'

// ---------- отмени / върни ----------
const { undo, redo, canUndo, canRedo, reset: resetHistory } = useHistory(story, {
  onRestore: (s) => {
    if (selected.value && !s.parts[selected.value]) select(null)
    if (focus.value && !s.chapters.some((c) => c.id === focus.value)) focus.value = null
    nextTick(() => mapRef.value?.rebuild?.())
  }
})
function doUndo() {
  if (!undo()) return
  $q.notify({ icon: 'sym_r_undo', message: t('builder.undone'), timeout: 900, position: 'bottom' })
}
function doRedo() {
  redo()
}

// ---------- „Първи стъпки“ ----------
const VKEY = `gbh.studio.visited.${route.params.id}`
const visited = reactive((() => {
  try {
    return JSON.parse(localStorage.getItem(VKEY)) ?? {}
  } catch {
    return {}
  }
})())
function visit(k) {
  if (visited[k]) return
  visited[k] = true
  try {
    localStorage.setItem(VKEY, JSON.stringify(visited))
  } catch {
    /* няма хранилище */
  }
}
async function goStep(key) {
  if (key === 'name' || key === 'cover') {
    openTab('book')
    if (key === 'cover') {
      await nextTick()
      storyPanel.value?.openMedia('cover')
    }
  } else if (key === 'start') {
    select(story.value.start)
    mapRef.value?.fitTo([story.value.start])
  } else if (key === 'branch') addPartHere()
  else if (key === 'play') play()
  else if (key === 'publish') pubOpen.value = true
}

const main = computed(() => mainLang(story.value))
const partCount = computed(() => Object.keys(story.value?.parts ?? {}).length)
const endingCount = computed(() => Object.values(story.value?.parts ?? {}).filter((p) => p.type === 'ending').length)
const focusColor = computed(() => story.value?.chapters.find((c) => c.id === focus.value)?.color)

/** колко части нямат текст на всеки език */
const missingCount = computed(() => {
  const out = {}
  if (!story.value) return out
  for (const p of Object.values(story.value.parts)) {
    if (!tr(p.text, main.value).trim()) continue
    for (const l of missingIn(p.text, story.value.langs)) out[l] = (out[l] ?? 0) + 1
  }
  return out
})

// ---------- проблеми ----------
const problems = computed(() => {
  if (!story.value) return []
  const order = { error: 0, warn: 1, info: 2 }
  return validate(story.value).sort((a, b) => order[a.level] - order[b.level])
})
const errors = computed(() => problems.value.filter((p) => p.level === 'error').length)
const warnings = computed(() => problems.value.filter((p) => p.level === 'warn').length)
const worst = computed(() => (errors.value ? 'error' : warnings.value ? 'warn' : problems.value.length ? 'info' : 'ok'))
const levelByPart = computed(() => {
  const rank = { error: 3, warn: 2, info: 1 }
  const m = {}
  for (const p of problems.value) if (p.part && (rank[p.level] ?? 0) > (rank[m[p.part]] ?? 0)) m[p.part] = p.level
  return m
})

function goProblem(p) {
  if (p.part && story.value.parts[p.part]) {
    select(p.part)
    mapRef.value?.fitTo([p.part])
  } else if (p.chapter) setFocus(p.chapter)
  else openTab('book')
}

// ---------- зареждане и автоматично запазване ----------
async function load() {
  try {
    const row = await studio.get(id.value)
    if (!row) {
      loadError.value = t('builder.notFound')
      return
    }
    story.value = row.data
    publishedAt.value = row.published_at
    lang.value = story.value.langs.includes(prefs.locale) ? prefs.locale : mainLang(story.value)
    // голяма книга – картата започва от главата с началото (иначе всичко е твърде дребно)
    if (Object.keys(story.value.parts).length > 40) {
      const cid = story.value.parts[story.value.start]?.chapter
      setTimeout(() => cid && mapRef.value?.fitTo(partsOf(story.value, cid)), 500)
    }
    lastSaved = JSON.stringify(story.value)
    nextTick(resetHistory)
  } catch (e) {
    loadError.value = errorText(e)
  }
}

let timer = null
let lastSaved = ''
async function saveNow() {
  clearTimeout(timer)
  if (!story.value) return
  const json = JSON.stringify(story.value)
  if (json === lastSaved) {
    status.value = 'saved'
    return
  }
  status.value = 'saving'
  try {
    await studio.save(id.value, story.value)
    lastSaved = json
    status.value = JSON.stringify(story.value) === lastSaved ? 'saved' : 'dirty'
  } catch (e) {
    status.value = 'error'
    $q.notify({ type: 'negative', message: errorText(e) })
  }
}
watch(
  story,
  () => {
    if (!story.value || JSON.stringify(story.value) === lastSaved) return
    status.value = 'dirty'
    clearTimeout(timer)
    timer = setTimeout(saveNow, 1200)
  },
  { deep: true }
)
// махнат език → пиши на основния
watch(
  () => story.value?.langs.join(),
  () => {
    if (story.value && !story.value.langs.includes(lang.value)) lang.value = mainLang(story.value)
  }
)

const beforeUnload = (e) => {
  if (status.value === 'dirty' || status.value === 'saving') {
    e.preventDefault()
    e.returnValue = ''
  }
}
const typing = (el) => el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
const onKey = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault()
    saveNow()
  } else if ((e.ctrlKey || e.metaKey) && !typing(e.target) && !document.querySelector('.q-dialog') && (e.key.toLowerCase() === 'z' || e.key.toLowerCase() === 'y')) {
    e.preventDefault()
    if (e.key.toLowerCase() === 'y' || e.shiftKey) doRedo()
    else doUndo()
  } else if (e.key === 'Escape' && !typing(e.target) && selected.value && !document.querySelector('.q-menu, .q-dialog')) select(null)
}
onMounted(() => {
  load()
  window.addEventListener('beforeunload', beforeUnload)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', beforeUnload)
  window.removeEventListener('keydown', onKey)
})
onBeforeRouteLeave(() => saveNow())

// ---------- избор и раздели ----------
let lastTab = 'chapters'
function openTab(name) {
  tab.value = name
}
watch(tab, (v, old) => {
  if (v !== 'part') lastTab = v
  else if (old && old !== 'part') lastTab = old
})
function select(pid) {
  selected.value = pid && story.value.parts[pid] ? pid : null
  if (selected.value) tab.value = 'part'
  else if (tab.value === 'part') tab.value = lastTab
}

function setFocus(cid) {
  focus.value = cid
  if (cid) {
    const ids = partsOf(story.value, cid)
    if (ids.length) mapRef.value?.fitTo(ids)
  } else mapRef.value?.fit()
}

// ---------- части ----------
function canAdd() {
  if (partCount.value < LIMITS.parts) return true
  $q.notify({ type: 'warning', message: t('builder.problems.tooMany', { n: LIMITS.parts }) })
  return false
}

/** глава за нова част: подадената → тази на избраната част → фокусираната → първата */
const targetChapter = (cid) => cid ?? story.value.parts[selected.value]?.chapter ?? focus.value ?? story.value.chapters[0].id

/** нова част след „fromId“ (в същата глава) – за „Води към → Нова част“ */
function createPart(fromId) {
  if (!canAdd()) return ''
  const cid = story.value.parts[fromId]?.chapter ?? targetChapter()
  return addPart(story.value, { chapter: cid, pos: placeNew(story.value, fromId, cid) })
}

function addPartHere() {
  if (!canAdd()) return
  const cid = targetChapter()
  const near = story.value.parts[selected.value]?.chapter === cid ? selected.value : null
  select(addPart(story.value, { chapter: cid, pos: placeNew(story.value, near, cid) }))
}

function addPartIn(cid) {
  if (!canAdd()) return
  const ids = partsOf(story.value, cid)
  select(addPart(story.value, { chapter: cid, pos: placeNew(story.value, null, cid) }))
  if (!ids.length) mapRef.value?.relayout()
}

function onAdd(pos, cid) {
  if (!canAdd()) return
  select(addPart(story.value, { chapter: targetChapter(cid), pos }))
}

function onBranch(from, pos, cid) {
  if (!canAdd()) return
  const nid = addPart(story.value, { chapter: cid ?? story.value.parts[from]?.chapter, pos })
  if (!connect(story.value, from, nid)) $q.notify({ message: t('builder.cantConnectEnding') })
  select(nid)
}

function onConnect(from, to) {
  if (!connect(story.value, from, to)) {
    $q.notify({ message: t('builder.cantConnectEnding') })
    return
  }
  select(from) // да се напише текстът на новия избор
}

function onReassign(pid, cid) {
  const p = story.value.parts[pid]
  if (!p || p.chapter === cid) return
  p.chapter = cid
  $q.notify({ icon: 'sym_r_drive_file_move', message: t('builder.movedTo', { n: p.num, name: chapterName(story.value, cid, lang.value, t) }), timeout: 1800 })
}

function duplicatePart(pid) {
  if (!canAdd()) return
  const src = JSON.parse(JSON.stringify(story.value.parts[pid]))
  src.num = nextNum(story.value)
  src.pos = { x: src.pos.x + 36, y: src.pos.y + 36 }
  for (const c of src.choices) c.id = uid('o')
  const nid = uid()
  story.value.parts[nid] = src
  select(nid)
}

function removePartAsk(pid) {
  $q.dialog({
    title: t('builder.deletePartTitle'),
    message: partLabel(story.value, pid, lang.value, t),
    class: 'gbh-dialog',
    ok: { label: t('admin.delete'), unelevated: true, rounded: true, noCaps: true, color: 'negative' },
    cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
  }).onOk(() => {
    removePart(story.value, pid)
    select(null)
  })
}

// ---------- глави ----------
function removeChapterAsk(cid) {
  const n = partsOf(story.value, cid).length
  $q.dialog({
    title: t('builder.deleteChapterTitle'),
    message: `${chapterName(story.value, cid, lang.value, t)}${n ? ` – ${t('builder.deleteChapterMoves', { n }, n)}` : ''}`,
    class: 'gbh-dialog',
    ok: { label: t('admin.delete'), unelevated: true, rounded: true, noCaps: true, color: 'negative' },
    cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
  }).onOk(() => {
    removeChapter(story.value, cid)
    if (focus.value === cid) setFocus(null)
  })
}

function renumberAsk() {
  $q.dialog({
    title: t('builder.renumber'),
    message: t('builder.renumberHint'),
    class: 'gbh-dialog',
    ok: { label: t('builder.renumberOk'), unelevated: true, rounded: true, noCaps: true, color: 'warning', textColor: 'dark' },
    cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
  }).onOk(() => renumber(story.value))
}

function arrange() {
  autoLayout(story.value)
  mapRef.value?.relayout()
}

async function play(from) {
  visit('play')
  await saveNow()
  const q = new URLSearchParams()
  if (typeof from === 'string') q.set('from', from)
  q.set('lang', lang.value)
  q.set('draft', '1')
  window.open(`/read/${id.value}?${q}`, '_blank', 'noopener')
}
</script>

<style lang="scss" scoped>
.editor {
  display: flex;
  flex-direction: column;
  // на компютър редакторът запълва точно екрана под header-а – без скролер на страницата
  height: calc(100dvh - var(--app-header-h, 68px));
  min-height: 520px;
  overflow: hidden;
  padding: 0 16px 16px;

  &__bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 4px 12px;
    min-width: 0;
  }

  &__undo {
    display: flex;
    gap: 0;
    margin-left: 2px;
    color: var(--muted);
  }

  &__name {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.25rem;
    min-width: 0;
    cursor: pointer;
  }

  &__status {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 0.8rem;
    color: var(--muted);
    white-space: nowrap;

    &.is-error {
      color: #ff6f7d;
    }

    &.is-saving :deep(.q-icon) {
      animation: spin 1s linear infinite;
    }
  }

  &__sum {
    display: flex;
    gap: 6px;
    margin-left: 6px;
  }

  &__chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--text);
    font: inherit;
    font-size: 0.8rem;
    white-space: nowrap;
    cursor: pointer;

    &:hover {
      border-color: var(--line-strong);
    }
  }

  &__lang {
    border: 1px solid var(--line);
  }

  &__langbtn {
    position: relative;
    font-weight: 800;
    font-size: 0.8rem;
    padding: 0 4px;
  }

  &__langdot {
    position: absolute;
    top: -2px;
    right: -5px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #6fd3ff;
  }

  &__body {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 420px;
    gap: 14px;
  }

  &__map {
    position: relative;
    border-radius: 18px;
    overflow: hidden;
    border: 1px solid var(--line);
    background: color-mix(in srgb, var(--surface) 60%, transparent);
  }

  &__focus {
    position: absolute;
    left: 50%;
    top: 12px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 6px 4px 12px;
    border-radius: 999px;
    font-size: 0.82rem;
    background: var(--surface-strong, var(--bg));
    border: 1px solid var(--line-strong);
    z-index: 5;

    i {
      width: 10px;
      height: 10px;
      border-radius: 3px;
    }
  }

  &__legend {
    position: absolute;
    right: 12px;
    bottom: 12px;
    display: flex;
    gap: 12px;
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 0.75rem;
    color: var(--muted);
    background: var(--surface-strong, var(--bg));
    border: 1px solid var(--line);
    pointer-events: none;

    span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    i {
      width: 9px;
      height: 9px;
      border-radius: 3px;
    }
  }

  &__panel {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-radius: 18px;
    border: 1px solid var(--line);
    background: var(--surface);
    overflow: hidden;
  }

  &__tabs {
    flex: none;
    border-bottom: 1px solid var(--line);

    :deep(.q-tab) {
      padding: 0 6px;
      min-height: 44px;
    }

    :deep(.q-tab__label) {
      font-weight: 700;
      font-size: 0.85rem;
    }
  }

  &__panelbody {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 16px;
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 40px 12px;
    text-align: center;
    color: var(--muted);
  }

  &__guide {
    color: var(--gold);
    font-weight: 700;
    text-decoration: none;
  }

  &__problems {
    max-height: 60vh;
    overflow-y: auto;
  }

  // таблет/телефон: картата отгоре, панелът под нея
  @media (max-width: 899px) {
    height: auto;
    overflow: visible;

    &__body {
      grid-template-columns: 1fr;
    }

    &__map {
      height: 56vh;
    }

    &__panelbody {
      overflow: visible;
    }
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
