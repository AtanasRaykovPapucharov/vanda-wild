import { defineStore, acceptHMRUpdate } from 'pinia'
import { computed, ref, watch } from 'vue'
import { Dark, Lang, LocalStorage, setCssVar } from 'quasar'
import { i18n } from '@/i18n/instance.js'
import { LOCALES, DEFAULT_LOCALE } from '@/i18n/index.js'

const quasarLangs = {
  bg: () => import('quasar/lang/bg.js'),
  'en-US': () => import('quasar/lang/en-US.js')
}

// Основен цвят на Quasar компонентите според темата
const PRIMARY = { dark: '#8c9cff', light: '#4a58d9' }
const THEME_COLOR = { dark: '#0a0c1d', light: '#f7f3eb' }

export const usePrefsStore = defineStore('prefs', () => {
  const locale = ref(DEFAULT_LOCALE)
  const theme = ref('dark') // 'dark' (по подразбиране) | 'light'

  const localeInfo = computed(() => LOCALES.find((l) => l.code === locale.value) ?? LOCALES[0])
  const isDark = computed(() => Dark.isActive)

  function detectLocale() {
    const saved = LocalStorage.getItem('gbh.locale')
    if (LOCALES.some((l) => l.code === saved)) return saved
    const nav = (navigator.languages?.[0] || navigator.language || '').toLowerCase()
    return nav.startsWith('bg') ? 'bg' : nav ? 'en' : DEFAULT_LOCALE
  }

  async function setLocale(code) {
    const info = LOCALES.find((l) => l.code === code) ?? LOCALES[0]
    locale.value = info.code
    i18n.global.locale.value = info.code
    document.documentElement.lang = info.code
    document.title = i18n.global.t('meta.title')
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', i18n.global.t('meta.description'))
    LocalStorage.set('gbh.locale', info.code)
    const pack = await quasarLangs[info.quasar]()
    Lang.set(pack.default)
  }

  function applyThemeColors() {
    const mode = Dark.isActive ? 'dark' : 'light'
    setCssVar('primary', PRIMARY[mode])
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[mode])
  }

  function setTheme(mode) {
    theme.value = mode === 'light' ? 'light' : 'dark'
    Dark.set(theme.value === 'dark')
    LocalStorage.set('gbh.theme', theme.value)
    applyThemeColors()
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  async function init() {
    // тъмна по подразбиране; светла само ако потребителят я е избрал
    setTheme(LocalStorage.getItem('gbh.theme') === 'light' ? 'light' : 'dark')
    watch(() => Dark.isActive, applyThemeColors)
    await setLocale(detectLocale())
  }

  /** Форматира дата според избрания език */
  function formatDate(value, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
    if (!value) return '—'
    return new Date(value)
      .toLocaleDateString(localeInfo.value.dateLocale, opts)
      .replace(/\s*г\.$/, '')
  }

  return { locale, theme, localeInfo, isDark, init, setLocale, setTheme, toggleTheme, formatDate }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePrefsStore, import.meta.hot))
}
