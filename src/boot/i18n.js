import { defineBoot } from '#q-app/wrappers'
import { createI18n } from 'vue-i18n'
import { Quasar } from 'quasar'
import messages from 'src/i18n'
import { useMetaStore } from 'src/stores/meta'
import { loadContent } from 'src/content'
import { loadCourse } from 'src/content/course'

export let i18n

export default defineBoot(async ({ app, store }) => {
  const meta = useMetaStore(store)
  // the story of this language, before the first page is drawn
  const loadLang = (code) => Promise.all([loadContent(code), loadCourse(code)])
  await loadLang(meta.locale)
  i18n = createI18n({
    legacy: false,
    globalInjection: true,
    locale: meta.locale,
    fallbackLocale: 'en',
    messages
  })
  app.use(i18n)
  document.documentElement.lang = meta.locale
  // keep Quasar's own component strings in sync (QDialog buttons etc.)
  const qLangs = {
    bg: () => import('quasar/lang/bg'),
    en: () => import('quasar/lang/en-US'),
    es: () => import('quasar/lang/es'),
    ja: () => import('quasar/lang/ja')
  }
  const syncQuasar = (code) => qLangs[code]?.().then(l => Quasar.lang.set(l.default)).catch(() => {})
  syncQuasar(meta.locale)
  // another language: its story is downloaded first, then the whole page switches at once
  let wanted = meta.locale
  meta.$subscribe(() => {
    if (meta.locale === wanted) return
    const code = wanted = meta.locale
    loadLang(code).catch(() => {}).then(() => {
      if (code !== wanted || i18n.global.locale.value === code) return
      i18n.global.locale.value = code
      document.documentElement.lang = code
      syncQuasar(code)
    })
  })
})
