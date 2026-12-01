<!-- AI помощник: шаблони и собствени промптове с [полета] от книгата. Изпълнението засега е заключено. -->
<template>
  <div class="ai">
    <div class="ai__hero" :class="{ 'is-locked': !AI_ENABLED }">
      <q-icon :name="AI_ENABLED ? 'sym_r_auto_awesome' : 'sym_r_lock'" size="22px" />
      <div class="col">
        <div class="ai__herot">
          {{ $t('builder.ai.title') }}
          <span v-if="!AI_ENABLED" class="soon-pill">{{ $t('builder.ai.soon') }}</span>
        </div>
        <div class="text-caption text-muted">{{ AI_ENABLED ? $t('builder.ai.leadOn') : $t('builder.ai.leadLocked') }}</div>
      </div>
    </div>

    <!-- готови шаблони -->
    <section class="ai__sec">
      <div class="ai__sectitle">{{ $t('builder.ai.templates') }}</div>
      <div class="ai__tpls">
        <button v-for="k in TEMPLATES" :key="k" class="ai__tpl" :class="{ 'is-on': draft.tpl === k }" @click="useTemplate(k)">
          <q-icon :name="TPL_ICON[k]" size="18px" />
          <span>{{ $t(`builder.ai.tpl.${k}.title`) }}</span>
          <small>{{ $t(`builder.ai.scopes.${TEMPLATE_SCOPE[k]}`) }}</small>
        </button>
      </div>
    </section>

    <!-- запазени промптове -->
    <section v-if="story.prompts.length" class="ai__sec">
      <div class="ai__sectitle">{{ $t('builder.ai.saved') }} · {{ story.prompts.length }}</div>
      <div class="ai__saved">
        <div v-for="pr in story.prompts" :key="pr.id" class="ai__savedrow" :class="{ 'is-on': draft.id === pr.id }">
          <button class="ai__savedname" @click="loadSaved(pr)">
            <q-icon :name="SCOPE_ICON[neededScope(pr.text)]" size="16px" />
            <span class="ellipsis">{{ pr.title || $t('builder.ai.untitled') }}</span>
          </button>
          <q-btn flat round dense size="sm" icon="sym_r_delete" :aria-label="$t('admin.delete')" @click="removeSaved(pr.id)" />
        </div>
      </div>
    </section>

    <!-- редактор на промпта -->
    <section class="ai__sec">
      <div class="ai__sectitle">
        {{ draft.id ? $t('builder.ai.editing') : $t('builder.ai.newPrompt') }}
        <q-space />
        <q-btn v-if="draft.text || draft.id" flat dense rounded no-caps size="sm" icon="sym_r_note_add" :label="$t('builder.ai.clear')" @click="clearDraft" />
      </div>
      <q-input v-model="draft.title" outlined dense :label="$t('builder.ai.promptName')" maxlength="80" />
      <q-input
        ref="textRef"
        v-model="draft.text"
        outlined
        type="textarea"
        autogrow
        :input-style="{ minHeight: '140px', maxHeight: '320px' }"
        :label="$t('builder.ai.promptText')"
        :maxlength="LIMITS.prompt"
        counter
        :error="unknown.length > 0"
        :error-message="$t('builder.ai.unknownTokens', { list: unknown.map((x) => `[${x}]`).join(', ') })"
      />
      <div class="ai__tokens">
        <span class="text-caption text-muted">{{ $t('builder.ai.insert') }}</span>
        <q-btn-dropdown v-for="(list, group) in TOKENS" :key="group" flat dense rounded no-caps size="sm" :label="$t(`builder.ai.groups.${group}`)">
          <q-list dense>
            <q-item v-for="tok in list" :key="tok" v-close-popup clickable @click="insert(tok)">
              <q-item-section>
                <q-item-label><code>[{{ tok }}]</code></q-item-label>
                <q-item-label caption>{{ $t(`builder.ai.tokens.${tok.replace('.', '_')}`) }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </div>
      <div class="row q-gutter-sm">
        <q-btn
          unelevated
          rounded
          no-caps
          dense
          class="btn-ghost q-px-md"
          icon="sym_r_bookmark_add"
          :label="draft.id ? $t('builder.ai.update') : $t('builder.ai.save')"
          :disable="!draft.text.trim() || (!draft.id && story.prompts.length >= LIMITS.prompts)"
          @click="saveDraft"
        />
      </div>
    </section>

    <!-- за коя част/глава -->
    <section class="ai__sec">
      <div class="ai__sectitle">{{ $t('builder.ai.context') }}</div>
      <q-select
        v-model="chapterId"
        outlined
        dense
        emit-value
        map-options
        :options="story.chapters.map((c) => ({ value: c.id, label: chapterName(story, c.id, lang, t), color: c.color }))"
        :label="$t('builder.ai.chapter')"
      >
        <template #option="{ opt, itemProps }">
          <q-item v-bind="itemProps">
            <q-item-section avatar><i class="ai__dot" :style="{ background: opt.color }" /></q-item-section>
            <q-item-section>{{ opt.label }}</q-item-section>
          </q-item>
        </template>
      </q-select>
      <div class="ai__part">
        <q-icon name="sym_r_tag" size="16px" />
        <span v-if="partId">{{ partLabel(story, partId, lang, t) }}</span>
        <span v-else class="text-muted">{{ $t('builder.ai.noPart') }}</span>
      </div>
      <div v-if="needsPart && !partId" class="ai__warn"><q-icon name="sym_r_info" size="16px" />{{ $t('builder.ai.needPart') }}</div>
      <div class="text-caption text-muted">{{ $t('builder.ai.langNote', { lang: langName(lang) }) }}</div>
    </section>

    <!-- готовият промпт -->
    <q-expansion-item v-model="showPreview" dense dense-toggle switch-toggle-side class="ai__preview" :label="$t('builder.ai.preview', { n: filled.length })">
      <pre class="ai__pre">{{ filled || '—' }}</pre>
    </q-expansion-item>
    <div v-if="filled.length > MAX_RUN" class="ai__warn"><q-icon name="sym_r_warning" size="16px" />{{ $t('builder.ai.tooLong', { n: MAX_RUN }) }}</div>

    <div class="ai__actions">
      <q-btn flat rounded no-caps icon="sym_r_content_copy" :label="$t('builder.ai.copy')" :disable="!draft.text.trim()" @click="copy(filled)" />
      <q-btn
        unelevated
        rounded
        no-caps
        class="btn-gold ai__run"
        :icon="AI_ENABLED ? 'sym_r_auto_awesome' : 'sym_r_lock'"
        :label="$t('builder.ai.run')"
        :loading="running"
        :disable="!AI_ENABLED || !draft.text.trim() || filled.length > MAX_RUN"
        @click="run"
      >
        <q-tooltip v-if="!AI_ENABLED">{{ $t('builder.ai.lockedTip') }}</q-tooltip>
      </q-btn>
    </div>

    <!-- отговор -->
    <div v-if="result" class="ai__result">
      <div class="ai__sectitle">{{ $t('builder.ai.result') }}</div>
      <pre class="ai__pre">{{ result }}</pre>
      <div class="row q-gutter-sm">
        <q-btn flat dense rounded no-caps size="sm" icon="sym_r_content_copy" :label="$t('builder.ai.copy')" @click="copy(result)" />
        <template v-if="partId">
          <q-btn flat dense rounded no-caps size="sm" icon="sym_r_swap_horiz" :label="$t('builder.ai.replaceText', { n: story.parts[partId].num, lang: lang.toUpperCase() })" @click="applyResult(false)" />
          <q-btn flat dense rounded no-caps size="sm" icon="sym_r_playlist_add" :label="$t('builder.ai.appendText')" @click="applyResult(true)" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { copyToClipboard, useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { LIMITS, chapterName, partLabel, tr, uid } from '@/builder/format.js'
import { TEMPLATES, TEMPLATE_SCOPE, TOKENS, fillPrompt, neededScope, tokenValues, unknownTokens } from '@/builder/prompts.js'
import { AI_ENABLED } from '@/config/app.js'
import { callFunction } from '@/lib/supabase.js'
import { useErrorText } from '@/composables/useErrorText.js'

const MAX_RUN = 12000
const TPL_ICON = {
  branches: 'sym_r_call_split',
  write: 'sym_r_edit_note',
  proofread: 'sym_r_spellcheck',
  translate: 'sym_r_translate',
  quiz: 'sym_r_quiz',
  summary: 'sym_r_summarize'
}
const SCOPE_ICON = { book: 'sym_r_menu_book', chapter: 'sym_r_bookmarks', part: 'sym_r_tag' }

const props = defineProps({
  story: { type: Object, required: true },
  lang: { type: String, required: true },
  selected: { type: String, default: null },
  focus: { type: String, default: null }
})
const $q = useQuasar()
const { t } = useI18n()
const errorText = useErrorText()

const draft = reactive({ id: null, tpl: null, title: '', text: '' })
const textRef = ref(null)
const showPreview = ref(false)
const running = ref(false)
const result = ref('')

const partId = computed(() => (props.selected && props.story.parts[props.selected] ? props.selected : null))
const chapterId = ref(props.story.parts[props.selected]?.chapter ?? props.focus ?? props.story.chapters[0]?.id)
watch(
  () => [partId.value && props.story.parts[partId.value].chapter, props.focus],
  ([pc, f]) => {
    if (pc || f) chapterId.value = pc || f
  }
)

const langName = (l) => t(`builder.ai.langs.${l}`)
const unknown = computed(() => unknownTokens(draft.text))
const needsPart = computed(() => neededScope(draft.text) === 'part')
const filled = computed(() => {
  if (!draft.text.trim()) return ''
  const values = tokenValues({ story: props.story, lang: props.lang, partId: partId.value, chapterId: chapterId.value, t, langName })
  return fillPrompt(draft.text, values).trim()
})

function useTemplate(k) {
  if (draft.text.trim() && !draft.id && draft.tpl !== k && draft.text !== t(`builder.ai.tpl.${draft.tpl}.text`)) {
    $q.dialog({
      title: t('builder.ai.replaceDraftT'),
      message: t('builder.ai.replaceDraftD'),
      class: 'gbh-dialog',
      ok: { label: t('builder.ai.replace'), unelevated: true, rounded: true, noCaps: true, color: 'warning', textColor: 'dark' },
      cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
    }).onOk(() => setTemplate(k))
  } else setTemplate(k)
}
function setTemplate(k) {
  Object.assign(draft, { id: null, tpl: k, title: t(`builder.ai.tpl.${k}.title`), text: t(`builder.ai.tpl.${k}.text`) })
  result.value = ''
}

function loadSaved(pr) {
  Object.assign(draft, { id: pr.id, tpl: null, title: pr.title, text: pr.text })
  result.value = ''
}
function clearDraft() {
  Object.assign(draft, { id: null, tpl: null, title: '', text: '' })
  result.value = ''
}
function saveDraft() {
  const title = draft.title.trim().slice(0, 80) || t('builder.ai.untitled')
  const text = draft.text.slice(0, LIMITS.prompt)
  const cur = draft.id && props.story.prompts.find((p) => p.id === draft.id)
  if (cur) Object.assign(cur, { title, text, scope: neededScope(text) })
  else {
    const id = uid('r')
    props.story.prompts.push({ id, title, text, scope: neededScope(text) })
    draft.id = id
  }
  draft.title = title
  $q.notify({ type: 'positive', icon: 'sym_r_bookmark_added', message: t('builder.ai.savedOk'), timeout: 1400 })
}
function removeSaved(id) {
  props.story.prompts = props.story.prompts.filter((p) => p.id !== id)
  if (draft.id === id) draft.id = null
}

/** вмъква [поле] там, където е курсорът */
function insert(tok) {
  const el = textRef.value?.getNativeElement?.()
  const ins = `[${tok}]`
  if (!el) {
    draft.text += ins
    return
  }
  const a = el.selectionStart ?? draft.text.length
  const b = el.selectionEnd ?? a
  draft.text = draft.text.slice(0, a) + ins + draft.text.slice(b)
  requestAnimationFrame(() => {
    el.focus()
    el.setSelectionRange(a + ins.length, a + ins.length)
  })
}

async function copy(text) {
  try {
    await copyToClipboard(text)
    $q.notify({ icon: 'sym_r_content_copy', message: t('builder.ai.copied'), timeout: 1200 })
  } catch {
    $q.notify({ type: 'negative', message: t('builder.ai.copyFail') })
  }
}

async function run() {
  if (!AI_ENABLED) return
  running.value = true
  result.value = ''
  try {
    const data = await callFunction('builder-ai', { prompt: filled.value })
    result.value = String(data?.text ?? '').trim() || t('builder.ai.emptyResult')
  } catch (e) {
    $q.notify({ type: 'negative', message: e.code === 'ai_locked' ? t('builder.ai.lockedTip') : errorText(e) })
  } finally {
    running.value = false
  }
}

function applyResult(append) {
  const p = props.story.parts[partId.value]
  if (!p) return
  const cur = tr(p.text, props.lang)
  p.text[props.lang] = (append && cur.trim() ? `${cur.trimEnd()}\n\n${result.value}` : result.value).slice(0, LIMITS.text)
  $q.notify({ type: 'positive', message: t('builder.ai.applied', { n: p.num }), timeout: 1400 })
}
</script>

<style lang="scss" scoped>
.ai {
  display: flex;
  flex-direction: column;
  gap: 14px;

  &__hero {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 12px 14px;
    border-radius: 14px;
    border: 1px solid var(--line);
    background: color-mix(in srgb, #c79bff 10%, transparent);

    &.is-locked {
      background: color-mix(in srgb, var(--soon-bg, #f5c06b) 60%, transparent);
      border-color: var(--soon-line, var(--line));
    }
  }

  &__herot {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 800;
  }

  &__sec {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__sectitle {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
  }

  &__tpls {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  &__tpl {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto;
    column-gap: 8px;
    align-items: center;
    text-align: left;
    padding: 8px 10px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--text);
    font: inherit;
    cursor: pointer;

    .q-icon {
      grid-row: span 2;
      color: #c79bff;
    }

    span {
      font-weight: 700;
      font-size: 0.88rem;
    }

    small {
      color: var(--muted);
      font-size: 0.72rem;
    }

    &:hover {
      border-color: var(--line-strong);
    }

    &.is-on {
      border-color: #c79bff;
      background: color-mix(in srgb, #c79bff 12%, transparent);
    }
  }

  &__saved {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__savedrow {
    display: flex;
    align-items: center;
    border-radius: 10px;
    border: 1px solid transparent;

    &.is-on {
      border-color: var(--line-strong);
      background: color-mix(in srgb, var(--text) 4%, transparent);
    }
  }

  &__savedname {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border: none;
    background: none;
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  &__tokens {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
    margin-top: -4px;
  }

  &__dot {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 4px;
  }

  &__part {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.9rem;
  }

  &__warn {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.82rem;
    color: var(--soon-text, #f5c06b);
  }

  &__preview {
    border: 1px solid var(--line);
    border-radius: 12px;
    overflow: hidden;
  }

  &__pre {
    margin: 0;
    padding: 10px 12px;
    max-height: 300px;
    overflow: auto;
    white-space: pre-wrap;
    word-break: break-word;
    font-family: inherit;
    font-size: 0.82rem;
    line-height: 1.45;
    background: color-mix(in srgb, var(--text) 4%, transparent);
    border-radius: 10px;
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  &__result {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: 14px;
    border: 1px solid #c79bff;
  }
}
</style>
