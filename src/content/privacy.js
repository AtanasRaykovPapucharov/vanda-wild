// ПРИМЕРНА политика за поверителност – шаблон, а не правен съвет.
// Преди пускане я прегледай с юрист и попълни данните в [квадратни скоби].
// Описва това, което хъбът наистина пази (виж миграциите в supabase/migrations).

export const PRIVACY_UPDATED = '2026-11-29'

export const PRIVACY = {
  bg: [
    {
      title: '1. Кой обработва данните ти',
      body: [
        'Администратор на личните данни е [Име на фирмата], ЕИК [номер], със седалище [адрес] („Ние“). За всичко, свързано с личните ти данни, ни пиши на [имейл за контакт].'
      ]
    },
    {
      title: '2. Какви данни пазим',
      body: [
        'Профил: имейл, име и парола. Паролата се пази само в защитен (хеширан) вид от Supabase Auth – ние не можем да я видим.',
        'Читателски профили: име, цвят и аватар на всеки читател в семейството. Ако качиш снимка за аватар, тя се пази в профила, докато не я махнеш.',
        'Игра: докъде е стигнал всеки читател, откритите краища, завършените книги-игри, стигнатите глави, верните и грешните отговори и времето за игра.',
        'Плащания: кой план имаш и до кога. Плащанията се обработват от Stripe – данните на картата ти не минават през нас.',
        'Общност: гласовете ти, предложенията за имена и отзивите от бета-четенето.',
        'Доклади за бъгове: описанието, което пишеш, имейл (по желание), адресът на страницата, браузърът и размерът на екрана.',
        'В браузъра (localStorage): език, тема, вход в профила и копие на прогреса в книгите-игри. Не използваме рекламни или проследяващи бисквитки.'
      ]
    },
    {
      title: '3. Защо ги пазим',
      body: [
        'За да ти предоставим услугата – профил, книги-игри, прогрес, семейни профили и плащания (изпълнение на договор).',
        'За да поправяме грешки и да пазим сайта от злоупотреби (легитимен интерес).',
        'За счетоводство и данъци при плащания (законово задължение).',
        'Името ти в благодарностите на книгите-игри и детските профили – само с твоето съгласие, което можеш да оттеглиш по всяко време.'
      ]
    },
    {
      title: '4. Деца',
      body: [
        'Детски профили създава само родител или настойник – в своя профил и след като потвърди, че дава съгласие за обработката на данните на детето. Не искаме имейл или други данни за връзка от деца.',
        'В България съгласие от родител се изисква за деца под 14 години. Отчетът за игра на детето е видим само за родителя.',
        'Ако смяташ, че дете е създало профил без съгласие, пиши ни на [имейл за контакт] и ще изтрием данните.'
      ]
    },
    {
      title: '5. Кой още вижда данните',
      body: [
        'Използваме доверени доставчици, които обработват данните само по наши указания: Supabase (база данни и вход), Vercel (хостинг на сайта и книгите-игри), Stripe (плащания) и [имейл услуга] (писма за вход и нова парола).',
        'Някои от тях може да обработват данни и извън ЕС. В такива случаи се прилагат стандартните договорни клаузи на Европейската комисия или друго законово основание.',
        'Не продаваме данни и не ги даваме за реклама.'
      ]
    },
    {
      title: '6. Колко дълго ги пазим',
      body: [
        'Докато профилът ти съществува. Когато го изтрием по твоя молба, данните се заличават до 30 дни, освен тези, които сме длъжни да пазим по закон (например счетоводни документи за плащания).'
      ]
    },
    {
      title: '7. Твоите права',
      body: [
        'Можеш да поискаш достъп до данните си, корекция, изтриване, ограничаване, преносимост, да възразиш срещу обработката и да оттеглиш съгласие. Пиши ни на [имейл за контакт] – ще отговорим до 1 месец.',
        'Имаш право на жалба до Комисията за защита на личните данни (www.cpdp.bg).'
      ]
    },
    {
      title: '8. Сигурност',
      body: [
        'Връзката със сайта е криптирана (HTTPS). Достъпът до базата е ограничен с правила на ниво ред – всеки вижда само своите данни. Книгите-игри се отварят само с краткотраен подписан ключ от хъба.'
      ]
    },
    {
      title: '9. Промени',
      body: ['Можем да променяме тази политика. За съществени промени ще те уведомим по имейл или в сайта.']
    }
  ],

  en: [
    {
      title: '1. Who processes your data',
      body: [
        'The data controller is [Company name], company ID [number], registered at [address] (“We”). For anything related to your personal data, write to [contact email].'
      ]
    },
    {
      title: '2. What we keep',
      body: [
        'Account: email, name and password. The password is stored only in protected (hashed) form by Supabase Auth – we cannot see it.',
        'Reader profiles: name, colour and avatar of each reader in the family. If you upload a photo as an avatar, it is kept until you remove it.',
        'Play: how far each reader has got, endings found, gamebooks finished, chapters reached, right and wrong answers and play time.',
        'Payments: which plan you have and until when. Payments are processed by Stripe – your card details never pass through us.',
        'Community: your votes, name suggestions and beta-reading feedback.',
        'Bug reports: the description you write, an email (optional), the page address, browser and screen size.',
        'In your browser (localStorage): language, theme, sign-in and a copy of your gamebook progress. We do not use advertising or tracking cookies.'
      ]
    },
    {
      title: '3. Why we keep it',
      body: [
        'To provide the service – account, gamebooks, progress, family profiles and payments (performance of a contract).',
        'To fix bugs and protect the site from abuse (legitimate interest).',
        'For accounting and tax on payments (legal obligation).',
        'Your name in gamebook credits and children’s profiles – only with your consent, which you can withdraw at any time.'
      ]
    },
    {
      title: '4. Children',
      body: [
        'Children’s profiles are created only by a parent or guardian – inside their own account and after confirming consent to the processing of the child’s data. We do not ask children for an email or other contact details.',
        'In Bulgaria parental consent is required for children under 14. A child’s play report is visible only to the parent.',
        'If you believe a child has created an account without consent, write to [contact email] and we will delete the data.'
      ]
    },
    {
      title: '5. Who else sees the data',
      body: [
        'We use trusted providers who process data only on our instructions: Supabase (database and sign-in), Vercel (hosting of the site and gamebooks), Stripe (payments) and [email service] (sign-in and password emails).',
        'Some of them may process data outside the EU. In such cases the European Commission’s standard contractual clauses or another legal basis apply.',
        'We do not sell data or share it for advertising.'
      ]
    },
    {
      title: '6. How long we keep it',
      body: [
        'For as long as your account exists. When we delete it at your request, the data is erased within 30 days, except what we must keep by law (for example accounting records for payments).'
      ]
    },
    {
      title: '7. Your rights',
      body: [
        'You can ask for access to your data, correction, deletion, restriction, portability, object to processing and withdraw consent. Write to [contact email] – we reply within 1 month.',
        'You have the right to complain to the Bulgarian Commission for Personal Data Protection (www.cpdp.bg).'
      ]
    },
    {
      title: '8. Security',
      body: [
        'The connection to the site is encrypted (HTTPS). Database access is limited by row-level rules – everyone sees only their own data. Gamebooks open only with a short-lived signed key from the hub.'
      ]
    },
    {
      title: '9. Changes',
      body: ['We may change this policy. For significant changes we will notify you by email or on the site.']
    }
  ]
}
