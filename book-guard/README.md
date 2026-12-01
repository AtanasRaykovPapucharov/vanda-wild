# Защита на книгите-игри (book-guard)

Без тази стъпка всеки, който знае адреса `https://scischool.vercel.app`, може да играе без абонамент.
`middleware.js` се изпълнява на Vercel **преди** да се сервира какъвто и да е файл от книгата
и пуска само хора, които идват от хъба с валиден достъп.

## Инсталиране (за всяка от 4-те книги)

1. Копирай `middleware.js` в **корена** на проекта на книгата (до `package.json`, не в `src/`).
2. В проекта на книгата:
   ```bash
   npm i jose @vercel/functions
   ```
   Ако `package.json` няма `"type": "module"`, преименувай файла на `middleware.mjs`… или по-просто – добави `"type": "module"` (новите Quasar проекти го имат).
3. Във Vercel → проекта на книгата → **Settings → Environment Variables** (Production):

   | Име | Стойност |
   |---|---|
   | `BOOK_SLUG` | slug-ът от таблицата `books` (напр. `scischool`) |
   | `HUB_URL` | `https://<твоят-хъб>.vercel.app` |
   | `BOOK_TOKEN_SECRET` | **същата** стойност като в Supabase secrets |
   | `GBH_GUARD_DISABLED` | (по желание, само за *Preview*) `true` |

4. Redeploy. Отвори адреса на книгата директно – трябва да те пренасочи към хъба.

## Поток

```
Хъб /play/scischool ──(Edge Function book-token, проверява абонамента)──►
  https://scischool.vercel.app/?gbh_token=<JWT, валиден 2 мин>
      │ middleware: проверява подписа → HttpOnly бисквитка gbh_session → 302 към чист URL
      ▼
  книгата работи нормално; всяка заявка носи бисквитката
      │ бисквитката изтича (≤ 12 ч или в края на абонамента/пробния период)
      ▼
  middleware → хъб /play/scischool?path=/текуща-страница → нов токен (ако има достъп)
```

## Важно

- **Service worker / PWA**: ако книгата е билдната в PWA режим, service worker-ът може да сервира
  кеширани страници без да мине през middleware-а. Билдвай книгите като обикновено SPA
  (`quasar build`, не `-m pwa`) или махни регистрацията на SW.
- **Без iframe**: хъбът отваря книгата с пълна навигация, не в `<iframe>`. Така бисквитката е
  first-party и работи в Safari/iOS, които блокират бисквитки в iframe от друг домейн.
- **Бутон „Към библиотеката"** в книгата (по желание):
  ```html
  <a href="https://<твоят-хъб>.vercel.app/library">← Game Book Hub</a>
  ```
- Прогресът в книгите (localStorage) остава на домейна на книгата и не се губи.
