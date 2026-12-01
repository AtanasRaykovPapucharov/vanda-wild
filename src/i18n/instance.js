import { createI18n } from 'vue-i18n'
import messages, { DEFAULT_LOCALE } from './index.js'
import noPlans from './no-plans.js'
import { SHOW_PLANS } from '@/config/app.js'

// Докато плановете са скрити – текстове без „абонамент“ и цени (бонусите остават като „скоро“)
function merge(target, src) {
  for (const [k, v] of Object.entries(src)) {
    if (v && typeof v === 'object' && target[k] && typeof target[k] === 'object') merge(target[k], v)
    else target[k] = v
  }
  return target
}
if (!SHOW_PLANS) for (const loc of Object.keys(noPlans)) if (messages[loc]) merge(messages[loc], noPlans[loc])

export const i18n = createI18n({
  legacy: false,
  globalInjection: true, // $t в шаблоните
  locale: DEFAULT_LOCALE,
  fallbackLocale: 'bg',
  messages
})
