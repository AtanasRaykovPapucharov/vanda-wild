import bg from './bg.js'
import en from './en.js'

export const LOCALES = [
  { code: 'bg', short: 'БГ', label: 'Български', dateLocale: 'bg-BG', quasar: 'bg' },
  { code: 'en', short: 'EN', label: 'English', dateLocale: 'en-GB', quasar: 'en-US' }
]

export const DEFAULT_LOCALE = 'bg'

export default { bg, en }
