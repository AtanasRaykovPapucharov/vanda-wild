<!-- Настройки на цялата книга-игра: езици, заглавие, корица, начална част, променливи -->
<template>
  <div class="spanel">
    <!-- корица и фон -->
    <section class="spanel__sec spanel__sec--first">
      <div class="spanel__sectitle">{{ $t('builder.media.title') }}</div>
      <div class="look">
        <button class="look__cover" :aria-label="$t('builder.media.edit')" @click="openMedia('cover')">
          <BookCover :book="coverBook" />
          <span class="look__hover"><q-icon name="sym_r_edit" size="20px" /></span>
        </button>
        <div class="look__side">
          <button class="look__bg" :class="{ 'is-empty': !story.background }" @click="openMedia('bg')">
            <span v-if="story.background" class="look__bgimg" :style="{ backgroundImage: `url(&quot;${story.background.image}&quot;)` }" />
            <q-icon v-else name="sym_r_wallpaper" size="20px" />
            <span class="look__bglabel">{{ story.background ? $t('builder.media.bgOn') : $t('builder.media.bgOff') }}</span>
          </button>
          <div class="look__state">
            <q-icon :name="story.cover.image ? 'sym_r_photo' : 'sym_r_palette'" size="15px" />
            {{ story.cover.image ? $t('builder.media.modePhoto') : $t(`builder.arts.${story.cover.art}`) }}
          </div>
          <q-btn unelevated rounded no-caps dense class="btn-ghost look__btn" icon="sym_r_add_photo_alternate" :label="$t('builder.media.edit')" @click="openMedia('cover')" />
        </div>
      </div>
    </section>

    <section class="spanel__sec">
      <div class="spanel__sectitle">{{ $t('builder.media.secText') }}</div>
    <LangInput :field="story.title" :lang="lang" :main="main" :multi="multi" :label="$t('builder.bookTitle')" :maxlength="LIMITS.title" />
    <LangInput :field="story.subtitle" :lang="lang" :main="main" :multi="multi" :label="$t('builder.bookSubtitle')" maxlength="80" />
    <LangInput :field="story.description" :lang="lang" :main="main" :multi="multi" textarea :dense="false" :label="$t('builder.bookDescription')" maxlength="500" counter />
    </section>

    <!-- езици -->
    <section class="spanel__sec">
      <div class="spanel__sectitle">
        {{ $t('builder.languages') }}
        <q-icon name="sym_r_help" size="16px" class="text-muted"><q-tooltip max-width="280px">{{ $t('builder.languagesHint') }}</q-tooltip></q-icon>
      </div>
      <div class="spanel__langs">
        <q-checkbox
          v-for="l in LANGS"
          :key="l"
          :model-value="story.langs.includes(l)"
          :label="$t(`builder.langNames.${l}`)"
          :disable="story.langs.length === 1 && story.langs[0] === l"
          dense
          @update:model-value="(on) => toggleLang(l, on)"
        />
      </div>
      <q-btn-toggle
        v-if="story.langs.length > 1"
        :model-value="story.langs[0]"
        no-caps
        unelevated
        rounded
        dense
        toggle-color="warning"
        toggle-text-color="dark"
        class="spanel__main"
        :options="story.langs.map((l) => ({ value: l, label: $t('builder.mainLangIs', { l: l.toUpperCase() }) }))"
        @update:model-value="setMain"
      />
      <div v-if="story.langs.length > 1" class="text-caption text-muted">{{ $t('builder.translated', { p: translated }) }}</div>
    </section>

    <section class="spanel__sec">
      <div class="spanel__sectitle">{{ $t('builder.media.secStart') }}</div>

    <q-select
      v-model="story.start"
      outlined
      dense
      emit-value
      map-options
      :options="Object.keys(story.parts).sort((a, b) => story.parts[a].num - story.parts[b].num).map((id) => ({ value: id, label: partLabel(story, id, lang, t) }))"
      :label="$t('builder.startPart')"
    />
    </section>

    <section class="spanel__sec">
      <div class="spanel__sectitle">
        {{ $t('builder.vars') }}
        <q-icon name="sym_r_help" size="16px" class="text-muted"><q-tooltip max-width="280px">{{ $t('builder.varsHint') }}</q-tooltip></q-icon>
      </div>
      <div v-for="name in Object.keys(story.vars)" :key="name" class="var">
        <q-input :model-value="name" outlined dense class="col" :label="$t('builder.varName')" debounce="600" @update:model-value="(v) => rename(name, v)" />
        <q-input :model-value="String(story.vars[name])" outlined dense class="var__val" :label="$t('builder.varStart')" @update:model-value="(v) => (story.vars[name] = parseValue(v))" />
        <q-btn flat round dense size="sm" icon="sym_r_close" @click="delete story.vars[name]" />
      </div>
      <q-btn flat rounded no-caps icon="sym_r_add" :label="$t('builder.addVar')" :disable="Object.keys(story.vars).length >= LIMITS.vars" @click="addVar" />
    </section>

    <div class="text-caption text-muted">{{ $t('builder.mapHint') }}</div>
    <CoverDialog v-model="mediaOpen" :story="story" :story-id="storyId" :lang="lang" :start="mediaTab" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import BookCover from '@/components/BookCover.vue'
import LangInput from './LangInput.vue'
import CoverDialog from './CoverDialog.vue'
import { LANGS, LIMITS, mainLang, partLabel, tr } from '@/builder/format.js'
import { coverBook as makeCover } from '@/builder/cover.js'
import { parseValue } from '@/builder/engine.js'

const props = defineProps({
  story: { type: Object, required: true },
  storyId: { type: String, default: '' },
  lang: { type: String, required: true }
})
const emit = defineEmits(['lang', 'media'])
const { t } = useI18n()

const main = computed(() => mainLang(props.story))
const multi = computed(() => props.story.langs.length > 1)

const coverBook = computed(() => {
  const b = makeCover({ id: props.storyId, story: props.story, lang: props.lang })
  return { ...b, title: b.title || t('builder.noTitle') }
})

const mediaOpen = ref(false)
const mediaTab = ref('cover')
function openMedia(tab) {
  mediaTab.value = tab
  mediaOpen.value = true
  emit('media')
}
defineExpose({ openMedia })

/** колко % от текстовете на частите имат превод на всички езици */
const translated = computed(() => {
  const ps = Object.values(props.story.parts).filter((p) => String(tr(p.text, main.value)).trim())
  if (!ps.length) return 100
  const ok = ps.filter((p) => props.story.langs.every((l) => String(tr(p.text, l)).trim())).length
  return Math.round((ok / ps.length) * 100)
})

function toggleLang(l, on) {
  const langs = props.story.langs
  if (on && !langs.includes(l)) langs.push(l)
  if (!on && langs.length > 1) props.story.langs = langs.filter((x) => x !== l)
  if (!props.story.langs.includes(props.lang)) emit('lang', props.story.langs[0])
  else if (on) emit('lang', l) // току-що добавен – пиши на него
}
function setMain(l) {
  props.story.langs = [l, ...props.story.langs.filter((x) => x !== l)]
}

function addVar() {
  let n = Object.keys(props.story.vars).length + 1
  while (`${t('builder.varDefault')}${n}` in props.story.vars) n++
  props.story.vars[`${t('builder.varDefault')}${n}`] = 0
}

/** преименуване – обновява и условията, и промените във всички части */
function rename(from, to) {
  to = String(to ?? '').trim().slice(0, 30)
  if (!to || to === from || to in props.story.vars) return
  const vars = {}
  for (const [k, v] of Object.entries(props.story.vars)) vars[k === from ? to : k] = v
  props.story.vars = vars
  for (const p of Object.values(props.story.parts)) {
    for (const c of p.choices) {
      for (const x of c.if ?? []) if (x.var === from) x.var = to
      for (const s of c.set ?? []) if (s.var === from) s.var = to
    }
    for (const x of p.extra ?? []) for (const k of x.if) if (k.var === from) k.var = to
    for (const s of p.set) if (s.var === from) s.var = to
  }
}
</script>

<style lang="scss" scoped>
.spanel {
  display: flex;
  flex-direction: column;
  gap: 12px;

  &__langs {
    display: flex;
    gap: 18px;
  }

  &__main {
    align-self: flex-start;
    border: 1px solid var(--line);
  }

  &__sec {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--line);

    &--first {
      padding-top: 0;
      border-top: none;
    }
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
}

.look {
  display: flex;
  gap: 14px;
  align-items: stretch;

  &__cover {
    position: relative;
    width: 118px;
    flex: none;
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
    border-radius: 6px 16px 16px 6px;

    &:hover .look__hover,
    &:focus-visible .look__hover {
      opacity: 1;
    }
  }

  &__hover {
    position: absolute;
    inset: 0;
    z-index: 6;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: inherit;
    background: rgba(8, 6, 24, 0.45);
    color: #fff;
    opacity: 0;
    transition: opacity 0.15s;
  }

  &__side {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__bg {
    position: relative;
    flex: 1;
    min-height: 70px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: color-mix(in srgb, var(--text) 4%, transparent);
    color: var(--muted);
    overflow: hidden;
    cursor: pointer;
    font: inherit;

    &.is-empty {
      border: 2px dashed var(--line-strong);
    }

    &:hover {
      border-color: var(--gold);
    }
  }

  &__bgimg {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
  }

  &__bglabel {
    position: relative;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 99px;
  }

  &__bg:not(.is-empty) &__bglabel {
    margin-top: auto;
    margin-bottom: 6px;
    background: rgba(8, 6, 24, 0.7);
    color: #fff;
  }

  &__state {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8rem;
    color: var(--muted);
  }

  &__btn {
    align-self: stretch;
  }
}

.var {
  display: flex;
  align-items: center;
  gap: 6px;

  &__val {
    width: 92px;
  }
}
</style>
