// Реклама на Game Book Studio и плановете за автори.
// ЗАСЕГА СЕ ВИЖДА САМО ОТ ADMIN (преглед) – плановете са скрити за всички останали.
// Лимитите са предложение (виж плана за Builder/Studio → „AI – колко струва“); цените идват от config/pricing.js.

export const STUDIO_LIMITS = {
  free: { books: 1, parts: 40, langs: 1, ai: 20 },
  monthly: { books: 10, parts: 400, langs: 2, ai: 150 },
  yearly: { books: 50, parts: 400, langs: 2, ai: 300 },
  lifetime: { books: 50, parts: 400, langs: 2, ai: 500 }
}

export const STUDIO_PROMO = {
  bg: {
    adminOnly: 'Преглед само за admin',
    adminNote: 'Тази реклама и плановете не се виждат от читателите. Цените и лимитите са примерни.',
    kicker: 'Ново · Game Book Studio',
    title: 'Напиши своя книга-игра.',
    titleAccent: 'Без нито ред код.',
    lead: 'Глави, номерирани части, избори, зар и загадки – на карта, която расте, докато пишеш. На български и английски. И я изиграй веднага.',
    open: 'Отвори Studio',
    plans: 'Планове за автори',
    guide: 'Как работи',
    chips: ['Карта на историята', 'Глави и №', 'БГ + EN', 'Зар и задачи', 'AI помощник'],
    stats: [
      { n: '400', t: 'части в книга' },
      { n: '2', t: 'езика' },
      { n: '4', t: 'вида части' }
    ],
    featuresTitle: 'Всичко за една книга-игра – на едно място',
    features: [
      { icon: 'sym_r_account_tree', t: 'Карта на историята', d: 'Виждаш цялата книга: глави като цветни блокове, части като карти, изборите като стрелки.' },
      { icon: 'sym_r_tag', t: 'Глави и номера', d: 'Колко глави, колко части и кои номера са във всяка – с едно преномериране.' },
      { icon: 'sym_r_translate', t: 'Два езика', d: 'Пиши на български и английски. Studio-то показва какво още не е преведено.' },
      { icon: 'sym_r_casino', t: 'Зар, загадки, условия', d: 'Хвърляне на зар, въпроси с отговор, точки и тайни пътища само за находчивите.' },
      { icon: 'sym_r_fact_check', t: 'Проверка докрай', d: 'Studio-то намира задънени улици, избори без посока и части, до които не се стига.' },
      { icon: 'sym_r_auto_awesome', t: 'AI помощник', d: 'Нови избори, текст, корекция и превод с един клик – с твоя стил и твоите герои.' }
    ],
    howTitle: 'От идея до игра за една вечер',
    how: [
      { t: 'Започни от пример', d: 'Нова книга-игра идва с малка готова история, която сменяш.' },
      { t: 'Издърпай и пиши', d: 'Издърпай стрелка в празно място – и новата част вече е свързана.' },
      { t: 'Играй и сподели', d: 'Изиграй я като читател, оправи каквото трябва и я покажи на приятели.' }
    ],
    plansKicker: 'Абонаменти',
    plansTitle: 'Абонаментът е за Game Book Studio',
    plansLead: 'Книгите-игри се четат безплатно с регистрация. Абонаментът отключва Game Book Studio – за да създаваш свои книги-игри – и всички бонуси на абонатите.',
    studioIn: 'Game Book Studio',
    alsoIn: 'Също включено',
    perksIn: 'Всички бонуси на абонатите',
    allPerks: 'Виж всички бонуси',
    best: 'Най-добър за автори',
    soon: 'Скоро',
    perMonth: '= {price} на месец',
    unit: { free: 'завинаги', monthly: '/ месец', yearly: '/ година', lifetime: 'еднократно' },
    planNames: { free: 'Читател', monthly: 'Автор', yearly: 'Автор · Годишен', lifetime: 'Автор · Доживотен' },
    planDesc: {
      free: 'Всички книги-игри и първа проба в Studio.',
      monthly: 'За първата ти истинска книга-игра.',
      yearly: 'За автори, които пишат поредица.',
      lifetime: 'Studio завинаги – сегашно и бъдещо.'
    },
    studioF: {
      books: '{n} книга-игра в Studio | {n} книга-игра в Studio | до {n} книги-игри в Studio',
      parts: 'до {n} части в книга',
      langs1: 'един език',
      langs2: 'български + английски',
      ai: '{n} AI операции на месец',
      publish: 'Публикуване в Библиотеката (скоро)',
      readersStats: 'Статистика: кой докъде е стигнал',
      share: 'Линк за игра за приятели',
      founder: 'Значка „Основател-автор“',
      early: 'Първи пробваш новите Studio функции'
    },
    readerF: {
      all: 'Всички книги-игри',
      cloud: 'Прогрес в облака',
      perks: 'Бонусите и привилегиите на абонатите',
      family: 'Профили за цялото семейство'
    },
    compareTitle: 'Сравнение',
    compare: {
      feature: 'Studio',
      books: 'Книги-игри',
      parts: 'Части в книга',
      langs: 'Езици',
      ai: 'AI операции / месец',
      publish: 'Публикуване',
      stats: 'Статистика за читателите'
    },
    yes: 'да',
    no: '—',
    faqTitle: 'Въпроси на автори',
    faq: [
      { q: 'Трябва ли да умея да програмирам?', a: 'Не. Всичко е с мишка и текст: пишеш, издърпваш стрелки и натискаш „Играй“.' },
      { q: 'Какво е „AI операция“?', a: 'Едно изпълнение на промпт – напр. „предложи нови избори“ или „преведи тази част“. Неизползваните не се прехвърлят.' },
      { q: 'Чии са книгите-игри, които създам?', a: 'Твои. Studio-то само ги пази и показва. Публикуването в Библиотеката става само ако ти решиш.' },
      { q: 'Какво става, ако откажа абонамента?', a: 'Книгите-игри остават твои и могат да се играят; редакцията над лимита на безплатния план се заключва, докато не се върнеш.' }
    ],
    ctaTitle: 'Първата книга-игра те чака.',
    ctaLead: 'Отвори Studio и започни от примера – след 10 минути вече имаш история с избори.'
  },
  en: {
    adminOnly: 'Admin-only preview',
    adminNote: 'Readers cannot see this ad or the plans. Prices and limits are examples.',
    kicker: 'New · Game Book Studio',
    title: 'Write your own gamebook.',
    titleAccent: 'Without a line of code.',
    lead: 'Chapters, numbered parts, choices, dice and riddles – on a map that grows as you write. In English and Bulgarian. And play it right away.',
    open: 'Open Studio',
    plans: 'Plans for authors',
    guide: 'How it works',
    chips: ['Story map', 'Chapters & №', 'EN + BG', 'Dice & puzzles', 'AI assistant'],
    stats: [
      { n: '400', t: 'parts per book' },
      { n: '2', t: 'languages' },
      { n: '4', t: 'kinds of parts' }
    ],
    featuresTitle: 'Everything for a gamebook – in one place',
    features: [
      { icon: 'sym_r_account_tree', t: 'Story map', d: 'See the whole book: chapters as coloured blocks, parts as cards, choices as arrows.' },
      { icon: 'sym_r_tag', t: 'Chapters and numbers', d: 'How many chapters, how many parts and which numbers are in each – renumbered in one click.' },
      { icon: 'sym_r_translate', t: 'Two languages', d: 'Write in English and Bulgarian. Studio shows what is still not translated.' },
      { icon: 'sym_r_casino', t: 'Dice, riddles, conditions', d: 'Dice rolls, questions with answers, points and secret paths for clever readers.' },
      { icon: 'sym_r_fact_check', t: 'Checked to the end', d: 'Studio finds dead ends, choices leading nowhere and parts nobody can reach.' },
      { icon: 'sym_r_auto_awesome', t: 'AI assistant', d: 'New choices, text, proofreading and translation in one click – in your style, with your heroes.' }
    ],
    howTitle: 'From idea to game in one evening',
    how: [
      { t: 'Start from an example', d: 'A new gamebook comes with a small ready-made story you change.' },
      { t: 'Drag and write', d: 'Drag an arrow to empty space – the new part is already connected.' },
      { t: 'Play and share', d: 'Play it as a reader, fix what you need and show it to friends.' }
    ],
    plansKicker: 'Subscriptions',
    plansTitle: 'A subscription is for Game Book Studio',
    plansLead: 'Gamebooks are free to read with sign-up. A subscription unlocks Game Book Studio – to create your own gamebooks – plus every subscriber perk.',
    studioIn: 'Game Book Studio',
    alsoIn: 'Also included',
    perksIn: 'Every subscriber perk',
    allPerks: 'See all perks',
    best: 'Best for authors',
    soon: 'Soon',
    perMonth: '= {price} per month',
    unit: { free: 'forever', monthly: '/ month', yearly: '/ year', lifetime: 'one-time' },
    planNames: { free: 'Reader', monthly: 'Author', yearly: 'Author · Yearly', lifetime: 'Author · Lifetime' },
    planDesc: {
      free: 'All gamebooks and a first try of Studio.',
      monthly: 'For your first real gamebook.',
      yearly: 'For authors writing a series.',
      lifetime: 'Studio forever – today’s and tomorrow’s.'
    },
    studioF: {
      books: '{n} gamebook in Studio | {n} gamebook in Studio | up to {n} gamebooks in Studio',
      parts: 'up to {n} parts per book',
      langs1: 'one language',
      langs2: 'English + Bulgarian',
      ai: '{n} AI operations per month',
      publish: 'Publish to the Library (soon)',
      readersStats: 'Stats: how far each reader got',
      share: 'A play link for friends',
      founder: '“Founding author” badge',
      early: 'First to try new Studio features'
    },
    readerF: {
      all: 'All gamebooks',
      cloud: 'Progress in the cloud',
      perks: 'Subscriber perks and privileges',
      family: 'Profiles for the whole family'
    },
    compareTitle: 'Comparison',
    compare: {
      feature: 'Studio',
      books: 'Gamebooks',
      parts: 'Parts per book',
      langs: 'Languages',
      ai: 'AI operations / month',
      publish: 'Publishing',
      stats: 'Reader stats'
    },
    yes: 'yes',
    no: '—',
    faqTitle: 'Author questions',
    faq: [
      { q: 'Do I need to know how to code?', a: 'No. It is all mouse and text: you write, drag arrows and press “Play”.' },
      { q: 'What is an “AI operation”?', a: 'One run of a prompt – e.g. “suggest new choices” or “translate this part”. Unused ones do not carry over.' },
      { q: 'Who owns the gamebooks I create?', a: 'You do. Studio only stores and shows them. They go to the Library only if you decide so.' },
      { q: 'What happens if I cancel?', a: 'Your gamebooks stay yours and playable; editing above the free plan’s limit locks until you come back.' }
    ],
    ctaTitle: 'Your first gamebook is waiting.',
    ctaLead: 'Open Studio and start from the example – in 10 minutes you have a story with choices.'
  }
}
