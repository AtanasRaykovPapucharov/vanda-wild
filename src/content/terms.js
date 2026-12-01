// ПРИМЕРНИ условия за ползване – шаблон, а не правен съвет.
// Преди пускане ги замени с текст, прегледан от юрист (изискват се от Stripe и по GDPR).
// Попълни данните в [квадратни скоби].

export const TERMS_UPDATED = '2026-11-22'

export const TERMS = {
  bg: [
    {
      title: '1. Общи положения',
      body: [
        'Тези условия уреждат използването на Game Book Hub („Платформата“) – онлайн библиотека с интерактивни книги-игри, предоставяна от [Име на фирмата], ЕИК [номер], със седалище [адрес] („Ние“).',
        'С регистрацията си приемаш тези условия. Ако не си съгласен, не използвай Платформата.'
      ]
    },
    {
      title: '2. Профил',
      body: [
        'За да играеш, трябва да създадеш профил с валиден имейл. Отговаряш за поверителността на паролата си и за действията от профила си.',
        'Потребители под 14 години използват Платформата със съгласието на родител или настойник.'
      ]
    },
    {
      title: '3. Безплатна книга',
      body: [
        'Всеки нов профил може да избере една книга-игра безплатно за срок от 1 месец. Безплатната книга е една на човек – създаването на няколко профила, за да се получат повече безплатни книги-игри, не е позволено.'
      ]
    },
    {
      title: '4. Абонаменти и доживотен достъп',
      body: [
        'Месечният и годишният абонамент дават достъп до всички книги-игри и се подновяват автоматично в края на всеки период, докато не бъдат отказани. Доживотният достъп е еднократно плащане за всички настоящи и бъдещи книги-игри.',
        'Цените са в евро и се показват преди плащане. Плащанията се обработват от Stripe; ние не съхраняваме данни за платежни карти.'
      ]
    },
    {
      title: '5. Отказ и връщане на суми',
      body: [
        'Абонаментът може да бъде отказан по всяко време от „Профил“ → „Управлявай плащането“. Достъпът остава до края на вече платения период.',
        'Книгите-игри са цифрово съдържание, което се предоставя веднага. С плащането изрично се съгласяваш доставката да започне незабавно и приемаш, че губиш правото си на отказ в 14-дневен срок след като достъпът е предоставен. Ако имаш технически проблем, свържи се с нас и ще го разгледаме.'
      ]
    },
    {
      title: '6. Права върху съдържанието',
      body: [
        'Текстовете, илюстрациите и игровата механика на книгите-игри са защитени от авторско право. Получаваш лично, непрехвърлимо право да ги използваш за собствени некомерсиални цели. Копирането, разпространението и споделянето на достъпа с други лица не са позволени.'
      ]
    },
    {
      title: '7. Лични данни',
      body: [
        'Обработваме имейла, името ти и информация за покупките, само за да предоставяме услугата. Данните се съхраняват при Supabase (база данни) и Stripe (плащания). Подробности има в Политиката за поверителност (/privacy).',
        'Можеш по всяко време да поискаш достъп, корекция или изтриване на данните си на [имейл за контакт].'
      ]
    },
    {
      title: '8. Отговорност',
      body: [
        'Полагаме усилия Платформата да работи без прекъсване, но не гарантираме това. Не носим отговорност за загуби, причинени от временна недостъпност, освен в случаите, предвидени от закона.'
      ]
    },
    {
      title: '9. Промени',
      body: [
        'Можем да променяме тези условия. За съществени промени ще те уведомим по имейл поне 14 дни предварително.'
      ]
    },
    {
      title: '10. Контакт',
      body: ['Въпроси и жалби: [имейл за контакт]. Приложимо е българското право.']
    }
  ],

  en: [
    {
      title: '1. General',
      body: [
        'These terms govern the use of Game Book Hub (“the Platform”) – an online library of interactive gamebooks provided by [Company name], company ID [number], registered at [address] (“we”).',
        'By creating an account you accept these terms. If you do not agree, do not use the Platform.'
      ]
    },
    {
      title: '2. Account',
      body: [
        'To play, you need an account with a valid email address. You are responsible for keeping your password confidential and for activity on your account.',
        'Users under 14 may use the Platform with the consent of a parent or guardian.'
      ]
    },
    {
      title: '3. Free book',
      body: [
        'Every new account may choose one gamebook for free for 1 month. The free book is limited to one per person – creating several accounts to get more free books is not allowed.'
      ]
    },
    {
      title: '4. Subscriptions and lifetime access',
      body: [
        'The monthly and yearly subscriptions give access to every gamebook and renew automatically at the end of each period until cancelled. Lifetime access is a one-time payment for all current and future gamebooks.',
        'Prices are in euros and are shown before payment. Payments are processed by Stripe; we do not store card details.'
      ]
    },
    {
      title: '5. Cancellation and refunds',
      body: [
        'You can cancel a subscription at any time from “Account” → “Manage billing”. You keep access until the end of the period you have paid for.',
        'Gamebooks are digital content delivered immediately. By paying, you expressly agree to immediate delivery and acknowledge that you lose your 14-day right of withdrawal once access has been provided. If you have a technical problem, contact us and we will look into it.'
      ]
    },
    {
      title: '6. Content rights',
      body: [
        'The texts, illustrations and game mechanics of the books are protected by copyright. You receive a personal, non-transferable right to use them for your own non-commercial purposes. Copying, distributing or sharing access with others is not allowed.'
      ]
    },
    {
      title: '7. Personal data',
      body: [
        'We process your email, name and purchase information only to provide the service. Data is stored with Supabase (database) and Stripe (payments). Details are in the Privacy Policy (/privacy).',
        'You can request access to, correction or deletion of your data at any time at [contact email].'
      ]
    },
    {
      title: '8. Liability',
      body: [
        'We do our best to keep the Platform running without interruption but cannot guarantee it. We are not liable for losses caused by temporary unavailability, except where the law provides otherwise.'
      ]
    },
    {
      title: '9. Changes',
      body: ['We may change these terms. For significant changes we will notify you by email at least 14 days in advance.']
    },
    {
      title: '10. Contact',
      body: ['Questions and complaints: [contact email]. Bulgarian law applies.']
    }
  ]
}
