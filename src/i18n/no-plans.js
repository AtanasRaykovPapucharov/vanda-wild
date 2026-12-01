// Текстове, докато абонаментните планове и плащанията са СКРИТИ (QCLI_SHOW_PLANS не е true).
// Слагат се върху bg.js / en.js при старта (виж instance.js). Когато пуснеш плановете,
// тези текстове просто спират да се ползват и се връщат оригиналните – нищо не се трие.
// Бонусите и привилегиите остават – описани като „скоро“, без думи за абонамент и цени.

export default {
  bg: {
    nav: { pricing: 'Бонуси' },
    stats: { support: 'Бонуси', supportSub: 'и привилегии – скоро →' },
    features: { newD: 'Новите книги-игри излизат тук – с безплатната регистрация.' },
    free: {
      bannerT: 'Всички книги-игри са отключени',
      chip: 'Безплатно',
      accountT: 'Безплатен профил',
      meta: 'безплатен профил'
    },
    pricing: {
      kicker: 'Бонуси',
      titleFree: 'Бонуси и привилегии',
      leadFree: 'Всички книги-игри са с безплатна регистрация. Скоро ще можеш да отключиш и бонуси и привилегии.'
    },
    perks: {
      kicker: 'Предстои',
      lead: 'Скоро ще можеш да отключиш и тези бонуси. Така ще подкрепяш новите истории и ще ставаш част от тях.',
      lifetimeOnly: 'Само с доживотен достъп',
      groups: { lifetime: 'Доживотен достъп' },
      items: {
        secret: { d: 'Допълнителни истории и скрити разклонения, които ще се отключват като бонус.' },
        future: { d: 'Всяка нова книга-игра е твоя веднага, завинаги.' }
      },
      badgeSecret: 'Бонус · скоро',
      unlockExclusive: 'Бонус – скоро',
      secretTitle: 'Тази книга-игра е бонус',
      secretText: 'Тайните книги-игри и глави са бонус, който ще можеш да отключиш скоро.',
      earlyText: 'Тази книга-игра излиза за всички на {date}.',
      lockTitle: 'Бонус – скоро',
      lockText: 'Ще можеш да го отключиш скоро.'
    },
    account: { seePlans: 'Виж бонусите' },
    library: { seePlans: 'Виж бонусите' },
    family: { lock: 'Скоро ще можеш да добавиш до 4 детски профила.' },
    collection: {
      lock: 'Скоро колекцията от краища и значките ще се пълнят, докато играеш.',
      badge: { founder: { d: 'Доживотен достъп' } }
    },
    report: { lock: 'Скоро тук ще виждаш отчет за игра на децата.' },
    credits: { lock: 'Скоро името ти ще може да се появи в благодарностите.', supporterRow: 'В реда на подкрепящите' },
    community: {
      lead: 'Тук читателите решават какво следва: гласуват, предлагат герои и четат новите глави първи.',
      lock: 'Можеш да разглеждаш. Гласуването, предложенията и бета-четенето ще се отключат скоро.',
      heroGuaranteed: 'Най-добрите предложения влизат в книгите-игри.',
      guaranteedTip: 'Гарантирано'
    },
    faq: {
      lead: 'Всичко за книгите-игри и профила на едно място.',
      links: { plans: 'Виж бонусите' },
      items: {
        whySignup: {
          a: 'Книгите-игри се отварят само през хъба. Профилът пази кой играе и докъде е стигнал. Скоро ще можеш да добавиш и отделни профили за децата.'
        },
        progress: {
          a_local: 'Да. Всяка книга пази докъде си стигнал в браузъра на устройството. Ако изчистиш данните на браузъра, прогресът се губи. Скоро ще се пази и в профила ти.'
        },
        otherDevice: {
          a_local: 'Засега прогресът е в браузъра, в който играеш. Облачният прогрес на всички устройства е бонус, който идва скоро.'
        },
        endings: {
          a: 'Всяка книга има няколко края. Скоро хъбът ще ги събира в колекция („7 от 12 края“) и ще ти дава значки за откритията. Ще ги виждаш в Профил → Колекция.'
        },
        family: {
          a: 'Скоро ще можеш да добавиш до 4 детски профила – всеки със свой прогрес, колекция и отчет. Преди всяка книга хъбът ще пита „Кой ще чете?“.'
        },
        report: {
          a: 'Колко минути на ден е играло детето, до кои глави е стигнало и колко задачи е решило вярно. Видим е само за теб. Отчетът е бонус, който идва скоро.'
        },
        perks: {
          q: 'Какви бонуси предстоят?',
          a: 'Тайни книги-игри и ранен достъп, семейни профили, гласуване за следващите разклонения, името ти в книгите-игри, колекция от краища, сертификати и отчет за родителя.\nДотогава всички книги-игри са с безплатна регистрация.'
        },
        data: {
          a: 'Имейла и името ти, читателските профили и прогреса в книгите-игри. Виждаш ги само ти. Подробностите са в Политиката за поверителност.'
        }
      }
    },
    errors: { subscription_required: 'Това е бонус, който предстои.' }
  },

  en: {
    nav: { pricing: 'Perks' },
    stats: { support: 'Perks', supportSub: 'and privileges – coming soon →' },
    features: { newD: 'New gamebooks come out here – with your free sign-up.' },
    free: {
      bannerT: 'Every gamebook is unlocked',
      chip: 'Free',
      accountT: 'Free account',
      meta: 'free account'
    },
    pricing: {
      kicker: 'Perks',
      titleFree: 'Perks and privileges',
      leadFree: 'Every gamebook comes with a free sign-up. Soon you’ll be able to unlock perks and privileges too.'
    },
    perks: {
      kicker: 'Coming up',
      lead: 'Soon you’ll be able to unlock these perks too. You’ll support new stories and become part of them.',
      lifetimeOnly: 'Lifetime access only',
      groups: { lifetime: 'Lifetime access' },
      items: {
        secret: { d: 'Extra stories and hidden branches that will unlock as a perk.' },
        future: { d: 'Every new gamebook is yours straight away, forever.' }
      },
      badgeSecret: 'Perk · soon',
      unlockExclusive: 'Perk – coming soon',
      secretTitle: 'This gamebook is a perk',
      secretText: 'Secret gamebooks and chapters are a perk you’ll be able to unlock soon.',
      earlyText: 'This gamebook comes out for everyone on {date}.',
      lockTitle: 'Perk – coming soon',
      lockText: 'You’ll be able to unlock it soon.'
    },
    account: { seePlans: 'See the perks' },
    library: { seePlans: 'See the perks' },
    family: { lock: 'Soon you’ll be able to add up to 4 kids’ profiles.' },
    collection: {
      lock: 'Soon the endings collection and badges will fill up as you play.',
      badge: { founder: { d: 'Lifetime access' } }
    },
    report: { lock: 'Soon you’ll see your kids’ play report here.' },
    credits: { lock: 'Soon your name can appear in the credits.', supporterRow: 'In the supporters’ row' },
    community: {
      lead: 'This is where readers decide what comes next: they vote, suggest heroes and read new chapters first.',
      lock: 'You can look around. Voting, suggestions and beta reading will unlock soon.',
      heroGuaranteed: 'The best suggestions make it into the gamebooks.',
      guaranteedTip: 'Guaranteed'
    },
    faq: {
      lead: 'Everything about the gamebooks and your account in one place.',
      links: { plans: 'See the perks' },
      items: {
        whySignup: {
          a: 'The gamebooks open only through the hub. Your account keeps track of who is playing and how far they got. Soon you’ll also be able to add separate profiles for your kids.'
        },
        progress: {
          a_local: 'Yes. Each book saves how far you got in the browser on your device. If you clear the browser’s data, the progress is lost. Soon it will be saved to your account too.'
        },
        otherDevice: {
          a_local: 'For now your progress lives in the browser you play in. Cloud progress on all devices is a perk coming soon.'
        },
        endings: {
          a: 'Every book has several endings. Soon the hub will collect them (“7 of 12 endings”) and give you badges for your discoveries. You’ll find them in Account → Collection.'
        },
        family: {
          a: 'Soon you’ll be able to add up to 4 kids’ profiles – each with their own progress, collection and report. Before every book the hub will ask “Who’s reading?”.'
        },
        report: {
          a: 'How many minutes a day your child played, which chapters they reached and how many tasks they got right. Only you can see it. The report is a perk coming soon.'
        },
        perks: {
          q: 'What perks are coming?',
          a: 'Secret gamebooks and early access, family profiles, voting on the next branches, your name in the gamebooks, an endings collection, certificates and a parent report.\nUntil then every gamebook comes with a free sign-up.'
        },
        data: {
          a: 'Your email and name, the reader profiles and your progress in the gamebooks. Only you can see them. The details are in the Privacy policy.'
        }
      }
    },
    errors: { subscription_required: 'This is a perk coming soon.' }
  }
}
