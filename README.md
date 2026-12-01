# Game Book Hub

Quasar + Supabase + Stripe хъб за интерактивни книги-игри.
**Модел:**

| Вариант | Цена | Какво дава |
|---|---|---|
| **Безплатен завинаги** | 0 € | всички книги, без регистрация; прогресът се пази само в браузъра (localStorage) |
| Първата книга | безплатно | 1 книга по избор за 1 месец (по една на профил, без карта) – само ако безплатният план е изключен |
| Месечен | 14,99 € / месец | всички книги, докато е активен |
| Годишен | 99,99 € / година | всички книги, докато е активен |
| Доживотен | 499,99 € еднократно | всички книги завинаги, включително бъдещите |

**Езици:** български и английски (vue-i18n). **Теми:** тъмна (по подразбиране) и светла.

```
┌──────────────── Game Book Hub (Quasar SPA, Vercel) ────────────────┐
│  /            начална страница, книги, цена, ЧЗВ                    │
│  /auth        вход / регистрация / забравена парола                 │
│  /library     библиотека: играй / вземи безплатно / купи            │
│  /play/:slug  проверява достъпа → пренасочва към книгата с токен    │
│  /pricing     4-те плана + безплатната книга                        │
│  /account     достъп, моите книги, Stripe портал, профил            │
└────────────┬───────────────────────────────────────────────────────┘
             │ supabase-js
┌────────────▼──────────── Supabase ─────────────────────────────────┐
│ Auth (имейл+парола, Google по желание)                             │
│ Postgres: profiles · subscriptions · entitlements · books           │
│   claim_free_book() · access_for_user() · book_access_for_user()    │
│ Edge Functions:                                                     │
│   create-checkout-session · create-portal-session                   │
│   stripe-webhook (→ subscriptions / entitlements) · book-token (JWT)│
└────────────┬──────────────────────────────────┬────────────────────┘
             │ Stripe API / webhooks             │ подписан JWT
         ┌───▼───┐                  ┌────────────▼─────────────┐
         │Stripe │                  │ 4 книги на Vercel         │
         └───────┘                  │ + book-guard/middleware.js│
                                    └──────────────────────────┘
```

## Структура

```
src/
  i18n/bg.js, en.js      всички текстове (едни и същи ключове)
  config/app.js          Supabase ключове, флагове (от .env)
  config/pricing.js      цените за показване (истинските са в Stripe)
  config/books.js        резервен каталог (докато базата не е настроена)
  stores/prefs.js        език + тема, запомнят се в браузъра
  lib/supabase.js        клиент + callFunction()
  stores/auth.js         сесия, достъп, checkout, портал, токен за книга
  stores/books.js        каталог от изгледа books_catalog
  stores/family.js       семейни (читателски) профили, активният профил
  config/perks.js        списъкът с бонуси за абонатите (ценова страница, планове)
  pages/                 Landing, Auth, ResetPassword, Library, Play, Account (с раздели),
                         Community, Certificate, Pricing, Terms, Bugs
  components/            BookArt (SVG корици), BookCover, BookCard, AccessBanner, TrialRing,
                         LangSwitch, ThemeSwitch, AuroraBackground, BranchPath
  boot/                  i18n (+шрифтове), motion (v-reveal, v-tilt), supabase
supabase/
  migrations/…sql        таблици, RLS, права за достъп (entitlements), безплатна книга
  functions/             5 Edge Functions (Deno), вкл. gbh-api за книгите
  config.toml            verify_jwt настройки
book-guard/              middleware за всяка книга + инструкции
book-sdk/                gbh.js + README – свързване на книга с бонусите (облак, краища, отчет…)
```

---

## 1. Supabase

1. Създай проект на [supabase.com](https://supabase.com) (регион Frankfurt). В **Data access**:
   - **Enable Data API** – ✅ включено (задължително);
   - **Grant API access to new tables automatically** – ⬜ изключено (миграция
     `20261128000000_explicit_grants.sql` дава точно нужните права);
   - **Enable RLS on new tables automatically** – ✅ включено.
2. Изпълни миграцията – или в **SQL Editor** постави съдържанието на
   `supabase/migrations/20261122000000_game_book_hub.sql`, или с CLI:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   ```
3. Втората миграция (`…010000_books_i18n.sql`) добавя английските полета и записва и 4-те книги:

   | slug | Книга | URL |
   |---|---|---|
   | `scischool` | Атласът на знанието | https://scischool.vercel.app |
   | `tefter` | Тефтерът | https://tefter-seven.vercel.app |
   | `kitarista` | Китариста – Докато слушаш звездите | https://kitarista-book.vercel.app |
   | `04am` | Четири сутринта | https://04am.vercel.app |
   | `ribarya` | Рибаря – Царят на Тиха вода | https://kingofquietwater.vercel.app (миграция `20261123000000_book_ribarya.sql`) |

   `slug` трябва да съвпада с `BOOK_SLUG` в съответния Vercel проект. Корицата е SVG илюстрация
   (колона `art`); ако искаш снимка, сложи URL в `cover_url` – тя има предимство.
4. **Authentication → URL Configuration**
   - Site URL: `https://<твоят-хъб>.vercel.app`
   - Redirect URLs: `https://<твоят-хъб>.vercel.app/**` и `http://localhost:9000/**`
5. **Authentication → Emails**: при регистрация пазим езика в `user_metadata.locale`, затова
   шаблоните могат да са двуезични, напр. за „Confirm signup“:
   ```html
   {{ if eq .Data.locale "en" }}
     <h2>Confirm your email</h2><p><a href="{{ .ConfirmationURL }}">Confirm and pick your free book</a></p>
   {{ else }}
     <h2>Потвърди имейла си</h2><p><a href="{{ .ConfirmationURL }}">Потвърди и избери безплатна книга</a></p>
   {{ end }}
   ```
   За продукция настрой собствен SMTP (напр. Resend, Brevo) – вграденият на Supabase има много
   нисък лимит на имейли на час.
6. (По желание) **Authentication → Providers → Google** и `QCLI_ENABLE_GOOGLE=true`.

## 2. Stripe

1. **Product catalog** – създай 4 цени (EUR) и копирай `price_…` id-тата им:

   | Secret | Продукт | Тип |
   |---|---|---|
   | `STRIPE_PRICE_BOOK` | „Книга-игра“ – 4,99 € | One-off (една цена за всички книги; коя книга – пише в metadata) |
   | `STRIPE_PRICE_MONTHLY` | „Всички книги“ – 14,99 € | Recurring, monthly |
   | `STRIPE_PRICE_YEARLY` | „Всички книги“ – 99,99 € | Recurring, yearly |
   | `STRIPE_PRICE_LIFETIME` | „Доживотен достъп“ – 499,99 € | One-off |

   Месечната и годишната цена е добре да са към **един и същ продукт** – така в портала
   потребителят сменя плана с един клик.
2. **Settings → Billing → Customer portal**: включи отказ от абонамент, смяна на карта,
   фактури и **Switch plans** (с двете recurring цени).
3. **Developers → Webhooks → Add endpoint**
   - URL: `https://<project-ref>.supabase.co/functions/v1/stripe-webhook`
   - Събития: `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
     `customer.subscription.created`, `customer.subscription.updated`,
     `customer.subscription.deleted`, `customer.subscription.paused`,
     `customer.subscription.resumed`, `charge.refunded`
   - Копирай **Signing secret** (`whsec_…`).
4. За ЕС: помисли за **Stripe Tax** (ДДС за дигитални услуги) – включва се в Checkout с
   `automatic_tax: { enabled: true }` в `create-checkout-session`.

Ако промениш цените в Stripe, промени ги и в `src/config/pricing.js` (или с `QCLI_PRICE_*`),
защото сайтът ги показва оттам.

## 3. Edge Functions

```bash
cp supabase/functions/.env.example supabase/functions/.env   # попълни стойностите
openssl rand -base64 48                                       # → BOOK_TOKEN_SECRET
npx supabase secrets set --env-file supabase/functions/.env
npx supabase functions deploy create-checkout-session --no-verify-jwt
npx supabase functions deploy create-portal-session   --no-verify-jwt
npx supabase functions deploy book-token              --no-verify-jwt
npx supabase functions deploy stripe-webhook          --no-verify-jwt
npx supabase functions deploy gbh-api                 --no-verify-jwt
```

`FREE_TIER` в същия `.env` трябва да съвпада с `QCLI_FREE_TIER` на хъба (по подразбиране `true`).

`--no-verify-jwt` е нарочно: функциите сами проверяват потребителя (работи и с новите
`sb_publishable_…` ключове), а webhook-ът се вика от Stripe без JWT.

## 4. Хъбът на Vercel

1. Качи проекта в GitHub и го импортирай във Vercel (Framework: *Other* – `vercel.json` задава
   build команда и `dist/spa`).
2. **Environment Variables** – тези от `.env.example` (`QCLI_SUPABASE_URL`, `QCLI_SUPABASE_ANON_KEY`,
   `QCLI_ENABLE_GOOGLE`, по желание `QCLI_PRICE_*`).
3. Deploy. Сложи адреса в `SITE_URL` (Supabase secrets) и в Supabase Auth URL Configuration.

## 5. Защита на книгите

Книгите се отварят само през хъба (безплатният план изисква безплатен профил):

1. Във всяка книга: `middleware.js` в корена + `npm i jose @vercel/functions`.
2. Във Vercel проекта на книгата: `BOOK_SLUG`, `HUB_URL`, `BOOK_TOKEN_SECRET` (същият като в Supabase).
3. В хъба: `QCLI_DIRECT_BOOK_LINKS=false`.

Директен адрес на книга → `/play/<slug>` в хъба → вход/регистрация → обратно в книгата.
Подробности: [`book-guard/README.md`](book-guard/README.md).

---

## Локална разработка

```bash
npm install
cp .env.example .env    # попълни Supabase URL и ключ
npm run dev             # http://localhost:9000
```

Тест на плащания: карта `4242 4242 4242 4242`, произволна бъдеща дата и CVC.
Webhook-и локално:
```bash
stripe listen --forward-to https://<project-ref>.supabase.co/functions/v1/stripe-webhook
```

## Бонуси за абонатите

Миграция `20261128020000_subscriber_perks.sql` + функция `gbh-api` + `book-sdk/`.
Докато `QCLI_PAYMENTS_ENABLED=false`, никой няма абонамент. Бонусите се виждат на ценовата
страница със знак „Скоро“, а в профила и в Общността стоят заключени.

| Бонус | Къде работи | Нужно ли е нещо в книгите? |
|---|---|---|
| Тайни книги, ранен достъп | Библиотека / `/play` | Не: `update books set tier='subscriber'` или `early_access_until=…` |
| Семейни профили (ти + 4 деца) | Профил → Семейство, „Кой ще чете?“ в `/play` | Не |
| Гласуване, „Твоят герой“, бета-четене | `/community` | Не: съдържанието се добавя със SQL (виж по-долу) |
| Името ти в благодарностите | Профил → Благодарности | Книгата показва `await gbh.credits()` |
| Значка „Основател“, адрес за стикер | Профил (доживотен план) | Не: адресите са в `reward_shipments` |
| Прогрес в облака | Книгата | **Да**: `gbh.save()` / `gbh.load()` |
| Колекция от краища, значки | Профил → Колекция | **Да**: `gbh.ending(id)` + краищата в `book_endings` |
| Сертификат (научни книги) | `/certificate/<id>` | **Да**: `gbh.complete(score)`; `books.has_certificate` |
| Отчет за родителя | Профил → Отчет | **Да**: `gbh.chapter()`, `gbh.task()`; минутите се броят сами |

Свързването на книгите е описано в [`book-sdk/README.md`](book-sdk/README.md).

**Временно облак за всички с профил:** secret `CLOUD_SAVE_FOR_ALL=true` в Supabase (решава сървърът)
и `QCLI_CLOUD_SAVE_FOR_ALL=true` във Vercel (само текстовете). Важи само за прогреса – останалите
бонуси остават за абонатите. Когато пуснеш плащанията, сложи и двете на `false`.
Отваряй книгите от хъба като влязъл потребител: `/play/<slug>` дава токен за избрания профил.

Съдържание за Общността (Supabase → SQL Editor):

```sql
-- гласуване
with p as (
  insert into polls (book_slug, question, question_en, closes_at)
  values ('tefter', 'Накъде да тръгне Мира?', 'Where should Mira go?', now() + interval '7 days')
  returning id)
insert into poll_options (poll_id, label, label_en, sort_order)
select id, x.label, x.label_en, x.n from p,
  (values ('Към пристанището', 'To the harbour', 1), ('Към борсата', 'To the stock exchange', 2)) x(label, label_en, n);

-- чернова за бета-четене (адресът се показва само на абонатите)
insert into beta_drafts (book_slug, title, url, closes_at)
values ('tefter', 'Тефтерът – глава 9', 'https://tefter-git-beta-….vercel.app', now() + interval '14 days');

-- предложенията за имена: select * from name_suggestions order by guaranteed desc, created_at;
-- одобряване:              update name_suggestions set status = 'accepted' where id = '…';
-- мненията от бета:        select * from beta_feedback order by created_at desc;
-- адреси за стикери:       select * from reward_shipments where status = 'new';
```

## Езици, теми, дизайн

- **Нов текст** → добави ключа в `src/i18n/bg.js` и `src/i18n/en.js`. Изборът на език се пази в
  браузъра; първия път се взима от езика на браузъра. Stripe Checkout и порталът се отварят на
  същия език.
- **Книгите** имат `title_en`, `subtitle_en`, `description_en`, `tags_en`; ако английското поле е
  празно, се показва българското.
- **Тема**: тъмна (по подразбиране) или светла – превключвателят до езика. Цветовете са CSS променливи в
  `src/css/app.scss` – `body.body--light` и `body.body--dark`.
- **Анимации**: `v-reveal` (появяване при скрол), `v-tilt` (3D наклон на кориците), бавен
  „аврора“ фон. Всичко се изключва при *Reduce motion* в настройките на устройството.
- **Шрифтове**: Onest, Unbounded, Lora – вградени в приложението (`@fontsource`), без Google Fonts.

## Как работи достъпът

- Всички права са в таблица `entitlements` (пише само сървърът):
  `scope = 'book'` (една книга) или `'all'` (доживотен за всички), `expires_at = null` значи завинаги.
- **Безплатна книга**: браузърът вика `supabase.rpc('claim_free_book', { p_slug })`. Функцията
  проверява, че профилът още не е взимал безплатна книга, и записва право за 1 месец.
  Уникален индекс гарантира само една на профил, дори при двоен клик.
- **Покупка на книга / доживотен**: Stripe Checkout (`mode: payment`) → webhook записва правото.
  Повторно изпратено събитие не създава второ право (уникален `stripe_checkout_session_id`).
  При пълно възстановяване на сумата (`charge.refunded`) правото се отнема.
- **Абонамент**: Checkout (`mode: subscription`) → `subscriptions`. Ако вече има абонамент и
  избере другия план, го пращаме в портала да смени плана (без двойно таксуване).
- **Доживотен при активен абонамент**: след плащането абонаментът се спира в края на платения период.
- `access_for_user()` събира всичко в едно; `book_access_for_user()` решава за конкретна книга и
  колко дълго да важи бисквитката в книгата (не по-дълго от безплатния месец/абонамента).
- Срокът на безплатната книга се сменя в `claim_free_book()` (`interval '1 month'`).

## Временни настройки (Vercel env)

| Променлива | Сега | Какво прави |
|---|---|---|
| `QCLI_FREE_TIER` | `true` | Безплатен план: всички книги са отключени и се отварят директно; прогресът е в браузъра. Платените планове показват „Прогресът се пази в профила ти“. |
| `QCLI_PAYMENTS_ENABLED` | `false` | Всичко с цени е сиво с етикет „Скоро“; бутоните за плащане и „Управлявай плащането“ не работят. Сложи `true`, когато Stripe е настроен. |
| `QCLI_DIRECT_BOOK_LINKS` | `true` | Гостите отиват директно към сайтовете на книгите. `false`, когато книгите са защитени с book-guard – тогава всички минават през профил. |
| `QCLI_DEV_NOTICE` | `true` | Известието „в процес на разработка“. |
| `QCLI_HIDDEN_BOOKS` | `04am,ribarya` | Временно скрити книги (Четири сутринта, Рибаря). Празно = всички се показват. |

Планът „Една книга“ е махнат от сайта. Сървърът (`create-checkout-session`, `STRIPE_PRICE_BOOK`)
все още го поддържа – не е нужно да създаваш тази цена в Stripe.

Безплатният план отваря книгите **директно**, затова не е съвместим с `book-guard` (той би
пренасочвал обратно към хъба). Ако някога искаш и двете, `book_access_for_user()` трябва да
дава достъп на всеки влязъл потребител.

Кориците най-горе на началната страница са линкове към описанието на книгата по-долу
(`#book-<slug>`); описанието за кратко светва в цвета на книгата.

## Доклади за бъгове

- Формата е на началната страница (`/#bugs`) и на `/bugs`. Има линкове във футъра и в известието
  „в процес на разработка“. `/bugs?area=tefter` отваря формата с избрана книга, което е удобно
  за бутон „Съобщи за бъг“ в самите книги.
- Докладите се пазят в таблицата `bug_reports` (миграция `20261128010000_bug_reports.sql`).
  Виждаш ги в **Supabase → Table Editor → bug_reports**. Колоната `status` (`new` → `seen` →
  `in_progress` → `fixed` / `wontfix`) и `notes` са за теб.
- Всеки може да изпраща, но никой от браузъра не може да чете или променя доклади. Защитата
  от спам: скрито поле срещу ботове и най-много 30 доклада за 10 минути.
- Известие по имейл за нов доклад: Supabase → Database → Webhooks → при `INSERT` в
  `bug_reports` прати към Slack, Discord или услуга за имейли.
- Без Supabase формата показва `QCLI_BUGS_EMAIL` (ако е зададен).

## Условия и известие „в разработка“

- **Условия за ползване** – примерен текст (БГ + EN) в `src/content/terms.js`. Отварят се в диалог
  от линка във футъра и от „условията за ползване“ при регистрация (там „Приемам“ отмята и
  полето). Има и отделна страница `/terms`. Попълни данните в [квадратни скоби].
- **Известие „в процес на разработка“** – показва се в долния десен ъгъл при всяко ново
  посещение; след „Разбрах“ не се появява до затваряне на браузъра. Изключва се с
  `QCLI_DEV_NOTICE=false` (Vercel env) или в `src/components/DevNotice.vue`.

## Преди пускане

- [ ] Истински Общи условия (`src/content/terms.js`) и Политика за поверителност – изискват се от Stripe и GDPR
- [ ] `QCLI_DEV_NOTICE=false`, `QCLI_DIRECT_BOOK_LINKS=false`, `QCLI_PAYMENTS_ENABLED=true` (и реши дали оставяш `QCLI_FREE_TIER`)
- [ ] Stripe в live режим + нов live webhook secret
- [ ] Собствен SMTP в Supabase
- [ ] `ALLOWED_ORIGINS` в Supabase secrets
- [ ] book-guard инсталиран и проверен в книгите
- [ ] `book-sdk/gbh.js` в книгите + краищата им в `book_endings` (облак, колекция, отчет, сертификат)
- [ ] В Общите условия: какво става с предложените имена на герои (права), адреси за стикери, данни на децата в отчета
- [ ] Злоупотреба с безплатната книга (нов имейл = нова безплатна книга) – при нужда добави
      CAPTCHA (Supabase Auth → Bot protection)
