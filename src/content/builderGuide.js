// Ръководство за Game Book Studio (страница /studio/guide).
// Снимките са в public/guide/<език>/*.webp. Номерата в „callouts“ отговарят на
// жълтите кръгчета върху всяка снимка – редът е важен.
// Снимките се правят наново със scratch/guide_shots.py (Playwright).

export const GUIDE_UPDATED = '2026-11-30'

export const GUIDE = {
  bg: {
    kicker: 'Game Book Studio · Ръководство',
    title: 'Как се прави книга-игра',
    lead: 'Стъпка по стъпка – от празна страница до книга-игра, която може да се изиграе докрай. Всяка снимка има номерирани обозначения, а под нея пише какво означава всеки номер.',
    toBuilder: 'Към Studio-то',
    startReading: 'Започни отначало',
    toc: 'Съдържание',
    updated: 'Обновено',
    minutes: 'около 10 минути четене',
    legend: 'Какво виждаш',
    steps: 'Как става',
    tip: 'Съвет',
    note: 'Важно',
    zoom: 'Увеличи снимката',
    close: 'Затвори',
    flowTitle: 'Целият път за 5 стъпки',
    flow: [
      { icon: 'sym_r_add_circle', t: 'Създай', d: 'Нова книга-игра с готов малък пример.' },
      { icon: 'sym_r_edit_note', t: 'Пиши', d: 'Текст на всяка част – на един или два езика.' },
      { icon: 'sym_r_call_split', t: 'Свържи', d: 'Избори, зар и задачи водят към други части.' },
      { icon: 'sym_r_fact_check', t: 'Провери', d: 'Бутонът с проблемите показва какво липсва.' },
      { icon: 'sym_r_play_circle', t: 'Играй', d: 'Изиграй я като читател, после поправи.' }
    ],
    schemaTitle: 'Как е устроена една книга-игра',
    schema: {
      book: 'Книга-игра',
      bookSub: 'заглавие · корица · езици · променливи',
      chapter: 'Глава',
      part: 'Част',
      choice: 'избор',
      ending: 'край',
      caption: 'Книгата има глави. Всяка глава има номерирани части (№). Частите са свързани със стрелки – изборите на читателя. Номерата са общи за цялата книга, а не за главата.'
    },
    typesTitle: 'Четирите вида части',
    types: [
      { key: 'story', t: 'Разказ', d: 'Текст и избори. Всеки избор е бутон, който води към друга част.', exits: ['избор 1', 'избор 2', '…'] },
      { key: 'dice', t: 'Зар', d: 'Читателят хвърля зар. Успехът води на едно място, неуспехът – на друго.', exits: ['успех', 'неуспех'] },
      { key: 'quiz', t: 'Задача', d: 'Въпрос с отговор. Верният и грешният отговор водят на различни места.', exits: ['вярно', 'грешно'] },
      { key: 'ending', t: 'Край', d: 'Историята свършва тук – добре, обикновено или зле. Читателят събира краищата.', exits: [] }
    ],
    sections: [
      {
        id: 'start',
        icon: 'sym_r_rocket_launch',
        title: 'Започни нова книга-игра',
        intro: 'Studio-то е в менюто на профила ти (горе вдясно) → „Game Book Studio“. Засега е достъпен само за администратори.',
        figures: [
          { img: '01-empty', caption: 'Когато още нямаш книги-игри', callouts: ['„Нова книга-игра“ – създава книга с малък пример („Старият фар“), който после сменяш.'] },
          { img: '02-list', caption: 'Списъкът с твоите книги-игри', callouts: ['Книгата-игра с корицата и датата на последната промяна.', '„Редактирай“ – отваря редактора.', 'Играй – отваря книгата като читател. До него са „Направи копие“ и „Изтрий“.'] }
        ],
        steps: ['Натисни „Нова книга-игра“.', 'Отваря се редакторът с пример: 2 глави и 5 части.', 'Разгледай примера – най-бързо се учи, като го смениш.'],
        tip: 'Всичко се запазва само, около секунда след като спреш да пишеш. Ctrl+S (⌘S на Mac) запазва веднага.'
      },
      {
        id: 'editor',
        icon: 'sym_r_dashboard',
        title: 'Редакторът с един поглед',
        intro: 'Вляво е картата на книгата, вдясно – панел с четири раздела. Горе е лентата с инструменти.',
        figures: [
          {
            img: '03-editor',
            caption: 'Редакторът',
            callouts: [
              'Заглавието на книгата и дали всичко е запазено („Запазено“ / „Има промени“).',
              'Колко глави, части и края има книгата. Клик – отваря раздел „Глави“.',
              '„+ Част“ – нова част в избраната глава.',
              '„Подреди“ – подрежда картата сама: всяка глава е блок, частите ѝ – отгоре надолу.',
              'Проблеми: зелена отметка = всичко е наред; число = колко неща да оправиш.',
              '„Играй“ – отваря книгата в нов раздел на браузъра.',
              'Картата: глави (цветни блокове), части (кутийки) и избори (стрелки).',
              'Разделите: Книга · Глави · Част · AI.'
            ]
          }
        ],
        tip: 'На телефон картата е отгоре, а панелът – под нея. За писане най-удобно е на компютър.'
      },
      {
        id: 'map',
        icon: 'sym_r_account_tree',
        title: 'Картата',
        intro: 'Картата показва цялата книга като схема. Влачи празното място, за да се движиш; колелцето на мишката (или два пръста) увеличава.',
        figures: [
          {
            img: '04-map',
            caption: 'Глави, части и стрелки',
            callouts: [
              'Глава: име, брой части и кои номера съдържа („3 части · №1–3“).',
              'Номерът на частта (№1). Читателят вижда номера, докато чете.',
              '„Начало“ – оттук започва книгата.',
              'Точката долу: издърпай я, за да направиш нов избор.',
              'Стрелка с текста на избора. Цветът ѝ показва вида на изхода.',
              'Друга глава – свой цвят и свой блок.'
            ]
          }
        ],
        steps: ['Клик върху част – отваря я вдясно.', 'Двоен клик в празно място – нова част в главата, в чийто блок е мястото.', 'Клик върху стрелка + Delete – маха избора.'],
        tip: 'Иконка ⚠ или ⓘ върху част значи, че нещо липсва в нея. Иконка 文A – липсва превод.'
      },
      {
        id: 'part',
        icon: 'sym_r_edit_note',
        title: 'Напиши една част',
        intro: 'Частта е една „страница“ от книгата-игра. Клик върху нея на картата отваря раздел „Част“.',
        figures: [
          {
            img: '05-part',
            caption: 'Раздел „Част“',
            callouts: [
              '№ – номерът на частта. Можеш да го смениш на ръка.',
              'Глава – в коя глава е частта.',
              'Заглавие (по желание) – вижда се на картата и в книгата.',
              'Вид на частта: Разказ, Зар, Задача или Край.',
              'Текстът. **удебелено**, *курсив*, празен ред = нов абзац.',
              'Избор: текстът на бутона, който читателят натиска.',
              '„Води към“ – към коя част води изборът. Може и „Нова част“.',
              '„Добави избор“ – още един бутон.',
              '„Играй оттук“ (проба от тази част), „Копие“ и „Изтрий“.'
            ]
          }
        ],
        steps: ['Напиши текста.', 'Добави избори и избери накъде води всеки.', 'Ако изборът води към част, която още я няма – избери „Нова част“ в „Води към“.'],
        note: 'Част от вид „Разказ“ без нито един избор е задънена улица. Направи я „Край“ или добави избор.'
      },
      {
        id: 'types',
        icon: 'sym_r_casino',
        title: 'Зар, задача и край',
        intro: 'Смени вида на частта от бутоните „Разказ · Зар · Задача · Край“. Изходите се сменят според вида.',
        schema: 'types',
        figures: [
          {
            img: '07-dice',
            caption: 'Зар',
            callouts: ['Видът „Зар“.', 'Колко стени има зарът (6 е обикновеният).', 'Успех при поне – напр. 4 значи 4, 5 или 6.', 'Шансът за успех се смята сам.', 'Накъде води успехът. Под него е неуспехът.']
          },
          {
            img: '08-quiz',
            caption: 'Задача и промени при влизане',
            callouts: [
              'При задача текстът е въпросът.',
              'Верният отговор. Няколко верни – раздели ги с „;“, напр. „12; дванайсет“.',
              'Накъде води верният отговор. Под него е грешният.',
              'Промени при влизане – напр. „точки + 1“, когато читателят стигне тук.'
            ]
          }
        ],
        tip: 'Отговорите не зависят от главни/малки букви и излишни интервали. Приемат се отговорите и на двата езика на книгата.'
      },
      {
        id: 'connect',
        icon: 'sym_r_call_split',
        title: 'Свържи частите',
        intro: 'Най-бързият начин да пишеш е направо върху картата.',
        figures: [
          { img: '09-connect', caption: 'Издърпай от точката', callouts: ['Хвани точката под частта и я издърпай.'] },
          { img: '10-branched', caption: 'Пусни в празно място → нова част', callouts: ['Новата част – вече свързана с избор.', 'Пиши текста ѝ веднага.'] }
        ],
        steps: [
          'Издърпай точката до друга част → нов избор към нея.',
          'Издърпай точката в празно място → нова част + избор към нея.',
          'Напиши текста на бутона в раздел „Част“ на първата част.'
        ],
        tip: 'При Зар и Задача първата стрелка става „Успех“/„Вярно“, втората – „Неуспех“/„Грешно“.'
      },
      {
        id: 'chapters',
        icon: 'sym_r_bookmarks',
        title: 'Глави и номера',
        intro: 'Раздел „Глави“ показва колко глави и части има книгата и кои части (№) са във всяка глава.',
        figures: [
          {
            img: '11-chapters',
            caption: 'Раздел „Глави“',
            callouts: [
              'Общо: глави, части, стрелки (избори) и края.',
              'Цвят на главата – клик за друг.',
              'Поредният номер на главата.',
              'Покажи само тази глава на картата (останалото избледнява).',
              'Стрелки ↑ ↓ – смени реда на главите.',
              'Изтрий главата – частите ѝ отиват в съседната.',
              'Име на главата.',
              'Колко части има главата и кои номера – „4 части · №1–3, 6“.',
              'Частите на главата. Клик – отваря частта. „+ Част“ – нова в тази глава.',
              '„Нова глава“.',
              '„Преномерирай“ – номерира частите наново 1, 2, 3… по реда на главите.'
            ]
          },
          { img: '12-move', caption: 'Премести част в друга глава', callouts: ['Блокът на главата светва – пусни частта вътре.'] },
          { img: '13-focus', caption: 'Само една глава', callouts: ['Показва се само избраната глава. „Покажи всички“ връща всичко.', 'Същият бутон в картата на главата.'] }
        ],
        steps: ['„Нова глава“ → напиши името ѝ.', 'Добави части с „+ Част“ в картата на главата.', 'Част се мести в друга глава с влачене на картата или от полето „Глава“ в раздел „Част“.', 'Накрая натисни „Преномерирай“, за да са номерата подред.'],
        note: 'Преномерирането сменя само номерата. Изборите и стрелките остават същите.'
      },
      {
        id: 'languages',
        icon: 'sym_r_translate',
        title: 'Книга-игра на два езика',
        intro: 'Всеки текст може да има български и английски вариант. Читателят избира езика, докато чете.',
        figures: [
          {
            img: '14-languages',
            caption: 'Раздел „Книга“ → Езици',
            callouts: ['Включи втория език.', 'Основният език – ако липсва превод, читателят вижда него.', 'Колко от текстовете са преведени.', 'Горе превключваш на кой език пишеш сега.']
          },
          {
            img: '15-translate',
            caption: 'Липсващ превод',
            callouts: ['Пишеш на втория език. Синята точка значи, че има непреведени части.', 'Празното поле е с пунктир.', 'Под него е текстът на основния език и „Копирай“ – за начало на превода.', 'Липсващите преводи са и в списъка с проблеми.']
          }
        ],
        steps: ['Раздел „Книга“ → отметни втория език.', 'Превключи езика горе (BG / EN).', 'Мини през частите – полетата с пунктир чакат превод.'],
        tip: 'Пиши цялата история на един език, а превеждай накрая. Липсващ превод не спира играта – показва се основният текст.'
      },
      {
        id: 'book',
        icon: 'sym_r_menu_book',
        title: 'Корица, начало и променливи',
        intro: 'Раздел „Книга“ съдържа настройките на цялата книга-игра.',
        figures: [
          {
            img: '16-vars',
            caption: 'Раздел „Книга“',
            callouts: ['Корица: илюстрация и цвят.', 'Заглавие (и подзаглавие, описание) – на всеки език.', 'Началната част.', 'Променливи: точки, предмети, кураж… с начална стойност.']
          },
          { img: '06-condition', caption: 'Избор с условие', callouts: ['Изборът се вижда само ако условието е вярно – тук „точки ≥ 1“.'] }
        ],
        steps: ['Добави променлива, напр. „точки = 0“ или „фенер = false“.', 'В част → „Промени при влизане“ → „точки + 1“ или „фенер = true“.', 'В избор → ⋮ → „Само ако…“ → „точки ≥ 1“.'],
        tip: 'Така правиш тайни пътища: вратата се отваря само ако читателят е намерил ключа по-рано.'
      },
      {
        id: 'check',
        icon: 'sym_r_fact_check',
        title: 'Провери книгата',
        intro: 'Studio-то сам търси грешки, докато пишеш.',
        figures: [{ img: '17-problems', caption: 'Какво да оправиш', callouts: ['Бутонът с проблемите – числото е колко са.', 'Списъкът: клик върху ред отваря частта с проблема.'] }],
        legendLevels: [
          { icon: 'sym_r_error', cls: 'text-negative', t: 'Грешка – книгата не може да се изиграе докрай (избор без посока, няма край, задача без отговор…).' },
          { icon: 'sym_r_warning', cls: 'text-warning', t: 'Предупреждение – вероятно е пропуск (празен текст, част, до която не се стига…).' },
          { icon: 'sym_r_translate', cls: 'text-info', t: 'Превод – текстът липсва на някой от езиците.' }
        ]
      },
      {
        id: 'play',
        icon: 'sym_r_play_circle',
        title: 'Изиграй я',
        intro: '„Играй“ отваря книгата така, както ще я вижда читателят. „Играй оттук“ в една част пуска проба от нея.',
        figures: [
          { img: '19-read-intro', caption: 'Корицата', callouts: ['Корицата и броят глави, части и краища.', 'Езикът на книгата.', '„Започни отначало“ (и „Продължи“, ако вече си играл).'] },
          { img: '20-read-part', caption: 'Една част', callouts: ['Главата и номерът на частта.', 'Смяна на езика по всяко време.', 'Изборите.', 'Променливите (напр. точки).'] }
        ],
        note: 'Пробата от „Играй оттук“ не запазва прогреса. Обикновената игра пази докъде си стигнал и кои краища си открил.'
      },
      {
        id: 'publish',
        icon: 'sym_r_publish',
        title: 'Публикувай и свали',
        intro: 'Бутонът „Публикувай“ (в редактора и в списъка) отваря прозорец с два раздела: „Публикувай“ и „Свали“.',
        figures: [],
        steps: [
          'Избери кой може да чете: „Само аз“ (чернова), „С линк“ (всеки с профил, който има линка) или „В Библиотеката“ (всички – след одобрение).',
          'Натисни „Публикувай“ и копирай линка. Читателите винаги виждат публикуваното копие.',
          'След промени в редактора натисни „Публикувай промените“ – дотогава читателите виждат старата версия.',
          'В „Читатели“ виждаш колко души играят и до кои краища стигат (без имена).',
          '„Свали“ → „Сайт (.html)“: един файл, който се отваря с двоен клик и работи без интернет.',
          '„Свали“ → „Печат / PDF“: класическа хартиена книга-игра – избери A4/A5 и „Запази като PDF“.',
          '„Свали“ → „JSON“: резервно копие, което се внася обратно с „Внеси → От файл“.'
        ],
        tip: 'При печат „Разбъркай номерата“ прави книгата като истинските книги-игри – следващата част не е на следващата страница.'
      },
      {
        id: 'ai',
        icon: 'sym_r_auto_awesome',
        title: 'AI помощник (скоро)',
        intro: 'Още сега можеш да пишеш и пазиш промптове. Изпълнението ще се отключи скоро – дотогава копирай готовия промпт.',
        figures: [
          {
            img: '18-ai',
            caption: 'Раздел „AI“',
            callouts: [
              'Заключено засега – „Скоро“.',
              'Готови шаблони: нови избори, напиши частта, корекция, превод, задача, преглед.',
              'Промптът. [Полетата] в квадратни скоби се попълват от книгата.',
              'Вмъкни поле: книга, глава, част или език.',
              'Запази промпта в книгата, за да го ползваш пак.',
              'За коя глава и част е промптът.',
              'Готовият промпт – с истинските текстове от книгата.',
              '„Изпълни“ – заключен, докато AI не бъде включен.'
            ]
          }
        ]
      },
      {
        id: 'mobile',
        icon: 'sym_r_smartphone',
        title: 'На телефон',
        intro: 'Редакторът работи и на телефон: картата е отгоре, разделите – под нея. Бутоните горе са само с иконки.',
        figures: [{ img: '21-mobile', caption: 'Редакторът на телефон', callouts: [], narrow: true }]
      }
    ],
    shortcutsTitle: 'Бързи клавиши',
    shortcuts: [
      { k: 'Ctrl / ⌘ + S', d: 'Запази веднага' },
      { k: 'Esc', d: 'Затвори избраната част' },
      { k: 'Delete', d: 'Махни избрана стрелка (избор)' },
      { k: 'Двоен клик', d: 'Нова част в празно място' }
    ],
    faqTitle: 'Чести въпроси',
    faq: [
      { q: 'Колко части и глави мога да имам?', a: 'До 400 части и 40 глави в една книга-игра, до 50 книги-игри на човек.' },
      { q: 'Изтрих част по грешка. Мога ли да я върна?', a: 'Да – натисни ↶ „Отмени“ в лентата горе или Ctrl+Z (⌘+Z на Mac). ↷ „Върни“ (Ctrl+Shift+Z) я връща отново. Историята пази последните 60 промени, докато редакторът е отворен.' },
      { q: 'Защо номерата не са подред?', a: 'Нова част получава следващия свободен номер. Натисни „Преномерирай“ в раздел „Глави“.' },
      { q: 'Читателите виждат ли книгата ми?', a: 'Още не – засега книгите-игри от Studio-то са видими само за теб. Публикуването идва в следваща стъпка.' },
      { q: 'Картата се разхвърля.', a: 'Натисни „Подреди“ – всяка глава става отделен блок, частите – отгоре надолу.' }
    ]
  },

  en: {
    kicker: 'Game Book Studio · Guide',
    title: 'How to make a gamebook',
    lead: 'Step by step – from a blank page to a gamebook that can be played to the end. Every picture has numbered markers, and the list below it explains each number.',
    toBuilder: 'Open the Studio',
    startReading: 'Start from the top',
    toc: 'Contents',
    updated: 'Updated',
    minutes: 'about 10 minutes to read',
    legend: 'What you see',
    steps: 'How to do it',
    tip: 'Tip',
    note: 'Important',
    zoom: 'Enlarge the picture',
    close: 'Close',
    flowTitle: 'The whole path in 5 steps',
    flow: [
      { icon: 'sym_r_add_circle', t: 'Create', d: 'A new gamebook with a small ready-made example.' },
      { icon: 'sym_r_edit_note', t: 'Write', d: 'The text of each part – in one or two languages.' },
      { icon: 'sym_r_call_split', t: 'Connect', d: 'Choices, dice and puzzles lead to other parts.' },
      { icon: 'sym_r_fact_check', t: 'Check', d: 'The problems button shows what is missing.' },
      { icon: 'sym_r_play_circle', t: 'Play', d: 'Play it as a reader, then fix what you find.' }
    ],
    schemaTitle: 'How a gamebook is built',
    schema: {
      book: 'Gamebook',
      bookSub: 'title · cover · languages · variables',
      chapter: 'Chapter',
      part: 'Part',
      choice: 'choice',
      ending: 'ending',
      caption: 'A book has chapters. Each chapter has numbered parts (№). Parts are connected by arrows – the reader’s choices. Numbers are shared by the whole book, not per chapter.'
    },
    typesTitle: 'The four kinds of parts',
    types: [
      { key: 'story', t: 'Story', d: 'Text and choices. Each choice is a button that leads to another part.', exits: ['choice 1', 'choice 2', '…'] },
      { key: 'dice', t: 'Dice', d: 'The reader rolls a die. Success leads one way, failure another.', exits: ['success', 'failure'] },
      { key: 'quiz', t: 'Puzzle', d: 'A question with an answer. Right and wrong answers lead to different places.', exits: ['right', 'wrong'] },
      { key: 'ending', t: 'Ending', d: 'The story ends here – well, ordinarily or badly. Readers collect the endings.', exits: [] }
    ],
    sections: [
      {
        id: 'start',
        icon: 'sym_r_rocket_launch',
        title: 'Start a new gamebook',
        intro: 'The Studio is in your account menu (top right) → “Game Book Studio”. For now only admins can use it.',
        figures: [
          { img: '01-empty', caption: 'When you have no gamebooks yet', callouts: ['“New gamebook” – creates a book with a small example (“The old lighthouse”) that you then change.'] },
          { img: '02-list', caption: 'The list of your gamebooks', callouts: ['The gamebook with its cover and when it was last changed.', '“Edit” – opens the editor.', 'Play – opens the book as a reader. Next to it are “Make a copy” and “Delete”.'] }
        ],
        steps: ['Press “New gamebook”.', 'The editor opens with an example: 2 chapters and 5 parts.', 'Look around – changing the example is the fastest way to learn.'],
        tip: 'Everything saves by itself about a second after you stop typing. Ctrl+S (⌘S on Mac) saves at once.'
      },
      {
        id: 'editor',
        icon: 'sym_r_dashboard',
        title: 'The editor at a glance',
        intro: 'The map of the book is on the left, a panel with four tabs on the right, and the toolbar on top.',
        figures: [
          {
            img: '03-editor',
            caption: 'The editor',
            callouts: [
              'The book title and whether everything is saved (“Saved” / “Unsaved changes”).',
              'How many chapters, parts and endings the book has. Click – opens the “Chapters” tab.',
              '“+ Part” – a new part in the selected chapter.',
              '“Arrange” – tidies the map: each chapter is a block, its parts go from top to bottom.',
              'Problems: green tick = all good; a number = how many things to fix.',
              '“Play” – opens the book in a new browser tab.',
              'The map: chapters (coloured blocks), parts (boxes) and choices (arrows).',
              'The tabs: Book · Chapters · Part · AI.'
            ]
          }
        ],
        tip: 'On a phone the map is on top and the panel below it. Writing is easiest on a computer.'
      },
      {
        id: 'map',
        icon: 'sym_r_account_tree',
        title: 'The map',
        intro: 'The map shows the whole book as a diagram. Drag empty space to move around; the mouse wheel (or two fingers) zooms.',
        figures: [
          {
            img: '04-map',
            caption: 'Chapters, parts and arrows',
            callouts: [
              'A chapter: name, number of parts and which numbers it holds (“3 parts · №1–3”).',
              'The part number (№1). Readers see it while reading.',
              '“Start” – the book begins here.',
              'The dot at the bottom: drag it to make a new choice.',
              'An arrow with the choice text. Its colour shows the kind of exit.',
              'Another chapter – its own colour and block.'
            ]
          }
        ],
        steps: ['Click a part – it opens on the right.', 'Double-click empty space – a new part in the chapter whose block you clicked.', 'Click an arrow + Delete – removes the choice.'],
        tip: 'A ⚠ or ⓘ icon on a part means something is missing. A 文A icon means a missing translation.'
      },
      {
        id: 'part',
        icon: 'sym_r_edit_note',
        title: 'Write a part',
        intro: 'A part is one “page” of the gamebook. Clicking it on the map opens the “Part” tab.',
        figures: [
          {
            img: '05-part',
            caption: 'The “Part” tab',
            callouts: [
              '№ – the part number. You can change it by hand.',
              'Chapter – which chapter the part is in.',
              'Title (optional) – shown on the map and in the book.',
              'Kind of part: Story, Dice, Puzzle or Ending.',
              'The text. **bold**, *italic*, empty line = new paragraph.',
              'A choice: the text of the button the reader presses.',
              '“Leads to” – which part the choice leads to. Can also be “New part”.',
              '“Add a choice” – one more button.',
              '“Play from here” (test from this part), “Copy” and “Delete”.'
            ]
          }
        ],
        steps: ['Write the text.', 'Add choices and pick where each one leads.', 'If a choice leads to a part that does not exist yet, pick “New part” in “Leads to”.'],
        note: 'A “Story” part without any choice is a dead end. Make it an “Ending” or add a choice.'
      },
      {
        id: 'types',
        icon: 'sym_r_casino',
        title: 'Dice, puzzles and endings',
        intro: 'Change the kind of part with the “Story · Dice · Puzzle · Ending” buttons. The exits change with the kind.',
        schema: 'types',
        figures: [
          {
            img: '07-dice',
            caption: 'Dice',
            callouts: ['The “Dice” kind.', 'How many sides the die has (6 is the usual one).', 'Success at least – e.g. 4 means 4, 5 or 6.', 'The chance of success is worked out for you.', 'Where success leads. Failure is below it.']
          },
          {
            img: '08-quiz',
            caption: 'Puzzle and changes on entering',
            callouts: [
              'For a puzzle the text is the question.',
              'The right answer. Several right answers – separate them with “;”, e.g. “12; twelve”.',
              'Where the right answer leads. The wrong one is below it.',
              'Changes on entering – e.g. “points + 1” when the reader gets here.'
            ]
          }
        ],
        tip: 'Answers ignore capital letters and extra spaces. Answers in both languages of the book are accepted.'
      },
      {
        id: 'connect',
        icon: 'sym_r_call_split',
        title: 'Connect the parts',
        intro: 'The fastest way to write is right on the map.',
        figures: [
          { img: '09-connect', caption: 'Drag from the dot', callouts: ['Grab the dot under the part and drag it.'] },
          { img: '10-branched', caption: 'Drop on empty space → new part', callouts: ['The new part – already connected by a choice.', 'Write its text right away.'] }
        ],
        steps: ['Drag the dot to another part → a new choice leading to it.', 'Drag the dot to empty space → a new part + a choice leading to it.', 'Write the button text in the “Part” tab of the first part.'],
        tip: 'For Dice and Puzzle parts the first arrow becomes “Success”/“Right”, the second “Failure”/“Wrong”.'
      },
      {
        id: 'chapters',
        icon: 'sym_r_bookmarks',
        title: 'Chapters and numbers',
        intro: 'The “Chapters” tab shows how many chapters and parts the book has and which parts (№) are in each chapter.',
        figures: [
          {
            img: '11-chapters',
            caption: 'The “Chapters” tab',
            callouts: [
              'Totals: chapters, parts, arrows (choices) and endings.',
              'Chapter colour – click for another.',
              'The chapter’s position number.',
              'Show only this chapter on the map (the rest fades).',
              'Arrows ↑ ↓ – change the order of the chapters.',
              'Delete the chapter – its parts move to the neighbouring one.',
              'Chapter name.',
              'How many parts the chapter has and which numbers – “4 parts · №1–3, 6”.',
              'The chapter’s parts. Click – opens the part. “+ Part” – a new one in this chapter.',
              '“New chapter”.',
              '“Renumber” – numbers the parts again 1, 2, 3… in chapter order.'
            ]
          },
          { img: '12-move', caption: 'Move a part to another chapter', callouts: ['The chapter block lights up – drop the part inside.'] },
          { img: '13-focus', caption: 'Only one chapter', callouts: ['Only the selected chapter is shown. “Show all” brings everything back.', 'The same button on the chapter card.'] }
        ],
        steps: ['“New chapter” → type its name.', 'Add parts with “+ Part” on the chapter card.', 'Move a part to another chapter by dragging it on the map, or with the “Chapter” field in the “Part” tab.', 'At the end press “Renumber” so the numbers are in order.'],
        note: 'Renumbering changes only the numbers. Choices and arrows stay the same.'
      },
      {
        id: 'languages',
        icon: 'sym_r_translate',
        title: 'A gamebook in two languages',
        intro: 'Every text can have an English and a Bulgarian version. Readers pick the language while they read.',
        figures: [
          {
            img: '14-languages',
            caption: '“Book” tab → Languages',
            callouts: ['Turn on the second language.', 'The main language – if a translation is missing, readers see it.', 'How much of the text is translated.', 'At the top you switch which language you are writing in.']
          },
          {
            img: '15-translate',
            caption: 'Missing translation',
            callouts: ['You are writing in the second language. The blue dot means some parts are not translated.', 'The empty field has a dashed border.', 'Below it is the main-language text and “Copy” – a start for the translation.', 'Missing translations are also in the problems list.']
          }
        ],
        steps: ['“Book” tab → tick the second language.', 'Switch the language at the top (BG / EN).', 'Go through the parts – dashed fields are waiting for a translation.'],
        tip: 'Write the whole story in one language and translate at the end. A missing translation does not stop the game – the main text is shown.'
      },
      {
        id: 'book',
        icon: 'sym_r_menu_book',
        title: 'Cover, start and variables',
        intro: 'The “Book” tab holds the settings of the whole gamebook.',
        figures: [
          {
            img: '16-vars',
            caption: 'The “Book” tab',
            callouts: ['Cover: illustration and colour.', 'Title (and subtitle, description) – in every language.', 'The starting part.', 'Variables: points, items, courage… with a starting value.']
          },
          { img: '06-condition', caption: 'A choice with a condition', callouts: ['The choice is shown only if the condition is true – here “points ≥ 1”.'] }
        ],
        steps: ['Add a variable, e.g. “points = 0” or “lantern = false”.', 'In a part → “Changes on entering” → “points + 1” or “lantern = true”.', 'In a choice → ⋮ → “Only if…” → “points ≥ 1”.'],
        tip: 'This is how you make secret paths: the door opens only if the reader found the key earlier.'
      },
      {
        id: 'check',
        icon: 'sym_r_fact_check',
        title: 'Check the book',
        intro: 'The Studio looks for mistakes while you write.',
        figures: [{ img: '17-problems', caption: 'What to fix', callouts: ['The problems button – the number is how many there are.', 'The list: click a row to open the part with the problem.'] }],
        legendLevels: [
          { icon: 'sym_r_error', cls: 'text-negative', t: 'Error – the book cannot be played to the end (a choice leading nowhere, no ending, a puzzle without an answer…).' },
          { icon: 'sym_r_warning', cls: 'text-warning', t: 'Warning – probably something was forgotten (empty text, a part nobody can reach…).' },
          { icon: 'sym_r_translate', cls: 'text-info', t: 'Translation – the text is missing in one of the languages.' }
        ]
      },
      {
        id: 'play',
        icon: 'sym_r_play_circle',
        title: 'Play it',
        intro: '“Play” opens the book the way a reader will see it. “Play from here” in a part starts a test from that part.',
        figures: [
          { img: '19-read-intro', caption: 'The cover', callouts: ['The cover and the number of chapters, parts and endings.', 'The book language.', '“Start over” (and “Continue” if you have played before).'] },
          { img: '20-read-part', caption: 'One part', callouts: ['The chapter and the part number.', 'Switch the language at any time.', 'The choices.', 'The variables (e.g. points).'] }
        ],
        note: 'A test from “Play from here” does not save progress. A normal game remembers where you are and which endings you found.'
      },
      {
        id: 'publish',
        icon: 'sym_r_publish',
        title: 'Publish and download',
        intro: 'The “Publish” button (in the editor and in the list) opens a window with two tabs: “Publish” and “Download”.',
        figures: [],
        steps: [
          'Choose who can read: “Only me” (draft), “With a link” (anyone with an account who has the link) or “In the Library” (everyone – after approval).',
          'Press “Publish” and copy the link. Readers always see the published copy.',
          'After changes in the editor press “Publish the changes” – until then readers see the old version.',
          'In “Readers” you see how many people play and which endings they reach (no names).',
          '“Download” → “Website (.html)”: one file that opens with a double-click and works offline.',
          '“Download” → “Print / PDF”: a classic paper gamebook – choose A4/A5 and “Save as PDF”.',
          '“Download” → “JSON”: a backup you import back with “Import → From a file”.'
        ],
        tip: 'When printing, “Shuffle the numbers” makes it like real gamebooks – the next part is not on the next page.'
      },
      {
        id: 'ai',
        icon: 'sym_r_auto_awesome',
        title: 'AI assistant (soon)',
        intro: 'You can already write and save prompts. Running them will be unlocked soon – until then, copy the finished prompt.',
        figures: [
          {
            img: '18-ai',
            caption: 'The “AI” tab',
            callouts: [
              'Locked for now – “Soon”.',
              'Ready templates: new choices, write the part, proofread, translate, puzzle, review.',
              'The prompt. [Fields] in square brackets are filled in from the book.',
              'Insert a field: book, chapter, part or language.',
              'Save the prompt in the book to use it again.',
              'Which chapter and part the prompt is about.',
              'The finished prompt – with the real texts from the book.',
              '“Run” – locked until AI is switched on.'
            ]
          }
        ]
      },
      {
        id: 'mobile',
        icon: 'sym_r_smartphone',
        title: 'On a phone',
        intro: 'The editor also works on a phone: the map is on top, the tabs below it. The top buttons show only icons.',
        figures: [{ img: '21-mobile', caption: 'The editor on a phone', callouts: [], narrow: true }]
      }
    ],
    shortcutsTitle: 'Shortcuts',
    shortcuts: [
      { k: 'Ctrl / ⌘ + S', d: 'Save now' },
      { k: 'Esc', d: 'Close the selected part' },
      { k: 'Delete', d: 'Remove the selected arrow (choice)' },
      { k: 'Double-click', d: 'New part on empty space' }
    ],
    faqTitle: 'Frequent questions',
    faq: [
      { q: 'How many parts and chapters can I have?', a: 'Up to 400 parts and 40 chapters in one gamebook, up to 50 gamebooks per person.' },
      { q: 'I deleted a part by mistake. Can I get it back?', a: 'Yes – press ↶ “Undo” in the top bar or Ctrl+Z (⌘+Z on a Mac). ↷ “Redo” (Ctrl+Shift+Z) brings it back again. The history keeps the last 60 changes while the editor is open.' },
      { q: 'Why are the numbers not in order?', a: 'A new part gets the next free number. Press “Renumber” in the “Chapters” tab.' },
      { q: 'Can readers see my book?', a: 'Not yet – for now Studio gamebooks are visible only to you. Publishing comes in a later step.' },
      { q: 'The map is messy.', a: 'Press “Arrange” – each chapter becomes its own block, its parts go from top to bottom.' }
    ]
  }
}
