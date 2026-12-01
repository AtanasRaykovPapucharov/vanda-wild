<!-- Редакция на една част: №, глава, вид, текст (БГ/EN), избори / зар / задача / край, промени -->
<template>
  <div v-if="p" class="ppanel">
    <div class="ppanel__head">
      <span class="ppanel__num" :style="{ '--g': chapter?.color }">№{{ p.num }}</span>
      <div class="ppanel__crumb ellipsis">{{ txt(p.title, lang, main) || $t(`builder.types.${p.type}`) }}</div>
      <span v-if="story.start === id" class="soon-pill">{{ $t('builder.start') }}</span>
      <q-space />
      <q-btn flat round dense icon="sym_r_close" :aria-label="$t('builder.closePanel')" @click="$emit('select', null)" />
    </div>

    <!-- проблеми в тази част -->
    <div v-for="(pr, i) in problems" :key="i" class="ppanel__problem" :class="`ppanel__problem--${pr.level}`">
      <q-icon :name="ICON[pr.level]" size="18px" />
      <span>{{ $t(`builder.problems.${pr.code}`, pr.params ?? {}) }}</span>
    </div>

    <div class="ppanel__row">
      <q-input v-model.number="p.num" type="number" outlined dense class="ppanel__numinput" :label="$t('builder.number')" min="1" />
      <q-select
        v-model="p.chapter"
        outlined
        dense
        emit-value
        map-options
        class="col"
        :options="story.chapters.map((c) => ({ value: c.id, label: chapterName(story, c.id, lang, t), color: c.color }))"
        :label="$t('builder.inChapter')"
      >
        <template #option="{ itemProps, opt }">
          <q-item v-bind="itemProps">
            <q-item-section avatar style="min-width: 24px"><span class="ppanel__dot" :style="{ background: opt.color }" /></q-item-section>
            <q-item-section>{{ opt.label }}</q-item-section>
          </q-item>
        </template>
      </q-select>
    </div>

    <LangInput :field="p.title" :lang="lang" :main="main" :multi="multi" :label="$t('builder.partTitle')" :maxlength="LIMITS.title" />

    <q-btn-toggle
      v-model="p.type"
      spread
      no-caps
      unelevated
      rounded
      toggle-color="warning"
      toggle-text-color="dark"
      class="ppanel__types"
      :options="TYPES.map((x) => ({ value: x, label: $t(`builder.types.${x}`), icon: TYPE_META[x].icon }))"
    />
    <div class="text-caption text-muted ppanel__typehint">{{ $t(`builder.typeHints.${p.type}`) }}</div>

    <LangInput
      :field="p.text"
      :lang="lang"
      :main="main"
      :multi="multi"
      textarea
      :dense="false"
      class="ppanel__text"
      :label="p.type === 'quiz' ? $t('builder.question') : $t('builder.text')"
      :maxlength="LIMITS.text"
      counter
      :hint="$t('builder.textHint')"
    />

    <!-- текст при условие -->
    <div v-for="(x, i) in p.extra" :key="x.id" class="xtra">
      <div class="xtra__head">
        <q-icon name="sym_r_visibility_lock" size="16px" />
        <span>{{ $t('builder.extra') }} {{ i + 1 }}</span>
        <q-space />
        <q-btn flat round dense size="sm" icon="sym_r_add_moderator" :aria-label="$t('builder.addCond')" @click="x.if.push(newCond())">
          <q-tooltip>{{ $t('builder.addCond') }}</q-tooltip>
        </q-btn>
        <q-btn flat round dense size="sm" icon="sym_r_delete" :aria-label="$t('builder.removeExtra')" @click="p.extra.splice(i, 1)" />
      </div>
      <div v-for="(k, j) in x.if" :key="j" class="choice__cond">
        <span class="text-caption text-muted choice__word">{{ j ? $t('builder.and') : $t('builder.onlyIf') }}</span>
        <q-select v-model="k.var" outlined dense :options="varNames" class="choice__var" />
        <q-select v-model="k.op" outlined dense :options="COND_OPS" class="choice__op" />
        <q-input v-model="k.value" outlined dense class="choice__val" />
        <q-btn flat round dense size="sm" icon="sym_r_close" @click="x.if.splice(j, 1)" />
      </div>
      <LangInput :field="x.text" :lang="lang" :main="main" :multi="multi" textarea :dense="false" :label="$t('builder.text')" :maxlength="LIMITS.text" />
    </div>
    <q-btn flat rounded no-caps dense icon="sym_r_add" class="self-start" :label="$t('builder.addExtra')" @click="addExtra">
      <q-tooltip max-width="260px">{{ $t('builder.extraHint') }}</q-tooltip>
    </q-btn>

    <!-- РАЗКАЗ: избори -->
    <section v-if="p.type === 'story'" class="ppanel__sec">
      <div class="ppanel__sectitle">{{ $t('builder.choices') }} <span class="text-muted">{{ p.choices.length }}</span></div>
      <div v-for="(c, i) in p.choices" :key="c.id" class="choice">
        <div class="choice__row">
          <LangInput :field="c.label" :lang="lang" :main="main" :multi="multi" class="col" :placeholder="$t('builder.choicePlaceholder')" :maxlength="LIMITS.label" />
          <q-btn flat round dense size="sm" icon="sym_r_arrow_upward" :disable="i === 0" @click="move(i, -1)" />
          <q-btn flat round dense size="sm" icon="sym_r_more_vert">
            <q-menu>
              <q-list dense style="min-width: 220px">
                <q-item v-close-popup clickable @click="c.if.push(newCond())">
                  <q-item-section avatar><q-icon name="sym_r_lock" /></q-item-section>
                  <q-item-section>{{ $t('builder.addCond') }}</q-item-section>
                </q-item>
                <q-item v-close-popup clickable :disable="!varNames.length" @click="c.set.push(newSet())">
                  <q-item-section avatar><q-icon name="sym_r_tune" /></q-item-section>
                  <q-item-section>{{ $t('builder.addChoiceEffect') }}</q-item-section>
                </q-item>
                <q-item v-close-popup clickable @click="p.choices.splice(i, 1)">
                  <q-item-section avatar><q-icon name="sym_r_delete" color="negative" /></q-item-section>
                  <q-item-section>{{ $t('builder.removeChoice') }}</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
        <TargetSelect v-model="c.to" :story="story" :lang="lang" :self="id" :label="$t('builder.leadsTo')" @create="c.to = createPart(id)" @go="$emit('select', $event)" />
        <div v-for="(k, j) in c.if" :key="`c${j}`" class="choice__cond">
          <q-icon name="sym_r_lock" size="16px" class="text-muted" />
          <span class="text-caption text-muted choice__word">{{ j ? $t('builder.and') : $t('builder.onlyIf') }}</span>
          <q-select v-model="k.var" outlined dense :options="varNames" class="choice__var" />
          <q-select v-model="k.op" outlined dense :options="COND_OPS" class="choice__op" />
          <q-input v-model="k.value" outlined dense class="choice__val" />
          <q-btn flat round dense size="sm" icon="sym_r_close" :aria-label="$t('builder.removeCond')" @click="c.if.splice(j, 1)" />
        </div>
        <div v-for="(e, j) in c.set" :key="`s${j}`" class="choice__cond choice__cond--set">
          <q-icon name="sym_r_tune" size="16px" class="text-muted" />
          <span class="text-caption text-muted choice__word">{{ $t('builder.onChoose') }}</span>
          <q-select v-model="e.var" outlined dense :options="varNames" class="choice__var" />
          <q-select v-model="e.op" outlined dense :options="SET_OPS" class="choice__op" />
          <q-input v-model="e.value" outlined dense class="choice__val" />
          <q-btn flat round dense size="sm" icon="sym_r_close" @click="c.set.splice(j, 1)" />
        </div>
      </div>
      <q-btn flat rounded no-caps icon="sym_r_add" :label="$t('builder.addChoice')" @click="addChoice" />
    </section>

    <!-- ЗАР -->
    <section v-else-if="p.type === 'dice'" class="ppanel__sec">
      <div class="ppanel__sectitle">{{ $t('builder.diceRule') }}</div>
      <div class="row q-col-gutter-sm">
        <q-input v-model.number="p.dice.sides" type="number" outlined dense class="col" :label="$t('builder.sides')" min="2" max="20" />
        <q-input v-model.number="p.dice.need" type="number" outlined dense class="col" :label="$t('builder.need')" min="1" :max="p.dice.sides" />
      </div>
      <div class="text-caption text-muted">{{ $t('builder.diceChance', { p: chance }) }}</div>
      <TargetSelect v-model="p.dice.win" :story="story" :lang="lang" :self="id" :label="$t('builder.exits.win')" @create="p.dice.win = createPart(id)" @go="$emit('select', $event)" />
      <TargetSelect v-model="p.dice.lose" :story="story" :lang="lang" :self="id" :label="$t('builder.exits.lose')" @create="p.dice.lose = createPart(id)" @go="$emit('select', $event)" />
    </section>

    <!-- ЗАДАЧА -->
    <section v-else-if="p.type === 'quiz'" class="ppanel__sec">
      <LangInput :field="p.quiz.answer" :lang="lang" :main="main" :multi="multi" :label="$t('builder.answer')" :hint="$t('builder.answerHint')" />
      <TargetSelect v-model="p.quiz.right" :story="story" :lang="lang" :self="id" :label="$t('builder.exits.right')" @create="p.quiz.right = createPart(id)" @go="$emit('select', $event)" />
      <TargetSelect v-model="p.quiz.wrong" :story="story" :lang="lang" :self="id" :label="$t('builder.exits.wrong')" @create="p.quiz.wrong = createPart(id)" @go="$emit('select', $event)" />
    </section>

    <!-- КРАЙ -->
    <section v-else class="ppanel__sec">
      <div class="ppanel__sectitle">{{ $t('builder.endingKind') }}</div>
      <q-btn-toggle
        v-model="p.ending.kind"
        spread
        no-caps
        unelevated
        rounded
        toggle-color="warning"
        toggle-text-color="dark"
        :options="ENDING_KINDS.map((k) => ({ value: k, label: $t(`builder.endings.${k}`), icon: ENDING_META[k].icon }))"
      />
    </section>

    <!-- откъде се стига дотук -->
    <section class="ppanel__sec">
      <div class="ppanel__sectitle">{{ $t('builder.incoming') }} <span class="text-muted">{{ incoming.length }}</span></div>
      <div v-if="!incoming.length" class="text-caption text-muted">{{ story.start === id ? $t('builder.incomingStart') : $t('builder.incomingNone') }}</div>
      <div class="ppanel__chips">
        <q-chip v-for="x in incoming" :key="x" clickable dense square icon="sym_r_subdirectory_arrow_right" @click="$emit('select', x)">{{ partLabel(story, x, lang, t) }}</q-chip>
      </div>
    </section>

    <!-- промени по променливите -->
    <section class="ppanel__sec">
      <div class="ppanel__sectitle">
        {{ $t('builder.effects') }}
        <q-icon name="sym_r_help" size="16px" class="text-muted"><q-tooltip max-width="260px">{{ $t('builder.effectsHint') }}</q-tooltip></q-icon>
      </div>
      <div v-for="(s, i) in p.set" :key="i" class="effect">
        <q-select v-model="s.var" outlined dense :options="varNames" class="col" :label="$t('builder.variable')" />
        <q-select v-model="s.op" outlined dense :options="SET_OPS" class="effect__op" />
        <q-input v-model="s.value" outlined dense class="effect__val" />
        <q-btn flat round dense size="sm" icon="sym_r_close" @click="p.set.splice(i, 1)" />
      </div>
      <q-btn flat rounded no-caps icon="sym_r_add" :label="$t('builder.addEffect')" :disable="!varNames.length" @click="p.set.push({ var: varNames[0], op: '+', value: '1' })" />
      <div v-if="!varNames.length" class="text-caption text-muted">{{ $t('builder.noVars') }}</div>
    </section>

    <div class="ppanel__actions">
      <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_play_arrow" :label="$t('builder.playFromHere')" @click="$emit('play', id)" />
      <q-btn v-if="story.start !== id" flat rounded no-caps icon="sym_r_flag" :label="$t('builder.makeStart')" @click="story.start = id" />
      <q-btn flat rounded no-caps icon="sym_r_content_copy" :label="$t('builder.duplicatePart')" @click="$emit('duplicate', id)" />
      <q-btn flat rounded no-caps color="negative" icon="sym_r_delete" :label="$t('builder.deletePart')" @click="$emit('delete', id)" />
    </div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import LangInput from './LangInput.vue'
import TargetSelect from './TargetSelect.vue'
import { COND_OPS, ENDING_KINDS, LIMITS, SET_OPS, TYPES, chapterName, edgesOf, mainLang, normalizePart, partLabel, txt, uid } from '@/builder/format.js'
import { ENDING_META, TYPE_META } from '@/builder/meta.js'

const ICON = { error: 'sym_r_error', warn: 'sym_r_warning', info: 'sym_r_translate' }
const props = defineProps({
  story: { type: Object, required: true },
  id: { type: String, required: true },
  lang: { type: String, required: true },
  /** (fromId) => новото id */
  createPart: { type: Function, required: true },
  problems: { type: Array, default: () => [] }
})
defineEmits(['select', 'delete', 'duplicate', 'play'])
const { t } = useI18n()

const p = computed(() => props.story.parts[props.id])
const main = computed(() => mainLang(props.story))
const multi = computed(() => props.story.langs.length > 1)
const chapter = computed(() => props.story.chapters.find((c) => c.id === p.value?.chapter))
const varNames = computed(() => Object.keys(props.story.vars))
const incoming = computed(() => [...new Set(edgesOf(props.story).filter((e) => e.to === props.id).map((e) => e.from))])
const chance = computed(() => {
  const { sides, need } = p.value.dice
  if (!(sides >= 2) || !(need >= 1)) return 0
  return Math.max(0, Math.min(100, Math.round(((sides - need + 1) / sides) * 100)))
})

// при смяна на вида – липсващите полета се допълват (старите остават)
watch(() => p.value?.type, () => p.value && normalizePart(p.value, main.value))

function addChoice() {
  p.value.choices.push({ id: uid('o'), label: {}, to: '', if: [], set: [] })
}
function move(i, d) {
  const a = p.value.choices
  const [x] = a.splice(i, 1)
  a.splice(i + d, 0, x)
}
const newCond = () => ({ var: varNames.value[0] ?? '', op: '>=', value: '1' })
const newSet = () => ({ var: varNames.value[0] ?? '', op: '+', value: '1' })
function addExtra() {
  p.value.extra.push({ id: uid('x'), if: [newCond()], text: {} })
}
</script>

<style lang="scss" scoped>
.xtra {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px dashed var(--line-strong);

  &__head {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--muted);
  }
}

.ppanel {
  display: flex;
  flex-direction: column;
  gap: 12px;

  &__head {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  &__num {
    flex: none;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 8px;
    background: color-mix(in srgb, var(--g, #8c9cff) 26%, transparent);
  }

  &__crumb {
    font-weight: 700;
    font-size: 1.05rem;
    min-width: 0;
  }

  &__row {
    display: flex;
    gap: 8px;
  }

  &__numinput {
    width: 92px;
  }

  &__dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }

  &__problem {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    font-size: 0.86rem;
    background: color-mix(in srgb, #ffb36b 14%, transparent);

    &--error {
      background: color-mix(in srgb, #ff6f7d 16%, transparent);
    }

    &--info {
      background: var(--surface-hover);
      color: var(--muted);
    }
  }

  &__types {
    border: 1px solid var(--line);
    background: var(--surface);
  }

  &__typehint {
    margin-top: -6px;
  }

  &__text :deep(textarea) {
    min-height: 120px;
    line-height: 1.5;
  }

  &__sec {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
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

  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
}

.choice {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--line);

  &__row {
    display: flex;
    align-items: flex-start;
    gap: 2px;
  }

  &__cond {
    display: flex;
    align-items: center;
    gap: 6px;

    &--set .q-icon {
      color: var(--gold);
    }
  }

  &__word {
    min-width: 54px;
  }

  &__var {
    flex: 1;
    min-width: 0;
  }

  &__op {
    width: 62px;
  }

  &__val {
    width: 58px;
  }
}

.effect {
  display: flex;
  align-items: center;
  gap: 6px;

  &__op {
    width: 64px;
  }

  &__val {
    width: 70px;
  }
}
</style>
