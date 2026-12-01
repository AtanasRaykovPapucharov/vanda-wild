// Икони и цветове на видовете глави (картата, панелът и плейърът ги ползват еднакво)
export const TYPE_META = {
  story: { icon: 'sym_r_menu_book', color: '#8c9cff' },
  dice: { icon: 'sym_r_casino', color: '#f5c06b' },
  quiz: { icon: 'sym_r_quiz', color: '#5fe0b5' },
  ending: { icon: 'sym_r_flag', color: '#ff8fa8' }
}

export const ENDING_META = {
  good: { icon: 'sym_r_emoji_events', color: '#5fe0b5' },
  neutral: { icon: 'sym_r_flag', color: '#c9d1ff' },
  bad: { icon: 'sym_r_heart_broken', color: '#ff8fa8' }
}

// стрелки към зар/задача: зелено = успех/вярно, червено = неуспех/грешно
export const EXIT_COLOR = { choice: '#8c9cff', win: '#5fe0b5', right: '#5fe0b5', lose: '#ff8fa8', wrong: '#ff8fa8' }
