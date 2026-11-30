<template>
  <q-page class="page-wrap page-narrow">
    <q-btn flat no-caps icon="arrow_back" color="primary" :label="$t('lessons.title')" :to="{ name: 'lessons' }" class="q-mb-sm" />

    <div v-if="!state" class="paper-card q-pa-xl text-center">
      <q-icon name="lock" size="48px" color="deep-purple-3" />
      <p class="q-mt-md">{{ $t('lessons.locked') }}</p>
    </div>

    <template v-else>
      <article class="paper-card lesson pov-v">
        <header class="q-mb-md">
          <div class="row items-center q-gutter-sm">
            <q-chip dense color="primary" text-color="white" :icon="SKILL_ICONS[lesson.skill]">{{ $t('skills.' + lesson.skill) }}</q-chip>
            <q-chip dense outline color="deep-purple-4">{{ $t('lessons.steps', { n: doneSteps }) }}</q-chip>
          </div>
          <h1 class="lesson-h1 q-mt-sm">{{ text.title }}</h1>
          <div class="hand vanda-quote">{{ quote(text.motto) }}</div>
        </header>

        <!-- 1 · theory -->
        <section class="block">
          <div class="block-head"><span class="step">1</span>{{ $t('lessons.theory') }}<q-icon v-if="state.read" name="check_circle" color="positive" class="q-ml-sm" /></div>
          <p v-for="(p, i) in text.theory" :key="i">{{ p }}</p>

          <div class="ref row q-col-gutter-lg items-center q-my-md">
            <div class="col-12 col-sm-5"><PaintingFrame :id="lesson.ref" tilt /></div>
            <div class="col-12 col-sm-7">
              <div class="display ref-title">{{ $t('lessons.reference') }}</div>
              <p class="q-mt-sm">{{ text.ref }}</p>
            </div>
          </div>

          <q-btn v-if="!state.read" class="btn-paint" color="primary" unelevated icon="done" :label="$t('lessons.markRead')" @click="game.lessonStep(id, 'read')" />
        </section>

        <!-- 2 · task -->
        <section class="block">
          <div class="block-head"><span class="step">2</span>{{ $t('lessons.yourTask') }}<q-icon v-if="state.task" name="check_circle" color="positive" class="q-ml-sm" /></div>
          <ol class="task-list">
            <li v-for="(s, i) in text.task" :key="i">{{ s }}</li>
          </ol>
          <div class="row q-gutter-sm">
            <q-btn class="btn-paint" color="secondary" outline icon="brush" :label="$t('lessons.drawHere')" :to="{ name: 'sketchbook', query: { lesson: id } }" />
            <q-btn v-if="!state.task" class="btn-paint" color="primary" unelevated icon="task_alt" :label="$t('lessons.doneTask')" @click="game.lessonStep(id, 'task')" />
            <q-chip v-else color="positive" text-color="white" icon="task_alt">{{ $t('lessons.taskDone') }}</q-chip>
          </div>
        </section>

        <!-- 3 · quiz -->
        <section class="block">
          <div class="block-head"><span class="step">3</span>{{ $t('lessons.quiz') }}<q-icon v-if="state.quiz" name="check_circle" color="positive" class="q-ml-sm" /></div>
          <div v-for="(q, qi) in text.quiz" :key="qi" class="quiz-q">
            <div class="q-text">{{ qi + 1 }}. {{ q.q }}</div>
            <q-option-group v-model="answers[qi]" :options="q.options.map((o, oi) => ({ label: o, value: oi }))" color="primary" :disable="state.quiz" />
          </div>
          <div class="row items-center q-gutter-md q-mt-sm">
            <q-btn v-if="!state.quiz" class="btn-paint" color="primary" unelevated icon="fact_check" :label="$t('lessons.check')" @click="check" />
            <q-chip v-else color="positive" text-color="white" icon="emoji_events">{{ $t('lessons.quizPassed') }}</q-chip>
            <transition name="fade-slide">
              <span v-if="feedback" :class="feedback === 'ok' ? 'text-positive' : 'text-negative'" class="display feedback">
                {{ feedback === 'ok' ? $t('lessons.correct') : $t('lessons.wrong') }}
              </span>
            </transition>
          </div>
        </section>
      </article>
    </template>
  </q-page>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useGameStore } from 'stores/game'
import { useContent, useQuote } from 'src/content'
import { lessonById, SKILL_ICONS } from 'src/content/structure'
import PaintingFrame from 'components/PaintingFrame.vue'

const props = defineProps({ id: String })
const game = useGameStore()
const c = useContent()
const quote = useQuote()
const lesson = computed(() => lessonById[props.id])
const text = computed(() => c.value.lessons[props.id])
const state = computed(() => game.s.lessons[props.id])
const doneSteps = computed(() => ['read', 'task', 'quiz'].filter(k => state.value?.[k]).length)

const answers = ref([])
const feedback = ref(null)
watch(() => props.id, () => {
  answers.value = state.value?.quiz ? [...lesson.value.answers] : []
  feedback.value = null
}, { immediate: true })

function check () {
  const ok = lesson.value.answers.every((a, i) => answers.value[i] === a)
  feedback.value = ok ? 'ok' : 'ko'
  if (ok) game.lessonStep(props.id, 'quiz')
}
</script>

<style scoped lang="scss">
.lesson { padding: 32px 40px; border-top: 6px solid var(--red); line-height: 1.7; }
.lesson-h1 { font-size: 2.5rem; color: var(--heading); }
.vanda-quote { font-size: 1.6rem; color: var(--accent-text); margin-top: 6px; line-height: 1.2; }
.block { padding: 18px 0 22px; border-top: 1px dashed rgba(184, 29, 22, .25); }
.block-head { display: flex; align-items: center; font-family: var(--serif-display); font-weight: 700; font-size: 1.5rem; margin-bottom: 10px; color: var(--blue-text); }
.step {
  display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 50%;
  background: var(--blue); color: #fff; font-size: 1.1rem; margin-right: 10px;
}
.ref-title { font-size: 1.3rem; font-weight: 700; color: var(--accent-text); }
.task-list { padding-left: 1.2em; li { margin-bottom: 8px; } li::marker { color: var(--accent-text); font-weight: 700; } }
.quiz-q { margin-bottom: 14px; .q-text { font-weight: 600; } }
.feedback { font-size: 1.3rem; }
@media (max-width: 599px) {
  .lesson { padding: 22px 18px; }
  .lesson-h1 { font-size: 1.9rem; }
}
</style>
