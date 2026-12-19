import { computed, shallowReactive } from 'vue'
import { useI18n } from 'vue-i18n'

// the course text of each language, loaded only when that language is needed
const LOADERS = {
  bg: () => import('./bg.js'),
  en: () => import('./en.js'),
  es: () => import('./es.js'),
  ja: () => import('./ja.js')
}
const loaded = shallowReactive({})
const pending = {}

export function loadCourse (locale) {
  const l = LOADERS[locale] ? locale : 'bg'
  if (loaded[l]) return Promise.resolve(loaded[l])
  return (pending[l] ||= LOADERS[l]().then(m => (loaded[l] = m.default)).finally(() => { delete pending[l] }))
}

export function useCourseContent () {
  const { locale } = useI18n()
  return computed(() => loaded[locale.value] || loaded.bg || Object.values(loaded)[0])
}
