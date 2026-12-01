// Общи настройки на приложението (от .env / Vercel env с префикс QCLI_)

export const APP_NAME = 'Game Book Hub'

export const SUPABASE_URL = import.meta.env.QCLI_SUPABASE_URL || ''
export const SUPABASE_ANON_KEY = import.meta.env.QCLI_SUPABASE_ANON_KEY || ''

// Показвай бутон "Вход с Google" – първо го включи в Supabase → Auth → Providers
export const ENABLE_GOOGLE = String(import.meta.env.QCLI_ENABLE_GOOGLE) === 'true'

export const isConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

/**
 * Официалният адрес на хъба. Линковете в имейлите (потвърждение, нова парола, вход)
 * и линковете за споделяне винаги водят тук – дори човек да е отворил хъба през
 * служебен адрес на Vercel (…-projects.vercel.app). Локално (localhost) – текущият адрес.
 */
const CANONICAL_URL = String(import.meta.env.QCLI_SITE_URL || 'https://game-book-hub.vercel.app').replace(/\/$/, '')
export const SITE_URL =
  typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname)
    ? window.location.origin
    : CANONICAL_URL

// ВРЕМЕННО: картите на началната страница ("Започни сега") водят директно към книгите във Vercel.
// Изключи го (QCLI_DIRECT_BOOK_LINKS=false), когато пуснеш плащанията и book-guard в книгите –
// тогава директният линк ще пренасочва обратно към хъба.
export const DIRECT_BOOK_LINKS = String(import.meta.env.QCLI_DIRECT_BOOK_LINKS ?? 'true') !== 'false'

// Известието "приложението е в процес на разработка" (QCLI_DEV_NOTICE=false го спира)
export const DEV_NOTICE = String(import.meta.env.QCLI_DEV_NOTICE ?? 'true') !== 'false'

// Безплатен план завинаги: всички книги, прогресът се пази само в браузъра (localStorage).
// Книгите се отварят директно (без проверка на достъп) – не е съвместимо с book-guard.
export const FREE_TIER = String(import.meta.env.QCLI_FREE_TIER ?? 'true') !== 'false'

// ВРЕМЕННО: облачният прогрес и за профили без абонамент. Трябва да съвпада със secret-а
// CLOUD_SAVE_FOR_ALL в Supabase (той решава; този флаг сменя само текстовете в хъба).
export const CLOUD_SAVE_FOR_ALL = String(import.meta.env.QCLI_CLOUD_SAVE_FOR_ALL ?? 'true') !== 'false'

// ВРЕМЕННО: плащанията са изключени – всичко с цени е сиво, бутоните за плащане не работят.
export const PAYMENTS_ENABLED = String(import.meta.env.QCLI_PAYMENTS_ENABLED ?? 'false') === 'true'

/**
 * Абонаментните планове, цените и всичко за плащания – СКРИТИ, докато всичко е
 * безплатно с регистрация. Бонусите и привилегиите остават (като „Скоро“).
 * QCLI_SHOW_PLANS=true ги връща (по-късно, заедно с QCLI_PAYMENTS_ENABLED=true).
 */
export const SHOW_PLANS = PAYMENTS_ENABLED || String(import.meta.env.QCLI_SHOW_PLANS ?? 'false') === 'true'
/** Къде водят „Виж плановете / бонусите“ */
export const PLANS_PATH = SHOW_PLANS ? '/pricing' : '/perks'

// ВРЕМЕННО скрити книги (slug-ове, разделени със запетая). Празно = всички се показват.
/** Книги, които се виждат само в Библиотеката като „Скоро“ (неактивни) – дори да са в HIDDEN_BOOKS */
export const SOON_BOOKS = String(import.meta.env.QCLI_SOON_BOOKS ?? '04am')
  .split(',')
  .map((x) => x.trim())
  .filter(Boolean)

export const HIDDEN_BOOKS = String(import.meta.env.QCLI_HIDDEN_BOOKS ?? '04am,ribarya')
  .split(',')
  .map((x) => x.trim())
  .filter(Boolean)

// Имейл за бъгове, ако Supabase още не е настроен (показва се вместо формата)
export const BUGS_EMAIL = String(import.meta.env.QCLI_BUGS_EMAIL || '')

/**
 * AI помощник в Game Book Studio. Засега заключен: промптовете се пишат и пазят,
 * но бутонът „Изпълни“ е неактивен. QCLI_AI_ENABLED=true го отключва (трябва и
 * Edge Function builder-ai с тайните AI_ENABLED=true и ANTHROPIC_API_KEY).
 */
export const AI_ENABLED = String(import.meta.env.QCLI_AI_ENABLED ?? 'false') === 'true'
