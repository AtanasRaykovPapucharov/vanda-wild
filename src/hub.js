// =====================================================================
// Game Book Hub – прогрес и резултати в профила на читателя (хъб → Профил → Прогрес).
// Слуша хранилищата на книгата и праща към хъба: „докъде си стигнал“ (gbh.status),
// откритите краища (gbh.ending), стигнатите глави и задачите, завършването (gbh.complete).
// Кодът на книгата не зависи от това: без хъба (директно отваряне) нищо не се праща.
// Вика се от src/boot/gbh.js, след като книгата е тръгнала.
// =====================================================================
import { watch } from 'vue'
import { useGameStore } from './stores/game'
import { useMetaStore } from './stores/meta'
import { NODES } from './content/structure'
import messages from './i18n'

// ---- общо за всички книги: безопасно извикване (книгата никога не спира заради хъба) ----
export const safe = (fn) => {
  try {
    const r = fn()
    if (r && typeof r.catch === 'function') r.catch(() => {})
  } catch {
    /* книгата продължава */
  }
}

/** краят се праща към хъба само веднъж (SDK-то помни откритите краища на устройството) */
export const endingOnce = (gbh, id) => {
  if (!id) return
  const seen = gbh.localEndings?.() ?? []
  if (seen.includes(String(id))) return
  safe(() => gbh.ending(String(id)))
}

/** „Докъде си стигнал“ – само ако се е променило (иначе нищо не се праща) */
let lastStatus = ''
export const statusIfChanged = (gbh, s) => {
  const key = JSON.stringify(s)
  if (key === lastStatus) return
  lastStatus = key
  safe(() => gbh.status(s))
}

export function connectHub ({ store, gbh }) {
  const game = useGameStore(store)
  const meta = useMetaStore(store)
  const chap = (lang, n) => messages[lang]?.chapters?.[n] || ''

  // главата, в която е историята, и процентът от „Твоето лято“ на самата книга
  const sendStatus = () => {
    const ch = NODES[game.s?.node]?.ch
    if (!ch) return
    statusIfChanged(gbh, {
      label: `Глава ${ch}: ${chap('bg', ch)}`,
      label_en: `Chapter ${ch}: ${chap('en', ch)}`,
      percent: game.progress?.percent ?? Math.round(((ch - 1) / 8) * 100)
    })
  }
  sendStatus()
  watch(() => [game.s?.node, game.progress?.percent], sendStatus)

  // краищата – и откритите преди връзката с хъба
  watch(
    () => (meta.endings || []).join(','),
    () => (meta.endings || []).forEach((id) => endingOnce(gbh, id)),
    { immediate: true }
  )
  meta.$onAction(({ name, args, after }) => {
    if (name === 'addEnding') after(() => safe(() => gbh.complete(game.progress?.percent)))
    void args
  })
}
