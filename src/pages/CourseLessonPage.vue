<template>
  <q-page class="page-wrap page-narrow">
    <div class="row items-center justify-between q-mb-sm">
      <q-btn flat no-caps icon="arrow_back" color="primary" :label="text.title" :to="{ name: 'course' }" />
      <span class="text-caption text-ink-soft">{{ $t('course.lessonOf', { n: index + 1, total: COURSE_LESSONS.length }) }}</span>
    </div>

    <article v-if="lesson && lt" :key="id" class="paper-card lesson">
      <header class="q-mb-md">
        <div class="mod-kicker">{{ $t('course.module', { n: moduleIndex + 1 }) }} · {{ text.modules[lesson.module].title }}</div>
        <h1 class="l-h1">{{ lt.title }}</h1>
        <div class="row items-center q-gutter-sm">
          <q-chip dense color="primary" text-color="white" :icon="SKILL_ICONS[lesson.skill]">{{ $t('skills.' + lesson.skill) }}</q-chip>
          <q-chip dense outline color="deep-purple-4">{{ $t('lessons.steps', { n: course.stepsDone(id) }) }}</q-chip>
        </div>
      </header>

      <section class="block">
        <div class="block-head"><span class="step">1</span>{{ $t('course.learn') }}<q-icon v-if="st.read" name="check_circle" color="positive" class="q-ml-sm" /></div>
        <p class="lead">{{ lt.intro }}</p>
        <ul class="points">
          <li v-for="(p, i) in lt.points" :key="i">{{ p }}</li>
        </ul>
        <div v-if="lesson.tool" class="tool-box q-my-md">
          <div class="tool-title"><q-icon name="touch_app" class="q-mr-xs" />{{ $t('course.tryIt') }}</div>
          <component :is="tools[lesson.tool]" v-bind="toolProps" />
        </div>
        <q-btn v-if="!st.read" class="btn-paint" color="primary" unelevated icon="done" :label="$t('lessons.markRead')" @click="course.step(id, 'read')" />
      </section>

      <section class="block">
        <div class="block-head"><span class="step">2</span>{{ $t('course.exercise') }}<q-icon v-if="st.task" name="check_circle" color="positive" class="q-ml-sm" /></div>
        <ol class="task-list">
          <li v-for="(s, i) in lt.steps" :key="i">{{ s }}</li>
        </ol>
        <div class="tip hand"><q-icon name="format_quote" class="q-mr-xs" />{{ lt.tip }} <span class="sig">- {{ $t('pov.v') }}</span></div>
        <div class="row q-gutter-sm q-mt-md">
          <q-btn class="btn-paint" color="secondary" outline icon="brush" :label="$t('lessons.drawHere')" :to="{ name: 'sketchbook', query: { course: id } }" />
          <q-btn v-if="!st.task" class="btn-paint" color="primary" unelevated icon="task_alt" :label="$t('lessons.doneTask')" @click="course.step(id, 'task')" />
          <q-chip v-else color="positive" text-color="white" icon="task_alt">{{ $t('lessons.taskDone') }}</q-chip>
        </div>
      </section>

      <section class="block">
        <div class="block-head"><span class="step">3</span>{{ $t('lessons.quiz') }}<q-icon v-if="st.quiz" name="check_circle" color="positive" class="q-ml-sm" /></div>
        <div v-for="(q, qi) in lt.quiz" :key="qi" class="quiz-q">
          <div class="q-text">{{ q.q }}</div>
          <q-option-group v-model="answers[qi]" :options="q.options.map((o, oi) => ({ label: o, value: oi }))" color="primary" :disable="st.quiz" />
        </div>
        <div class="row items-center q-gutter-md q-mt-sm">
          <q-btn v-if="!st.quiz" class="btn-paint" color="primary" unelevated icon="fact_check" :label="$t('lessons.check')" @click="check" />
          <q-chip v-else color="positive" text-color="white" icon="emoji_events">{{ $t('lessons.quizPassed') }}</q-chip>
          <span v-if="feedback" :class="feedback === 'ok' ? 'text-positive' : 'text-negative'" class="display feedback">
            {{ feedback === 'ok' ? $t('lessons.correct') : $t('lessons.wrong') }}
          </span>
        </div>
      </section>

      <nav class="row justify-between q-mt-lg">
        <q-btn v-if="prev" flat no-caps color="primary" icon="chevron_left" :label="text.lessons[prev.id].title" :to="{ name: 'course-lesson', params: { id: prev.id } }" />
        <span v-else />
        <q-btn v-if="next" unelevated no-caps color="primary" icon-right="chevron_right" :label="text.lessons[next.id].title" :to="{ name: 'course-lesson', params: { id: next.id } }" />
      </nav>
    </article>
  </q-page>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useCourseStore } from 'stores/course'
import { useCourseContent } from 'src/content/course'
import { COURSE_MODULES, COURSE_LESSONS, courseLessonById } from 'src/content/courseStructure'
import { SKILL_ICONS } from 'src/content/structure'
import ToolGrades from 'components/course/ToolGrades.vue'
import ToolSquint from 'components/course/ToolSquint.vue'
import ToolRelative from 'components/course/ToolRelative.vue'
import ToolHatching from 'components/course/ToolHatching.vue'
import ToolSphere from 'components/course/ToolSphere.vue'
import ToolPerspective from 'components/course/ToolPerspective.vue'
import ToolEllipse from 'components/course/ToolEllipse.vue'
import ToolFigure from 'components/course/ToolFigure.vue'
import ToolFace from 'components/course/ToolFace.vue'
import ToolThirds from 'components/course/ToolThirds.vue'

const props = defineProps({ id: String })
const tools = { grades: ToolGrades, squint: ToolSquint, relative: ToolRelative, hatching: ToolHatching, sphere: ToolSphere, persp1: ToolPerspective, persp2: ToolPerspective, ellipse: ToolEllipse, figure: ToolFigure, face: ToolFace, thirds: ToolThirds }
const course = useCourseStore()
const c = useCourseContent()
const text = computed(() => c.value)
const lesson = computed(() => courseLessonById[props.id])
const lt = computed(() => text.value.lessons[props.id])
const st = computed(() => course.lessonState(props.id))
const index = computed(() => COURSE_LESSONS.findIndex(l => l.id === props.id))
const moduleIndex = computed(() => COURSE_MODULES.findIndex(m => m.id === lesson.value?.module))
const prev = computed(() => COURSE_LESSONS[index.value - 1])
const next = computed(() => COURSE_LESSONS[index.value + 1])
const toolProps = computed(() => lesson.value.tool === 'persp2' ? { mode: 2 } : lesson.value.tool === 'persp1' ? { mode: 1 } : {})

const answers = ref([])
const feedback = ref(null)
watch(() => props.id, () => {
  answers.value = st.value.quiz ? [...lesson.value.answers] : []
  feedback.value = null
  window.scrollTo({ top: 0 })
}, { immediate: true })

function check () {
  const ok = lesson.value.answers.every((a, i) => answers.value[i] === a)
  feedback.value = ok ? 'ok' : 'ko'
  if (ok) course.step(props.id, 'quiz')
}
</script>

<style scoped lang="scss">
.lesson { padding: 32px 40px; border-top: 6px solid var(--blue); line-height: 1.7; }
.mod-kicker { text-transform: uppercase; letter-spacing: .12em; font-size: .75rem; font-weight: 700; color: var(--accent-text); }
.l-h1 { font-size: 2.5rem; color: var(--heading); margin: 4px 0 8px; }
.block { padding: 18px 0 22px; border-top: 1px dashed var(--line); }
.block-head { display: flex; align-items: center; font-family: var(--serif-display); font-weight: 700; font-size: 1.5rem; margin-bottom: 10px; color: var(--blue-text); }
.step { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--blue); color: #fff; font-size: 1.1rem; margin-right: 10px; }
.lead { font-size: 1.12rem; }
.points { padding-left: 1.1em; li { margin-bottom: 8px; } li::marker { color: var(--accent-text); content: '✦  '; } }
.tool-box { padding: 14px; border-radius: 10px; background: var(--tint); border: 1px solid var(--line); }
.tool-title { font-family: var(--serif-display); font-weight: 700; font-size: 1.15rem; color: var(--accent-text); margin-bottom: 8px; }
.task-list { padding-left: 1.2em; li { margin-bottom: 8px; } li::marker { color: var(--accent-text); font-weight: 700; } }
.tip { font-size: 1.5rem; line-height: 1.3; color: var(--note-text); background: var(--note-bg); padding: 12px 18px; border-left: 3px solid var(--red); transform: rotate(-.4deg); margin-top: 12px; }
.sig { font-size: 1.1rem; opacity: .7; }
.quiz-q { margin-bottom: 14px; .q-text { font-weight: 600; } }
.feedback { font-size: 1.3rem; }
@media (max-width: 599px) {
  .lesson { padding: 22px 16px; }
  .l-h1 { font-size: 1.9rem; }
}
</style>
