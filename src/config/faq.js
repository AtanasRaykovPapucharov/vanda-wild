// Често задавани въпроси – един списък за началната страница и /pricing.
// Текстовете са в i18n: faq.items.<key>.q и .a (или .a_<вариант>, когато отговорът зависи от настройките).
import { CLOUD_SAVE_FOR_ALL, PAYMENTS_ENABLED, SHOW_PLANS } from './app.js'

export const FAQ_GROUPS = [
  { key: 'start', icon: 'sym_r_rocket_launch' },
  { key: 'play', icon: 'sym_r_sports_esports' },
  { key: 'family', icon: 'sym_r_family_restroom' },
  { key: 'plans', icon: 'sym_r_workspace_premium' },
  { key: 'help', icon: 'sym_r_support' }
].filter((g) => SHOW_PLANS || g.key !== 'plans') // плановете са скрити → без тази тема

export const FAQ = [
  // Начало
  { key: 'what', group: 'start', icon: 'sym_r_auto_stories' },
  { key: 'free', group: 'start', icon: 'sym_r_redeem' },
  { key: 'whySignup', group: 'start', icon: 'sym_r_person_add' },
  { key: 'devices', group: 'start', icon: 'sym_r_devices' },

  // Игра и прогрес
  { key: 'progress', group: 'play', icon: 'sym_r_save', variant: () => (CLOUD_SAVE_FOR_ALL ? 'cloud' : 'local') },
  { key: 'otherDevice', group: 'play', icon: 'sym_r_sync', variant: () => (CLOUD_SAVE_FOR_ALL ? 'cloud' : 'local') },
  { key: 'backToHub', group: 'play', icon: 'sym_r_login' },
  { key: 'endings', group: 'play', icon: 'sym_r_collections_bookmark' },

  // Семейство и профил
  { key: 'family', group: 'family', icon: 'sym_r_diversity_3' },
  { key: 'avatar', group: 'family', icon: 'sym_r_face' },
  { key: 'report', group: 'family', icon: 'sym_r_monitoring' },

  // Планове и плащане (докато са скрити: само „Какви бонуси предстоят?“ – в „Начало“)
  { key: 'perks', group: SHOW_PLANS ? 'plans' : 'start', icon: 'sym_r_redeem' },
  { key: 'plans', group: 'plans', icon: 'sym_r_compare_arrows', show: () => SHOW_PLANS },
  { key: 'paymentsWhen', group: 'plans', icon: 'sym_r_schedule', show: () => SHOW_PLANS && !PAYMENTS_ENABLED },
  { key: 'cancel', group: 'plans', icon: 'sym_r_event_busy', show: () => PAYMENTS_ENABLED },
  { key: 'paymentSafe', group: 'plans', icon: 'sym_r_lock', show: () => SHOW_PLANS, variant: () => (PAYMENTS_ENABLED ? 'on' : 'off') },

  // Помощ и сигурност
  { key: 'data', group: 'help', icon: 'sym_r_shield_person' },
  { key: 'bug', group: 'help', icon: 'sym_r_bug_report' }
]
