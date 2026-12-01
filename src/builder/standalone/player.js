// Game Book Studio – самостоятелен плейър („Свали като сайт“).
// Работи без интернет и без инсталиране; двигателят (engine.js) е вграден преди този файл.
/* global start, enter, visibleChoices, choose, rollDice, checkAnswer, back, visibleExtras, shownVars */
;(function () {
  'use strict'
  var STORY = JSON.parse(document.getElementById('story').textContent)
  var META = STORY.__export || {}
  var LANGS = STORY.langs && STORY.langs.length ? STORY.langs : ['bg']
  var MAIN = LANGS[0]
  var KEY = 'gbs:' + (META.id || STORY.title[MAIN] || 'book')
  var app = document.getElementById('app')

  var UI = {
    bg: {
      kicker: 'Книга-игра', by: 'от', chapters: 'глави', parts: 'части', endings: 'открити краища: {n} от {t}',
      begin: 'Започни', again: 'Започни отначало', cont: 'Продължи', next: 'Продължи', back: 'Назад', cover: 'Към корицата',
      roll: 'Хвърли зара', need: 'Нужно е поне {n} на зар с {s} стени.', win: 'Успех!', lose: 'Не стигна…',
      answer: 'Твоят отговор', check: 'Провери', right: 'Вярно!', wrong: 'Грешно…', noWay: 'Оттук няма накъде…',
      end: { good: 'Добър край', neutral: 'Край', bad: 'Лош край' }, chapter: 'Глава {n}', made: 'Създадено с',
      language: 'Език'
    },
    en: {
      kicker: 'Gamebook', by: 'by', chapters: 'chapters', parts: 'parts', endings: 'endings found: {n} of {t}',
      begin: 'Start', again: 'Start over', cont: 'Continue', next: 'Continue', back: 'Back', cover: 'Back to the cover',
      roll: 'Roll the die', need: 'You need at least {n} on a {s}-sided die.', win: 'Success!', lose: 'Not enough…',
      answer: 'Your answer', check: 'Check', right: 'Right!', wrong: 'Wrong…', noWay: 'There is no way on from here…',
      end: { good: 'Good ending', neutral: 'The end', bad: 'Bad ending' }, chapter: 'Chapter {n}', made: 'Made with',
      language: 'Language'
    }
  }
  var TYPE_COLOR = { story: '#8c9cff', dice: '#f5c06b', quiz: '#5fe0b5', ending: '#ff8fa8' }
  var END_COLOR = { good: '#5fe0b5', neutral: '#c9d1ff', bad: '#ff8fa8' }

  // ---------- памет ----------
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch (e) { return null } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { /* частен режим */ } }

  var prefLang = load(KEY + ':lang')
  var nav = (navigator.language || '').slice(0, 2)
  var lang = LANGS.indexOf(prefLang) >= 0 ? prefLang : LANGS.indexOf(nav) >= 0 ? nav : MAIN
  var state = null
  var found = load(KEY + ':endings') || []
  var ui = {} // зар/задача на текущата част

  // ---------- текст ----------
  function t(key, p) {
    var s = (UI[lang] || UI.bg)[key]
    if (typeof s === 'string' && p) s = s.replace(/\{(\w+)\}/g, function (m, k) { return k in p ? p[k] : m })
    return s
  }
  function L(f) {
    if (f == null) return ''
    if (typeof f === 'string') return f
    return f[lang] || f[MAIN] || Object.keys(f).map(function (k) { return f[k] }).filter(Boolean)[0] || ''
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] })
  }
  function md(s) {
    return String(s).split(/\n\s*\n/).map(function (p) { return p.trim() }).filter(Boolean).map(function (p) {
      return '<p>' + esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>') + '</p>'
    }).join('')
  }
  function chapterName(id) {
    var i = STORY.chapters.findIndex(function (c) { return c.id === id })
    var c = STORY.chapters[i]
    return (c && L(c.title).trim()) || t('chapter', { n: i + 1 })
  }
  function chapterColor(id) {
    var c = STORY.chapters.find(function (x) { return x.id === id })
    return (c && c.color) || '#f5c06b'
  }
  var endingIds = Object.keys(STORY.parts).filter(function (id) { return STORY.parts[id].type === 'ending' })

  // ---------- изглед ----------
  function langToggle() {
    if (LANGS.length < 2) return ''
    return '<span class="lang" role="group" aria-label="' + t('language') + '">' + LANGS.map(function (l) {
      return '<button data-lang="' + l + '" aria-pressed="' + (l === lang) + '">' + l.toUpperCase() + '</button>'
    }).join('') + '</span>'
  }

  function renderCover() {
    var saved = load(KEY)
    var canContinue = saved && STORY.parts[saved.part]
    var desc = L(STORY.description)
    app.innerHTML =
      '<section class="intro">' +
        coverHtml() +
        '<div>' +
          '<div class="row"><span class="kicker">' + esc(t('kicker')) + '</span><span class="spacer"></span>' + langToggle() + '</div>' +
          '<h1>' + esc(L(STORY.title)) + '</h1>' +
          (L(STORY.subtitle) ? '<div class="sub">' + esc(L(STORY.subtitle)) + '</div>' : '') +
          (META.author ? '<div class="muted">' + esc(t('by')) + ' ' + esc(META.author) + '</div>' : '') +
          (desc ? '<div class="text" style="font-size:16px;margin:12px 0 0">' + md(desc) + '</div>' : '') +
          '<div class="meta"><span>' + STORY.chapters.length + ' ' + t('chapters') + '</span><span>' + Object.keys(STORY.parts).length + ' ' + t('parts') + '</span>' +
            '<span>' + esc(t('endings', { n: found.length, t: endingIds.length })) + '</span></div>' +
          '<div class="row">' +
            (canContinue ? '<button class="btn btn--gold" data-act="continue">▶ ' + t('cont') + '</button>' : '') +
            '<button class="btn ' + (canContinue ? '' : 'btn--gold') + '" data-act="begin">' + (canContinue ? '↺ ' + t('again') : '▶ ' + t('begin')) + '</button>' +
          '</div>' +
        '</div>' +
      '</section>' + made()
  }

  // корица: своя снимка (с избрана „точка на фокус“) или цветна корица
  function coverHtml() {
    var c = STORY.cover || {}
    var showTitle = !c.image || c.showTitle !== false
    var style = '--accent:' + esc(c.accent || '#6b7bff')
    if (c.image) {
      var f = c.focus || { x: 50, y: 50 }
      style += ';background-image:url(&quot;' + esc(c.image) + '&quot;);background-position:' + Number(f.x) + '% ' + Number(f.y) + '%'
    }
    return '<div class="cover' + (c.image ? ' cover--img' : '') + '" style="' + style + '">' +
      (showTitle ? '<div class="cover__mark">' + esc(t('kicker')) + '</div>' : '') +
      (c.image ? '' : '<div class="cover__orb"></div>') +
      (showTitle ? '<div class="cover__text"><div class="cover__title">' + esc(L(STORY.title)) + '</div>' +
        (L(STORY.subtitle) ? '<div class="cover__sub">' + esc(L(STORY.subtitle)) + '</div>' : '') + '</div>' : '') +
    '</div>'
  }

  // фон зад страниците (по избор на автора)
  function setBackground() {
    var b = STORY.background
    if (!b || !b.image) return
    var el = document.createElement('div')
    el.className = 'bg'
    el.setAttribute('aria-hidden', 'true')
    el.innerHTML = '<div class="bg__img" style="background-image:url(&quot;' + esc(b.image) + '&quot;)' +
      (b.blur ? ';filter:blur(' + Number(b.blur) + 'px)' : '') + '"></div>' +
      '<div class="bg__shade" style="opacity:' + (Number(b.dim != null ? b.dim : 35) / 100) + '"></div>'
    document.body.insertBefore(el, document.body.firstChild)
    document.body.classList.add('has-bg')
  }

  function made() {
    return '<div class="made">' + esc(t('made')) + ' <a href="' + esc(META.site || 'https://game-book-hub.vercel.app') + '" target="_blank" rel="noopener">Game Book Studio</a></div>'
  }

  function renderPart() {
    var p = STORY.parts[state.part]
    var extras = visibleExtras(STORY, state).map(function (x) { return L(x.text) })
    var body = md([L(p.text)].concat(extras).join('\n\n'))
    var html = ''
    if (p.type === 'story') {
      var ch = visibleChoices(STORY, state)
      html = '<div class="choices">' + (ch.length ? ch.map(function (c) {
        return '<button class="choice" data-choice="' + esc(c.id) + '">' + esc(L(c.label) || t('next')) + '</button>'
      }).join('') : '<div class="muted">' + esc(t('noWay')) + '</div>') + '</div>'
    } else if (p.type === 'dice') {
      var r = ui.dice
      html = '<div class="center"><div class="die' + (ui.rolling ? ' rolling' : '') + '">' + (r ? r.roll : ui.face || '?') + '</div>' +
        '<div class="muted">' + esc(t('need', { n: p.dice.need, s: p.dice.sides })) + '</div>' +
        (r ? '<div class="verdict ' + (r.ok ? 'ok' : 'bad') + '">' + esc(r.ok ? t('win') : t('lose')) + '</div><button class="btn btn--gold" data-act="follow">' + t('next') + ' →</button>'
          : '<button class="btn btn--gold" data-act="roll"' + (ui.rolling ? ' disabled' : '') + '>🎲 ' + t('roll') + '</button>') + '</div>'
    } else if (p.type === 'quiz') {
      var q = ui.quiz
      html = '<div class="center">' + (q
        ? '<div class="verdict ' + (q.ok ? 'ok' : 'bad') + '">' + esc(q.ok ? t('right') : t('wrong')) + '</div><button class="btn btn--gold" data-act="follow">' + t('next') + ' →</button>'
        : '<input type="text" id="answer" autocomplete="off" placeholder="' + esc(t('answer')) + '" /><button class="btn btn--gold" data-act="check">' + t('check') + '</button>') + '</div>'
    } else {
      var kind = state.ended || 'neutral'
      html = '<div class="center"><span class="badge" style="--e:' + END_COLOR[kind] + '">' + esc(t('end')[kind]) + '</span>' +
        '<div class="muted">' + esc(t('endings', { n: found.length, t: endingIds.length })) + '</div>' +
        '<div class="row" style="justify-content:center"><button class="btn btn--gold" data-act="begin">↺ ' + t('again') + '</button><button class="btn" data-act="cover">' + t('cover') + '</button></div></div>'
    }
    var vars = shownVars(state.vars).map(function (kv) {
      var v = kv[1]
      return '<span><b>' + esc(kv[0]) + '</b> ' + esc(v === true ? '✓' : v === false ? '✗' : v) + '</span>'
    }).join('')
    app.innerHTML =
      '<section class="page" style="--t:' + TYPE_COLOR[p.type] + '">' +
        '<div class="page__kicker"><span class="dot" style="background:' + esc(chapterColor(p.chapter)) + '"></span>' +
          '<span>' + esc(chapterName(p.chapter)) + '</span><span class="num">№' + p.num + '</span><span class="spacer"></span>' + langToggle() + '</div>' +
        (L(p.title) ? '<h2>' + esc(L(p.title)) + '</h2>' : '') +
        '<div class="text">' + body + '</div>' + html +
        '<div class="foot">' + (state.history.length && !state.ended ? '<button data-act="back">↩ ' + t('back') + '</button>' : '') +
          '<button data-act="cover">' + t('cover') + '</button><span class="spacer"></span><span class="vars">' + vars + '</span></div>' +
      '</section>' + made()
    var input = document.getElementById('answer')
    if (input) {
      input.focus()
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') act('check') })
    }
  }

  function render() {
    document.documentElement.lang = lang
    if (state) renderPart()
    else renderCover()
  }

  // ---------- ход ----------
  function go(s) {
    state = s
    ui = {}
    save(KEY, state)
    if (state.ended && found.indexOf(state.part) < 0) {
      found.push(state.part)
      save(KEY + ':endings', found)
    }
    render()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function act(name) {
    var p = state && STORY.parts[state.part]
    if (name === 'begin') return go(start(STORY))
    if (name === 'continue') { state = load(KEY); ui = {}; return render() }
    if (name === 'cover') { state = null; return render() }
    if (name === 'back') return go(back(STORY, state))
    if (name === 'roll' && p && p.type === 'dice') {
      ui.rolling = true
      var n = 0
      var sides = Number(p.dice.sides) || 6
      var tick = setInterval(function () {
        ui.face = 1 + Math.floor(Math.random() * sides)
        render()
        if (++n >= 10) {
          clearInterval(tick)
          ui.rolling = false
          ui.dice = rollDice(STORY, state)
          render()
        }
      }, 70)
      return
    }
    if (name === 'check' && p && p.type === 'quiz') {
      var v = (document.getElementById('answer') || {}).value || ''
      if (!v.trim()) return
      ui.quiz = checkAnswer(STORY, state, v)
      return render()
    }
    if (name === 'follow') {
      var to = (ui.dice || ui.quiz || {}).to
      if (to && STORY.parts[to]) go(enter(STORY, state, to))
    }
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest('button')
    if (!b) return
    if (b.dataset.lang) {
      lang = b.dataset.lang
      save(KEY + ':lang', lang)
      return render()
    }
    if (b.dataset.choice) return go(choose(STORY, state, b.dataset.choice))
    if (b.dataset.act) act(b.dataset.act)
  })

  setBackground()
  render()
})()
