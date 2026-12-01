// Резервен каталог – показва се на началната страница, ако базата още не е настроена.
// Истинският каталог е в Supabase таблицата `books` (миграция 20261122010000_books_i18n.sql).
// `art` избира илюстрацията в components/BookArt.vue.

export const FALLBACK_BOOKS = [
  {
    slug: 'scischool',
    has_certificate: true,
    url: 'https://scischool.vercel.app',
    art: 'atlas',
    title: 'Атласът на знанието',
    title_en: 'The Atlas of Knowledge',
    subtitle: 'Научна книга-игра',
    subtitle_en: 'A science gamebook',
    description:
      'Интерактивно приключение през математика, физика, химия, астрономия и информатика.',
    description_en:
      'An interactive adventure through mathematics, physics, chemistry, astronomy and computer science.',
    accent_color: '#6b7bff',
    tags: ['наука'],
    tags_en: ['science'],
    sort_order: 1
  },
  {
    slug: 'tefter',
    url: 'https://tefter-seven.vercel.app',
    art: 'ledger',
    title: 'Тефтерът',
    title_en: 'The Ledger',
    subtitle: 'Книга-игра за пари',
    subtitle_en: 'A gamebook about money',
    description:
      'Помогни на Мира да спаси книжарницата на дядо си – и научи как работят парите, инвестициите и търговията.',
    description_en:
      "Help Mira save her grandfather's bookshop – and learn how money, investing and trading work.",
    accent_color: '#2fb38a',
    tags: ['пари'],
    tags_en: ['money'],
    sort_order: 2
  },
  {
    slug: 'kitarista',
    url: 'https://kitarista-book.vercel.app',
    art: 'guitar',
    title: 'Китариста',
    title_en: 'Kitarista',
    subtitle: 'Докато слушаш звездите',
    subtitle_en: 'While You Listen to the Stars',
    description:
      'Томи получава китара и глас от дълбините на космоса. Зарове, избори, уроци и твоя собствена песен.',
    description_en:
      'Tommy receives a guitar – and a voice from the depths of space. Dice, choices, lessons and a song of your own.',
    accent_color: '#c86bff',
    tags: ['музика'],
    tags_en: ['music'],
    sort_order: 3
  },
  {
    slug: '04am',
    url: 'https://04am.vercel.app',
    art: 'dawn',
    title: 'Четири сутринта',
    title_en: 'Four in the Morning',
    subtitle: 'Книга-игра за оцеляване',
    subtitle_en: 'A survival gamebook',
    description:
      'Оцеляване по време на война: зарове, избори, съвети от наръчника и твой собствен семеен план.',
    description_en:
      'Surviving in wartime: dice, choices, handbook tips and a family plan of your own.',
    accent_color: '#ff7a45',
    tags: ['оцеляване'],
    tags_en: ['survival'],
    sort_order: 4
  },
  {
    slug: 'ribarya',
    url: 'https://kingofquietwater.vercel.app',
    art: 'fisher',
    title: 'Рибаря',
    title_en: 'The Angler',
    subtitle: 'Царят на Тиха вода',
    subtitle_en: 'King of Quiet Water',
    description: 'Книга-игра за риболов: зарове, карти, избори, мистерия и 100-часов маратон.',
    description_en: 'A fishing gamebook: dice, cards, choices, a mystery and a 100-hour marathon.',
    accent_color: '#1f8fb0',
    tags: ['риболов'],
    tags_en: ['fishing'],
    sort_order: 5
  }
]
