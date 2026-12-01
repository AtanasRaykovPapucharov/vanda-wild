// Бонусите на платените планове – един списък за ценовата страница, плановете и профила.
//   plans: за кои планове важи бонусът (monthly / yearly / lifetime)
//   where: 'hub' – работи в хъба; 'book' – изисква книгата да ползва book-sdk (виж book-sdk/README.md)
import { CLOUD_SAVE_FOR_ALL } from './app.js'

const ALL = ['monthly', 'yearly', 'lifetime']

export const PERK_GROUPS = [
  {
    key: 'start',
    icon: 'sym_r_rocket_launch',
    color: '#8c9cff',
    perks: [
      // прогресът в базата вече е за всички с профил → не е бонус (освен ако CLOUD_SAVE_FOR_ALL=false)
      ...(CLOUD_SAVE_FOR_ALL ? [] : [{ key: 'cloud', icon: 'sym_r_cloud_sync', plans: ALL, where: 'book' }]),
      { key: 'secret', icon: 'sym_r_key', plans: ALL, where: 'hub' },
      { key: 'early', icon: 'sym_r_bolt', plans: ALL, where: 'hub' },
      { key: 'family', icon: 'sym_r_family_restroom', plans: ALL, where: 'hub' }
    ]
  },
  {
    key: 'community',
    icon: 'sym_r_forum',
    color: '#5fe0b5',
    perks: [
      { key: 'vote', icon: 'sym_r_how_to_vote', plans: ALL, where: 'hub' },
      { key: 'hero', icon: 'sym_r_theater_comedy', plans: ALL, where: 'hub' },
      { key: 'beta', icon: 'sym_r_rate_review', plans: ALL, where: 'hub' },
      { key: 'credits', icon: 'sym_r_stars', plans: ALL, where: 'hub' }
    ]
  },
  {
    key: 'collection',
    icon: 'sym_r_trophy',
    color: '#f5c06b',
    perks: [
      { key: 'endings', icon: 'sym_r_collections_bookmark', plans: ALL, where: 'book' },
      { key: 'certificate', icon: 'sym_r_school', plans: ALL, where: 'book' },
      { key: 'report', icon: 'sym_r_monitoring', plans: ALL, where: 'book' }
    ]
  },
  {
    key: 'lifetime',
    icon: 'sym_r_all_inclusive',
    color: '#ff8fa8',
    perks: [
      { key: 'founder', icon: 'sym_r_military_tech', plans: ['lifetime'], where: 'hub' },
      { key: 'future', icon: 'sym_r_auto_stories', plans: ['lifetime'], where: 'hub' },
      { key: 'sticker', icon: 'sym_r_local_post_office', plans: ['lifetime'], where: 'hub' }
    ]
  }
]

/** Кратките редове в картите на плановете */
const noCloud = (list) => (CLOUD_SAVE_FOR_ALL ? list.filter((k) => k !== 'perks.f.cloud') : list)

export const PLAN_FEATURES_RAW = {
  monthly: ['pricing.fAll', 'perks.f.cloud', 'perks.f.exclusive', 'perks.f.family', 'perks.f.community', 'pricing.fCancel'],
  yearly: [
    'pricing.fAll',
    'perks.f.cloud',
    'perks.f.exclusive',
    'perks.f.family',
    'perks.f.community',
    'perks.f.heroGuaranteed',
    'pricing.fCancel'
  ],
  lifetime: ['perks.f.allYearly', 'perks.f.founder', 'perks.f.future', 'perks.f.sticker', 'pricing.fOnce']
}

export const PLAN_FEATURES = Object.fromEntries(Object.entries(PLAN_FEATURES_RAW).map(([k, v]) => [k, noCloud(v)]))

/** Колко пъти може да се предложи име за 30 дни (виж suggest_name в базата) */
export const NAME_SUGGESTIONS_PER_MONTH = 3
