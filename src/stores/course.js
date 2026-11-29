// Drawing-course progress. Kept apart from the story save, so it survives a "new story".
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { load, save } from './persist'
import { useGameStore } from './game'
import { COURSE_MODULES, COURSE_LESSONS, COURSE_XP, courseLessonById } from 'src/content/courseStructure'

const KEY = 'vanda-wild:course:v1'

export const useCourseStore = defineStore('course', () => {
  const st = ref(load(KEY, { lessons: {}, modules: [] }))

  const lessonState = (id) => st.value.lessons[id] || { read: false, task: false, quiz: false }
  const isDone = (id) => { const s = lessonState(id); return s.read && s.task && s.quiz }
  const stepsDone = (id) => ['read', 'task', 'quiz'].filter(k => lessonState(id)[k]).length

  const moduleProgress = (mid) => {
    const m = COURSE_MODULES.find(x => x.id === mid)
    const done = m.lessons.reduce((n, l) => n + stepsDone(l), 0)
    return done / (m.lessons.length * 3)
  }

  const total = computed(() => {
    const done = COURSE_LESSONS.reduce((n, l) => n + stepsDone(l.id), 0)
    return { done, all: COURSE_LESSONS.length * 3, lessons: COURSE_LESSONS.filter(l => isDone(l.id)).length, pct: Math.round(done / (COURSE_LESSONS.length * 3) * 100) }
  })

  /** next lesson to study (first not complete) */
  const nextLesson = computed(() => COURSE_LESSONS.find(l => !isDone(l.id)) || null)

  function step (id, which) {
    const cur = lessonState(id)
    if (cur[which]) return
    st.value.lessons[id] = { ...cur, [which]: true }
    const game = useGameStore()
    const xp = { [courseLessonById[id].skill]: COURSE_XP[which] }
    if (which === 'task') xp.courage = (xp.courage || 0) + 1
    game.applyFx({ xp })
    const mod = courseLessonById[id].module
    if (!st.value.modules.includes(mod) && moduleProgress(mod) === 1) {
      st.value.modules.push(mod)
      game.applyFx({ coins: 1 })
      game.events.push({ type: 'module', module: mod, key: Math.random() })
    }
  }

  function reset () { st.value = { lessons: {}, modules: [] } }

  watch(st, v => save(KEY, v), { deep: true })

  return { st, lessonState, isDone, stepsDone, moduleProgress, total, nextLesson, step, reset }
})
