# Game Book Hub SDK – как да свържеш книга с хъба

`gbh.js` е един файл без зависимости. Чрез него книгата получава бонусите за абонатите:

| Бонус | Какво прави книгата |
|---|---|
| Прогрес в облака | `gbh.save(state)` / `await gbh.load()` |
| Колекция от краища („7 от 12 края“) и значки | `gbh.ending('id')` |
| Сертификат (научните книги) | `gbh.complete(score)` |
| Отчет за родителя | `gbh.chapter('id')`, `gbh.task('id', вярно)`; минутите игра се броят сами |
| Името ти в благодарностите | `await gbh.credits()` → списък за последната страница |
| Тайни глави | `if (gbh.isSubscriber) …` |

`gbh.cloud` казва дали записът отива и в облака: при абонамент, или временно за всеки с профил,
ако в Supabase е включено `CLOUD_SAVE_FOR_ALL=true`.

Без абонамент, или когато книгата е отворена директно (не от хъба), всичко работи само в браузъра. Книгата не трябва да проверява нищо специално: същият код работи и в двата случая.

## 0. Най-лесно: синхронизация на целия localStorage на книгата

Ако книгата вече пази прогреса си сама (в няколко ключа), не е нужно да я пренаписваш:

```js
await gbh.init({ book: 'tefter', apiUrl: '…/functions/v1/gbh-api' })
await gbh.syncStorage({ prefix: 'tefter:', exclude: ['tefter:locale'] })
```

SDK-то качва всички ключове с този prefix като един компресиран запис и ги връща на друго
устройство (по-новото печели). Няколко читателя на едно устройство се пазят поотделно.
Така са свързани Атласът, Китариста и Тефтерът (`src/boot/gbh.js` във всяко репо).

## 1. Сложи файла

Копирай `gbh.js` в `src/gbh.js` на книгата. В монорепо можеш да го сложиш в `packages/` и да го импортираш оттам.

## 2. Boot файл (Quasar)

`src/boot/gbh.js`:

```js
import { defineBoot } from '#q-app/wrappers'
import { gbh } from 'src/gbh'

export default defineBoot(async ({ app }) => {
  await gbh.init({
    book: 'scischool', // slug-ът от таблицата books
    apiUrl: import.meta.env.QCLI_GBH_API || 'https://<project>.supabase.co/functions/v1/gbh-api'
  })
  app.config.globalProperties.$gbh = gbh
})
```

В `quasar.config.js` го сложи **първи** в `boot: ['gbh', …]`. Така токенът се маха от адреса, преди рутерът да го види. Работи и с `hash`, и с `history` режим.

`init` чака най-много една заявка (`me`). Ако мрежата я няма, книгата тръгва локално.

## 3. Прогрес

Вместо собствения `localStorage.setItem(...)`:

```js
// при всяка промяна (SDK-то изчаква 1,5 s и праща само последното)
gbh.save({ chapter: 'ch-3', inventory: ['ключ'], vars: { courage: 2 } })

// при старт
const saved = await gbh.load()
if (saved) restore(saved)
```

Как работи синхронизацията:

- **Ключове.** Записите са по профил (`gbh.save.<книга>.<профил>.<slot>`), така че децата на едно устройство не си пречат.
- **Конфликти.** При конфликт печели по-новият запис. Ако на друго устройство има по-нов, идва събитие:
  ```js
  gbh.on('change', (e) => { if (e.reason === 'remote-newer') restore(e.data) })
  ```
- **Гост прогрес.** Прогресът отпреди влизането (гост режим) се прехвърля към основния профил при първото `load()`.
- **Отделни слотове.** Ако книгата има няколко записа, подай `slot` като втори аргумент: `gbh.save(data, 'slot-2')`.
- **Ограничения.** Записът е до 256 KB JSON. `gbh.reset()` изтрива записа.

С Pinia е достатъчно:

```js
store.$subscribe((_m, state) => gbh.save(JSON.parse(JSON.stringify(state))))
```

## 4. Краища, глави, задачи, завършване

```js
gbh.chapter('ch-3')               // стигнат раздел
gbh.task('fractions-4', isRight)  // решена задача (за научните книги)
const r = await gbh.ending('stargazer')   // { found: 7, total: 12, new: true } или null
const c = await gbh.complete(92)          // { id, certificate_url } – резултат 0–100 по желание
```

Краищата трябва да са въведени в базата: те са „каталогът“, от който хъбът брои „7 от 12“. Пусни в Supabase → SQL Editor:

```sql
insert into public.book_endings (book_slug, ending_id, title, title_en, sort_order) values
  ('scischool', 'stargazer', 'Звездоброецът', 'The Stargazer', 1),
  ('scischool', 'inventor',  'Изобретателят', 'The Inventor',  2)
on conflict (book_slug, ending_id) do update set title = excluded.title, title_en = excluded.title_en;
```

Ако книгата прати непознат край, заявката връща `unknown_ending` и нищо не се записва.

`gbh.localEndings()` връща откритите краища на устройството. Работи и без абонамент, така че книгата може да ги показва на всички.

## 5. Тайни глави и бутон „Запази в облака“

```js
if (gbh.isSubscriber) showSecretChapter()
else showTeaser({ cta: gbh.hubUrl('/pricing') })   // линк към плановете в хъба
```

`gbh.profile` дава `{ id, name, avatar, color, is_owner }`. Можеш да поздравиш читателя по име. `gbh.founder` е `true` за доживотния план.

## 6. Страница „Благодарим на“

```js
const names = await gbh.credits()   // [{ name: 'Иван от Пловдив', tier: 'founder' }, { name: 'Мария', tier: 'supporter' }]
```

В списъка са само абонатите, които са се съгласили в профила си. Основателите са първи.

## 7. Отваряне от хъба

Хъбът отваря книгата с `?gbh_token=…&gbh_api=…`:

- **`gbh_token`** (2 минути) е за `book-guard/middleware.js`. Трябва само ако книгата е защитена.
- **`gbh_api`** (7 дни) е за SDK-то. Свързан е с книгата и с избрания читателски профил. При всяка заявка сървърът проверява наново абонамента, така че след изтичането му бонусите спират веднага, а книгата продължава локално.

Докато е включено `QCLI_DIRECT_BOOK_LINKS=true` в хъба, картите отварят книгите директно, без токени. Тогава SDK-то работи само локално. Влезлите потребители минават през `/play/<slug>` и получават токени.

## 8. Проверка

1. Влез в хъба като абонат → отвори книгата → в DevTools → Network трябва да видиш `gbh-api` с `me`.
2. Направи ход, изчакай 2 s → `progress.put`.
3. Отвори книгата от друг браузър със същия профил → прогресът е там.
4. Хъбът → Профил → Колекция / Отчет показват данните.
