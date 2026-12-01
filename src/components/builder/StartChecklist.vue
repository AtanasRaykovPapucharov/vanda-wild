<!-- „Първи стъпки“ – кратък списък какво остава до готова книга; всяка стъпка води директно там -->
<template>
  <q-btn v-if="visible" flat rounded no-caps dense no-wrap class="steps-btn" :class="{ 'is-done': doneCount === items.length }" :aria-label="$t('builder.steps.title')">
    <q-circular-progress :value="pct" size="24px" :thickness="0.24" color="warning" track-color="grey-8" class="steps-btn__ring" />
    <span class="steps-btn__n gt-xs">{{ doneCount }}/{{ items.length }}</span>
    <q-tooltip v-if="!open">{{ $t('builder.steps.title') }}</q-tooltip>
    <q-menu v-model="open" :anchor="$q.screen.lt.sm ? 'bottom middle' : 'bottom left'" :self="$q.screen.lt.sm ? 'top middle' : 'top left'" :offset="[0, 6]" class="steps-menu">
      <div class="steps">
        <div class="steps__head">
          <span class="steps__title">{{ doneCount === items.length ? $t('builder.steps.allDone') : $t('builder.steps.title') }}</span>
          <span class="steps__count">{{ doneCount }}/{{ items.length }}</span>
        </div>
        <ol class="steps__list">
          <li v-for="s in items" :key="s.key" :class="{ 'is-done': s.done, 'is-next': s.key === next }">
            <button v-close-popup class="steps__item" @click="emit('go', s.key)">
              <q-icon :name="s.done ? 'sym_r_check_circle' : s.icon" size="19px" class="steps__ico" />
              <span class="steps__text">
                <b>{{ $t(`builder.steps.${s.key}`) }}</b>
                <span v-if="s.key === next">{{ $t(`builder.steps.${s.key}Hint`) }}</span>
              </span>
              <q-icon v-if="!s.done" name="sym_r_chevron_right" size="18px" class="steps__go" />
            </button>
          </li>
        </ol>
        <button v-close-popup class="steps__hide" @click="hide">{{ $t('builder.steps.hide') }}</button>
      </div>
    </q-menu>
  </q-btn>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { LANGS } from '@/builder/format.js'

const props = defineProps({
  story: { type: Object, required: true },
  storyId: { type: String, required: true },
  publishedAt: { type: String, default: null },
  visited: { type: Object, default: () => ({}) } // { cover, play } – стъпки, отбелязани от действие
})
const emit = defineEmits(['go'])
const { t } = useI18n()

const KEY = `gbh.studio.steps.${props.storyId}`
const read = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
const hidden = ref(read() === 'hidden')
const open = ref(false)
const store = (v) => {
  try {
    localStorage.setItem(KEY, v)
  } catch {
    /* няма хранилище */
  }
}
function hide() {
  hidden.value = true
  store('hidden')
}
// първия път списъкът се отваря сам (щракване другаде го затваря)
onMounted(() => {
  if (read() || doneCount.value === items.value.length) return
  setTimeout(() => {
    open.value = true
    store('seen')
  }, 700)
})

/** стойността по подразбиране на всеки език (примерната книга) */
const defaults = (key) => LANGS.map((l) => t(`builder.${key}`, {}, { locale: l }).trim())
const changed = (field, key) => {
  const d = defaults(key)
  const vals = Object.values(field ?? {}).map((v) => String(v ?? '').trim()).filter(Boolean)
  return vals.length > 0 && vals.some((v) => !d.includes(v))
}

const items = computed(() => {
  const s = props.story
  const c = s.cover ?? {}
  const startText = s.parts[s.start]?.text
  return [
    { key: 'name', icon: 'sym_r_title', done: changed(s.title, 'newTitle') },
    { key: 'cover', icon: 'sym_r_image', done: Boolean(props.visited.cover || c.image || s.background || c.art !== 'generic' || (c.accent && c.accent !== '#6b7bff')) },
    { key: 'start', icon: 'sym_r_edit_note', done: changed(startText, 'sample.c1x') },
    { key: 'branch', icon: 'sym_r_call_split', done: Object.keys(s.parts).length > 5 },
    { key: 'play', icon: 'sym_r_play_arrow', done: Boolean(props.visited.play) },
    { key: 'publish', icon: 'sym_r_publish', done: Boolean(props.publishedAt) }
  ]
})
const doneCount = computed(() => items.value.filter((s) => s.done).length)
const pct = computed(() => Math.round((doneCount.value / items.value.length) * 100))
const next = computed(() => items.value.find((s) => !s.done)?.key)
const visible = computed(() => !hidden.value)
</script>

<style lang="scss" scoped>
.steps-btn {
  padding: 2px 10px 2px 4px;
  border: 1px solid var(--line);

  &__n {
    margin-left: 6px;
    font-size: 0.8rem;
    font-weight: 800;
  }

  &__label {
    margin-left: 6px;
    font-size: 0.85rem;
  }

  &.is-done :deep(.q-circular-progress) {
    color: var(--q-positive) !important;
  }
}
</style>

<style lang="scss">
.steps-menu {
  border-radius: 16px !important;
  border: 1px solid var(--line-strong);
  background: #151935 !important;
  box-shadow: 0 16px 40px -18px rgba(0, 0, 0, 0.6);
}

body.body--light .steps-menu {
  background: #fffdf8 !important;
}

.steps {
  width: min(290px, calc(100vw - 24px));

  &__head {
    display: flex;
    align-items: center;
    padding: 12px 14px 6px;
  }

  &__title {
    flex: 1;
    font-weight: 800;
    font-size: 0.95rem;
  }

  &__count {
    font-size: 0.8rem;
    font-weight: 800;
    color: var(--gold);
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0 6px 4px;
  }

  &__item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    width: 100%;
    padding: 7px 8px;
    border: none;
    border-radius: 10px;
    background: none;
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;

    &:hover {
      background: color-mix(in srgb, var(--text) 6%, transparent);
    }
  }

  &__ico {
    flex: none;
    margin-top: 1px;
    color: var(--muted);
  }

  &__text {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;

    b {
      font-size: 0.86rem;
      font-weight: 600;
    }

    span {
      font-size: 0.76rem;
      color: var(--muted);
      line-height: 1.35;
    }
  }

  &__go {
    color: var(--muted);
    margin-top: 1px;
  }

  li.is-done .steps__ico {
    color: var(--q-positive);
  }

  li.is-done b {
    color: var(--muted);
    text-decoration: line-through;
  }

  li.is-next .steps__item {
    background: color-mix(in srgb, var(--gold) 12%, transparent);
  }

  li.is-next .steps__ico,
  li.is-next .steps__go {
    color: var(--gold);
  }

  &__hide {
    display: block;
    width: 100%;
    padding: 9px;
    border: none;
    border-top: 1px solid var(--line);
    background: none;
    color: var(--muted);
    font: inherit;
    font-size: 0.78rem;
    cursor: pointer;

    &:hover {
      color: var(--text);
    }
  }
}
</style>
