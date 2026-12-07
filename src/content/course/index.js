import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import bg from './bg'
import en from './en'
import es from './es'
import ja from './ja'

export const COURSE_TEXT = { bg, en, es, ja }

export function useCourseContent () {
  const { locale } = useI18n()
  return computed(() => COURSE_TEXT[locale.value] || bg)
}
