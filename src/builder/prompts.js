// =====================================================================
// AI промптове за Game Book Studio – попълване на [полета] от книгата
//
// Полета (пишат се в промпта като [име]):
//   [book.title] [book.description] [book.outline]
//   [chapter.title] [chapter.parts]
//   [part.num] [part.title] [part.text] [part.original] [part.choices] [part.incoming]
//   [lang] [main]
// =====================================================================
import { chapterName, edgesOf, exitsOf, mainLang, partLabel, partsOf, ranges, tr, txt } from './format.js'

export const TEMPLATES = ['branches', 'write', 'proofread', 'translate', 'quiz', 'summary']
export const TEMPLATE_SCOPE = { branches: 'part', write: 'part', proofread: 'part', translate: 'part', quiz: 'chapter', summary: 'book' }
export const SCOPES = ['book', 'chapter', 'part']

export const TOKENS = {
  book: ['book.title', 'book.description', 'book.outline'],
  chapter: ['chapter.title', 'chapter.parts'],
  part: ['part.num', 'part.title', 'part.text', 'part.original', 'part.choices', 'part.incoming'],
  lang: ['lang', 'main']
}
export const ALL_TOKENS = Object.values(TOKENS).flat()

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
const oneLine = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()

/**
 * Стойностите на полетата.
 * ctx: { story, lang, partId, chapterId, t, langName(l) → име на езика }
 */
export function tokenValues({ story, lang, partId, chapterId, t, langName = (l) => l.toUpperCase() }) {
  const main = mainLang(story)
  const p = partId ? story.parts[partId] : null
  const cid = chapterId ?? p?.chapter ?? null
  const none = t('builder.ai.none')
  const L = (f) => txt(f, lang, main)

  const partLine = (id, n = 140) => {
    const q = story.parts[id]
    const body = clip(oneLine(L(q.text)), n)
    return `${partLabel(story, id, lang, t)}${body ? ` – ${body}` : ''}`
  }

  const outline = story.chapters
    .map((c) => {
      const ids = partsOf(story, c.id)
      const head = `${chapterName(story, c.id, lang, t)} (№${ranges(ids.map((id) => story.parts[id].num)) || '–'})`
      return [head, ...ids.map((id) => `  • ${partLine(id, 90)}`)].join('\n')
    })
    .join('\n')

  const choices = p
    ? exitsOf(p)
        .map((e) => {
          const label = e.kind === 'choice' ? oneLine(L(e.label)) || t('builder.choiceNoLabel') : t(`builder.exits.${e.kind}`)
          const to = e.to && story.parts[e.to] ? partLabel(story, e.to, lang, t) : '?'
          return `- ${label} → ${to}`
        })
        .join('\n')
    : ''
  const incoming = p
    ? [...new Set(edgesOf(story).filter((e) => e.to === partId).map((e) => e.from))].map((id) => `- ${partLine(id)}`).join('\n')
    : ''

  return {
    'book.title': oneLine(L(story.title)) || none,
    'book.description': oneLine(L(story.description)) || none,
    'book.outline': outline || none,
    'chapter.title': cid ? chapterName(story, cid, lang, t) : none,
    'chapter.parts': cid ? partsOf(story, cid).map((id) => `- ${partLine(id)}`).join('\n') || none : none,
    'part.num': p ? String(p.num) : none,
    'part.title': p ? oneLine(L(p.title)) || none : none,
    'part.text': p ? L(p.text).trim() || none : none,
    'part.original': p ? tr(p.text, main).trim() || none : none,
    'part.choices': choices || none,
    'part.incoming': incoming || none,
    lang: langName(lang),
    main: langName(main)
  }
}

/** замества [поле] със стойността му; непознатите остават както са */
export function fillPrompt(text, values) {
  return String(text ?? '').replace(/\[([a-z]+(?:\.[a-z]+)?)\]/g, (m, k) => (k in values ? values[k] : m))
}

/** кои [полета] в текста са непознати */
export function unknownTokens(text) {
  const out = new Set()
  for (const m of String(text ?? '').matchAll(/\[([a-z]+(?:\.[a-z]+)?)\]/g)) if (!ALL_TOKENS.includes(m[1])) out.add(m[1])
  return [...out]
}

/** от кои области (книга/глава/част) зависи промптът – за да се предупреди, ако няма избрана част */
export function neededScope(text) {
  const s = String(text ?? '')
  if (/\[part\./.test(s)) return 'part'
  if (/\[chapter\./.test(s)) return 'chapter'
  return 'book'
}
