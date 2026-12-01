<!--
  Раздел „Глави“: колко глави и части има книгата, колко и кои части (№) са във всяка глава.
  Главите се преименуват, подреждат, оцветяват, добавят и трият; частите се отварят с клик.
-->
<template>
  <div class="chpanel">
    <div class="chpanel__summary">
      <div v-for="s in summary" :key="s.key" class="chpanel__stat">
        <b>{{ s.value }}</b>
        <span>{{ $t(`builder.sum.${s.key}`, { n: s.value }, s.value) }}</span>
      </div>
    </div>

    <div class="chpanel__list">
      <article
        v-for="(c, i) in story.chapters"
        :key="c.id"
        class="chap"
        :class="{ 'chap--focus': focus === c.id }"
        :style="{ '--g': c.color }"
      >
        <div class="chap__head">
          <q-btn flat round dense size="sm" class="chap__color" :aria-label="$t('builder.chapterColor')">
            <span class="chap__dot" />
            <q-menu>
              <div class="chap__swatches">
                <button v-for="col in CHAPTER_COLORS" :key="col" class="chap__swatch" :style="{ background: col }" :aria-label="col" @click="c.color = col" />
              </div>
            </q-menu>
          </q-btn>
          <span class="chap__index">{{ $t('builder.chapterN', { n: i + 1 }) }}</span>
          <q-space />
          <q-btn flat round dense size="sm" :icon="focus === c.id ? 'sym_r_visibility_off' : 'sym_r_center_focus_strong'" @click="$emit('focus', focus === c.id ? null : c.id)">
            <q-tooltip>{{ focus === c.id ? $t('builder.showAll') : $t('builder.showOnly') }}</q-tooltip>
          </q-btn>
          <q-btn flat round dense size="sm" icon="sym_r_arrow_upward" :disable="i === 0" @click="moveChapter(story, c.id, -1)" />
          <q-btn flat round dense size="sm" icon="sym_r_arrow_downward" :disable="i === story.chapters.length - 1" @click="moveChapter(story, c.id, 1)" />
          <q-btn flat round dense size="sm" icon="sym_r_delete" :disable="story.chapters.length <= 1" @click="$emit('delete-chapter', c.id)">
            <q-tooltip>{{ $t('builder.deleteChapter') }}</q-tooltip>
          </q-btn>
        </div>

        <LangInput :field="c.title" :lang="lang" :main="main" :multi="multi" :label="$t('builder.chapterTitle')" :placeholder="$t('builder.chapterN', { n: i + 1 })" maxlength="80" />

        <div class="chap__meta">
          <q-icon name="sym_r_layers" size="16px" />
          <span>
            {{ $t('builder.partsCount', { n: partIds(c.id).length }, partIds(c.id).length) }}<template v-if="partIds(c.id).length"> · №{{ ranges(partIds(c.id).map((id) => story.parts[id].num)) }}</template>
          </span>
          <span v-if="endingsIn(c.id)" class="chap__ends"><q-icon name="sym_r_flag" size="14px" />{{ endingsIn(c.id) }}</span>
        </div>

        <div class="chap__parts">
          <button
            v-for="id in partIds(c.id)"
            :key="id"
            class="chap__part"
            :class="{ 'is-selected': selected === id, 'is-start': story.start === id }"
            :style="{ '--t': TYPE_META[story.parts[id].type].color }"
            @click="$emit('select', id)"
          >
            <b>№{{ story.parts[id].num }}</b>
            <q-icon :name="TYPE_META[story.parts[id].type].icon" size="14px" />
            <span class="ellipsis">{{ txt(story.parts[id].title, lang, main) || $t(`builder.types.${story.parts[id].type}`) }}</span>
          </button>
          <button class="chap__part chap__part--add" @click="$emit('add-part', c.id)">
            <q-icon name="sym_r_add" size="16px" />{{ $t('builder.addPart') }}
          </button>
        </div>
      </article>
    </div>

    <div class="chpanel__actions">
      <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_create_new_folder" :label="$t('builder.addChapter')" @click="add" />
      <q-btn flat rounded no-caps icon="sym_r_format_list_numbered" :label="$t('builder.renumber')" @click="$emit('renumber')">
        <q-tooltip max-width="260px">{{ $t('builder.renumberHint') }}</q-tooltip>
      </q-btn>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import LangInput from './LangInput.vue'
import { CHAPTER_COLORS, addChapter, edgesOf, mainLang, moveChapter, partsOf, ranges, txt } from '@/builder/format.js'
import { TYPE_META } from '@/builder/meta.js'

const props = defineProps({
  story: { type: Object, required: true },
  lang: { type: String, required: true },
  selected: { type: String, default: null },
  focus: { type: String, default: null }
})
const emit = defineEmits(['select', 'focus', 'add-part', 'delete-chapter', 'renumber'])

const main = computed(() => mainLang(props.story))
const multi = computed(() => props.story.langs.length > 1)
const partIds = (cid) => partsOf(props.story, cid)
const endingsIn = (cid) => partIds(cid).filter((id) => props.story.parts[id].type === 'ending').length

const summary = computed(() => {
  const ps = Object.values(props.story.parts)
  return [
    { key: 'chapters', value: props.story.chapters.length },
    { key: 'parts', value: ps.length },
    { key: 'choices', value: edgesOf(props.story).length },
    { key: 'endings', value: ps.filter((p) => p.type === 'ending').length }
  ]
})

function add() {
  const id = addChapter(props.story, {})
  emit('focus', id)
}
</script>

<style lang="scss" scoped>
.chpanel {
  display: flex;
  flex-direction: column;
  gap: 14px;

  &__summary {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 10px 4px;
    border-radius: 12px;
    background: var(--surface);
    border: 1px solid var(--line);
    font-size: 0.75rem;
    color: var(--muted);
    text-align: center;

    b {
      font-family: var(--font-display);
      font-size: 1.4rem;
      color: var(--text);
      line-height: 1.1;
    }
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
}

.chap {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--line);
  border-left: 4px solid var(--g);
  background: color-mix(in srgb, var(--g) 6%, var(--surface));
  transition: box-shadow 0.2s ease;

  &--focus {
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--g) 60%, transparent);
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  &__dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--g);
  }

  &__swatches {
    display: grid;
    grid-template-columns: repeat(4, 26px);
    gap: 8px;
    padding: 10px;
  }

  &__swatch {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 2px solid var(--bg);
    cursor: pointer;
  }

  &__index {
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.86rem;
    color: var(--muted);
  }

  &__ends {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin-left: auto;
  }

  &__parts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__part {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 100%;
    padding: 4px 9px;
    border-radius: 9px;
    font: inherit;
    font-size: 0.8rem;
    color: var(--text);
    background: var(--surface);
    border: 1px solid var(--line);
    border-bottom: 2px solid var(--t);
    cursor: pointer;

    .q-icon {
      color: var(--t);
      flex: none;
    }

    span {
      max-width: 140px;
    }

    &:hover {
      background: var(--surface-hover);
    }

    &.is-selected {
      outline: 2px solid var(--t);
    }

    &.is-start b {
      color: var(--gold);
    }

    &--add {
      border-style: dashed;
      border-bottom-width: 1px;
      color: var(--muted);
    }
  }
}
</style>
