// Шрифтовете се сервират от нашия домейн (без Google Fonts – по-бързо и по-добре за GDPR)
import '@fontsource-variable/onest'
import '@fontsource-variable/unbounded'
import '@fontsource/lora/600-italic.css'
import { defineBoot } from '#q-app'
import { i18n } from '@/i18n/instance.js'
import { usePrefsStore } from '@/stores/prefs.js'

export default defineBoot(async ({ app, store }) => {
  app.use(i18n)
  // Езикът и темата се възстановяват от LocalStorage (или от браузъра/системата)
  await usePrefsStore(store).init()
})
