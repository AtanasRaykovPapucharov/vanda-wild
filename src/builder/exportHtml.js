// „Свали като сайт“: един .html файл с книгата-игра и плейъра вътре.
// Отваря се с двоен клик, работи без интернет; може да се качи на всеки хостинг.
import ENGINE from './engine.js?raw'
import PLAYER from './standalone/player.js?raw'
import CSS from './standalone/player.css?raw'
import TEMPLATE from './standalone/template.html?raw'
import { mainLang, txt } from './format.js'
import { toDataUrl } from './media.js'

/** само това, което плейърът ползва (без позиции на картата и AI промптове) */
function slim(story, meta) {
  const s = JSON.parse(JSON.stringify(story))
  delete s.prompts
  for (const p of Object.values(s.parts)) delete p.pos
  if (s.cover) delete s.cover.path
  if (s.background) delete s.background.path
  s.__export = meta
  return s
}

const fill = (tpl, map) => Object.entries(map).reduce((out, [k, v]) => out.split(`%${k}%`).join(v), tpl)
const attr = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export function buildHtml(story, { id = '', author = '', site = '' } = {}) {
  const main = mainLang(story)
  const json = JSON.stringify(slim(story, { id, author, site, exported: new Date().toISOString().slice(0, 10) }))
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
  return fill(TEMPLATE, {
    LANG: main,
    TITLE: attr(txt(story.title, main, main) || 'Game Book'),
    DESCRIPTION: attr(txt(story.description, main, main).slice(0, 300)),
    CSS: CSS,
    STORY: json,
    ENGINE: ENGINE.replace(/^export (?=(const|function|let) )/gm, ''),
    PLAYER: PLAYER
  })
}

export const fileName = (story, ext) =>
  `${(txt(story.title, mainLang(story), mainLang(story)) || 'gamebook')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')}.${ext}`

export function downloadText(text, name, type) {
  const blob = new Blob([text], { type })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}

/** снимките (корица, фон) се вграждат в самия файл – сайтът да работи и без интернет */
export async function embedMedia(story) {
  const s = JSON.parse(JSON.stringify(story))
  for (const box of [s.cover, s.background]) {
    if (box?.image && !box.image.startsWith('data:')) box.image = await toDataUrl(box.image).catch(() => box.image)
  }
  return s
}

export async function downloadHtml(story, meta) {
  downloadText(buildHtml(await embedMedia(story), meta), fileName(story, 'html'), 'text/html;charset=utf-8')
}
