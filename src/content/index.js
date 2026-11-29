import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import bg from './bg'
import en from './en'
import es from './es'

export const ALL_CONTENT = { bg, en, es }

/** Reactive story content for the current UI language */
export function useContent () {
  const { locale } = useI18n()
  return computed(() => ALL_CONTENT[locale.value] || bg)
}

const QUOTES = { bg: ['„', '“'], en: ['“', '”'], es: ['«', '»'] }
/** Wrap a title in the typographic quotes of the current language */
export function useQuote () {
  const { locale } = useI18n()
  return (s) => {
    const [a, b] = QUOTES[locale.value] || QUOTES.en
    return a + s + b
  }
}
