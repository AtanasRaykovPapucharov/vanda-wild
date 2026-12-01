// Корицата на книга-игра от Studio във формата на BookCover (картинка или илюстрация)
import { mainLang, txt } from './format.js'

/**
 * story – цялата книга или само { cover, title, subtitle } (L-полета или текст)
 * id – за „slug“ (детерминистичната илюстрация)
 */
export function coverBook({ id = '', story = null, cover = null, title = '', subtitle = '', lang = null }) {
  const c = cover ?? story?.cover ?? {}
  const pick = (f) => {
    if (!f) return ''
    if (typeof f === 'string') return f
    const m = story ? mainLang(story) : Object.keys(f)[0]
    return txt(f, lang ?? m, m)
  }
  return {
    slug: `u-${id}`,
    title: pick(title || story?.title),
    subtitle: pick(subtitle || story?.subtitle),
    art: c.art || 'generic',
    accent_color: c.accent || '#6b7bff',
    cover_url: c.image || null,
    cover_focus: c.focus ? `${c.focus.x}% ${c.focus.y}%` : null,
    hide_title: Boolean(c.image) && c.showTitle === false
  }
}
