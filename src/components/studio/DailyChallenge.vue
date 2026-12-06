<template>
  <!-- one small drawing task a day, a streak, and badges -->
  <div class="daily vw-column">
    <div class="row items-start no-wrap">
      <div class="col">
        <div class="kicker">{{ $t('studio.daily.kicker') }} · {{ today }}</div>
        <div class="display d-title">{{ ch[0] }}</div>
        <p class="d-text">{{ ch[1] }}</p>
      </div>
      <div class="streak" :aria-label="$t('studio.daily.streak', { n: studio.streak })">
        <q-icon name="local_fire_department" size="30px" />
        <b>{{ studio.streak }}</b>
        <span>{{ $t('studio.daily.days', studio.streak) }}</span>
      </div>
    </div>
    <div class="row items-center q-gutter-sm q-mt-sm">
      <q-btn v-if="!studio.doneToday" unelevated rounded no-caps color="accent" text-color="dark" icon="check" :label="$t('studio.daily.done')" @click="markDone" />
      <span v-else class="done-msg"><q-icon name="task_alt" size="20px" /> {{ $t('studio.daily.doneMsg') }}
        <q-btn flat dense no-caps size="sm" color="white" :label="$t('studio.daily.undo')" @click="studio.unmarkToday()" /></span>
      <q-btn v-if="tool" outline rounded no-caps color="white" icon="handyman" :label="$t('studio.tools.' + tool)" :to="{ name: 'studio-tool', params: { tool } }" />
      <q-btn flat rounded no-caps color="white" icon="photo_camera" :label="$t('studio.daily.photo')" :to="{ name: 'sketchbook' }" />
    </div>
    <!-- the last four weeks -->
    <div class="cal" :aria-label="$t('studio.daily.calendar')">
      <span v-for="d in days" :key="d.key" class="day" :class="{ on: d.done, today: d.today }" :title="d.label" />
    </div>
    <div class="badges">
      <span v-for="b in BADGES" :key="b.id" class="badge" :class="{ on: studio.badges.includes(b.id) }">
        <q-icon :name="b.icon" size="18px" />
        <q-tooltip>{{ $t('studio.badge.' + b.id) }}</q-tooltip>
      </span>
      <span class="total">{{ $t('studio.daily.total', { n: studio.total, best: studio.best }) }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useStudioStore, BADGES, dayKey } from 'stores/studio'
import { CHALLENGES, CHALLENGE_TOOLS, challengeIndex } from 'src/content/challenges'

const { t, locale } = useI18n()
const $q = useQuasar()
const studio = useStudioStore()
const idx = challengeIndex()
const ch = computed(() => (CHALLENGES[locale.value] || CHALLENGES.bg)[idx])
const tool = CHALLENGE_TOOLS[idx]
const today = new Date().toLocaleDateString(locale.value, { day: 'numeric', month: 'long' })
const days = computed(() => Array.from({ length: 28 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - 27 + i)
  const k = dayKey(d)
  return { key: k, done: k in studio.done, today: i === 27, label: d.toLocaleDateString(locale.value) }
}))
function markDone () {
  const before = studio.badges.length
  studio.markToday(idx)
  if (studio.badges.length > before) {
    const b = studio.badges[studio.badges.length - 1]
    $q.notify({ message: t('studio.daily.newBadge', { name: t('studio.badge.' + b) }), icon: 'military_tech', color: 'primary' })
  }
}
</script>

<style scoped lang="scss">
.daily { border-radius: 20px; padding: 20px 22px; border: 1px solid rgba(255, 210, 122, .45); box-shadow: 0 18px 40px rgba(0, 0, 0, .35); }
.kicker { font-family: var(--script); font-size: 1.3rem; color: #ffd27a; }
.d-title { font-size: 1.9rem; font-weight: 700; line-height: 1.1; margin: 2px 0 6px; color: #fff6ea; }
.d-text { font-size: 1.1rem; margin: 0; color: #ffeedd; }
.streak { display: flex; flex-direction: column; align-items: center; min-width: 74px; color: #ffd27a; margin-left: 12px;
  b { font: 700 1.8rem var(--serif-display); line-height: 1; color: #fff6ea; } span { font: 600 .7rem var(--sans); text-transform: uppercase; letter-spacing: .08em; } }
.done-msg { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; color: #b9f3cf; }
.cal { display: grid; grid-template-columns: repeat(28, 1fr); gap: 3px; margin-top: 16px; }
.day { aspect-ratio: 1; border-radius: 3px; background: rgba(0, 0, 0, .3); &.on { background: #ffd27a; } &.today { outline: 2px solid #fff6ea; outline-offset: 1px; } }
.badges { display: flex; align-items: center; gap: 6px; margin-top: 12px; flex-wrap: wrap; }
.badge { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: rgba(0, 0, 0, .3); color: rgba(255, 240, 220, .45);
  &.on { background: #ffd27a; color: #24160a; box-shadow: 0 0 12px rgba(255, 210, 122, .5); } }
.total { margin-left: 6px; font-size: .85rem; color: #f6dcc8; }
</style>
