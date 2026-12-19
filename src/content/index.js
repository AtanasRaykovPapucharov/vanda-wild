import { computed, shallowReactive } from 'vue'
import { useI18n } from 'vue-i18n'

// The story of each language is a separate file, loaded only when that language is needed:
// the reader downloads one language instead of four, so the book opens faster.
const LOADERS = {
  bg: () => import('./bg.js'),
  en: () => import('./en.js'),
  es: () => import('./es.js'),
  ja: () => import('./ja.js')
}
const loaded = shallowReactive({})
const pending = {}

/** Loads the story text of a language (once); resolves when it is ready */
export function loadContent (locale) {
  const l = LOADERS[locale] ? locale : 'bg'
  if (loaded[l]) return Promise.resolve(loaded[l])
  return (pending[l] ||= LOADERS[l]().then(m => (loaded[l] = m.default)).finally(() => { delete pending[l] }))
}
const any = (map) => map.bg || Object.values(map)[0]

/** Reactive story content for the current UI language */
export function useContent () {
  const { locale } = useI18n()
  return computed(() => loaded[locale.value] || any(loaded))
}

const QUOTES = { bg: ['„', '“'], en: ['“', '”'], es: ['«', '»'], ja: ['『', '』'] }
/** Wrap a title in the typographic quotes of the current language */
export function useQuote () {
  const { locale } = useI18n()
  return (s) => {
    const [a, b] = QUOTES[locale.value] || QUOTES.en
    return a + s + b
  }
}
