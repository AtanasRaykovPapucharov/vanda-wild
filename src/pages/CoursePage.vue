<template>
  <q-page class="page-wrap">
    <div class="hero paper-card q-pa-lg q-mb-lg">
      <div class="row items-center q-col-gutter-lg">
        <div class="col-12 col-md-8">
          <div class="script kicker">{{ $t('course.kicker') }}</div>
          <h2 class="page-title q-mb-sm"><span class="brush-underline">{{ text.title }}</span></h2>
          <p class="intro">{{ text.intro }}</p>
          <q-btn v-if="course.nextLesson" class="btn-paint" color="primary" unelevated icon="play_arrow"
            :label="course.total.done ? $t('course.continue') : $t('course.start')" :to="{ name: 'course-lesson', params: { id: course.nextLesson.id } }" />
        </div>
        <div class="col-12 col-md-4 text-center">
          <q-circular-progress show-value :value="course.total.pct" size="140px" :thickness="0.13" color="primary" track-color="deep-purple-2">
            <div class="display pct">{{ course.total.pct }}%</div>
          </q-circular-progress>
          <div class="text-caption text-ink-soft q-mt-sm">{{ $t('course.lessonsDone', { n: course.total.lessons, total: COURSE_LESSONS.length }) }}</div>
        </div>
      </div>
    </div>

    <div v-for="(m, mi) in COURSE_MODULES" :key="m.id" class="module q-mb-xl">
      <div class="row items-center no-wrap q-mb-md">
        <q-avatar :color="course.moduleProgress(m.id) === 1 ? 'positive' : 'secondary'" text-color="white" :icon="course.moduleProgress(m.id) === 1 ? 'verified' : m.icon" size="46px" />
        <div class="q-ml-md col">
          <div class="mod-kicker">{{ $t('course.module', { n: mi + 1 }) }}</div>
          <div class="display mod-title">{{ text.modules[m.id].title }}</div>
          <div class="text-ink-soft mod-desc">{{ text.modules[m.id].desc }}</div>
        </div>
        <div class="mod-pct gt-xs">{{ Math.round(course.moduleProgress(m.id) * 100) }}%</div>
      </div>
      <div class="row q-col-gutter-md">
        <div v-for="lid in m.lessons" :key="lid" class="col-12 col-sm-6 col-lg-4">
          <router-link :to="{ name: 'course-lesson', params: { id: lid } }" class="lesson paper-card">
            <div class="num display">{{ lessonNumber(lid) }}</div>
            <div class="col">
              <div class="display l-title">{{ text.lessons[lid].title }}</div>
              <div class="row items-center q-gutter-xs q-mt-xs">
                <q-icon :name="SKILL_ICONS[courseLessonById[lid].skill]" size="15px" class="text-red" />
                <span class="text-caption text-ink-soft">{{ $t('skills.' + courseLessonById[lid].skill) }}</span>
                <q-icon v-if="courseLessonById[lid].tool" name="touch_app" size="15px" color="accent" class="q-ml-sm"><q-tooltip>{{ $t('course.interactive') }}</q-tooltip></q-icon>
              </div>
            </div>
            <div class="steps">
              <span v-for="s in ['read', 'task', 'quiz']" :key="s" class="dot" :class="{ on: course.lessonState(lid)[s] }" />
            </div>
          </router-link>
        </div>
      </div>
    </div>

    <div class="credit text-caption text-ink-soft q-mt-lg">
      <q-icon name="menu_book" class="q-mr-xs" />{{ text.credit }}
    </div>
  </q-page>
</template>

<script setup>
import { useCourseStore } from 'stores/course'
import { useCourseContent } from 'src/content/course'
import { COURSE_MODULES, COURSE_LESSONS, courseLessonById } from 'src/content/courseStructure'
import { SKILL_ICONS } from 'src/content/structure'
import { computed } from 'vue'

const course = useCourseStore()
const c = useCourseContent()
const text = computed(() => c.value)
const lessonNumber = (id) => COURSE_LESSONS.findIndex(l => l.id === id) + 1
</script>

<style scoped lang="scss">
.hero { border-top: 6px solid var(--red); }
.kicker { font-size: 1.6rem; color: var(--accent-text); }
.intro { font-size: 1.08rem; line-height: 1.7; max-width: 640px; }
.pct { font-size: 2rem; font-weight: 700; color: var(--accent-text); }
.mod-kicker { text-transform: uppercase; letter-spacing: .14em; font-size: .75rem; font-weight: 700; color: var(--accent-text); }
.mod-title { font-size: 1.7rem; font-weight: 700; color: var(--heading); }
.mod-desc { font-style: italic; }
.mod-pct { font-family: var(--serif-display); font-size: 1.6rem; font-weight: 700; color: var(--text-soft); }
.lesson {
  display: flex; align-items: center; gap: 14px; padding: 14px 16px; height: 100%;
  text-decoration: none; color: var(--text);
  transition: transform .2s, box-shadow .2s;
  &:hover { transform: translateY(-3px); box-shadow: var(--shadow-lift); }
}
.num { font-size: 2rem; font-weight: 700; color: var(--accent-text); min-width: 34px; text-align: center; opacity: .8; }
.l-title { font-size: 1.2rem; font-weight: 700; line-height: 1.15; }
.steps { display: flex; flex-direction: column; gap: 4px; }
.dot { width: 9px; height: 9px; border-radius: 50%; border: 1.5px solid var(--text-soft); opacity: .6; }
.dot.on { background: #2e9e6a; border-color: #2e9e6a; opacity: 1; }
.credit { border-top: 1px dashed var(--line); padding-top: 12px; line-height: 1.6; }
</style>
