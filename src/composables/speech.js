// Reading a page aloud with the voice the browser already has (no server, no recordings).
import { ref } from 'vue'

export const speaking = ref(false)
export const readingIndex = ref(-1)
const LANG = { bg: 'bg-BG', en: 'en-GB', es: 'es-ES', ja: 'ja-JP' }
export const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

let queue = []
let token = 0

function voicesFor (lang) {
  const all = window.speechSynthesis.getVoices()
  const want = LANG[lang] || lang
  return all.filter(v => v.lang?.toLowerCase().replace('_', '-').startsWith(want.slice(0, 2).toLowerCase()))
    .sort((a, b) => (b.lang === want) - (a.lang === want) || (b.localService - a.localService))
}
/** is there a voice for this language? (voices load a moment after start) */
export function hasVoice (lang) {
  if (!supported) return false
  if (!window.speechSynthesis.getVoices().length) return true // still loading: don't warn
  return voicesFor(lang).length > 0
}
if (supported) window.speechSynthesis.getVoices() // starts loading the list

// long texts are cut into sentences: some browsers stop after ~15 seconds of one utterance
function chunks (text) {
  // Japanese ends sentences with 。！？ and closes quotes with 」』
  const parts = text.replace(/\s+/g, ' ').match(/[^.!?…。！？]+[.!?…。！？]+["“”«»」』]*\s*|[^.!?…。！？]+$/g) || [text]
  const out = []
  let cur = ''
  for (const p of parts) {
    if ((cur + p).length > 220 && cur) { out.push(cur); cur = p } else cur += p
  }
  if (cur.trim()) out.push(cur)
  return out
}

/** items: [{ text, index }] ; index is what gets highlighted while it is read */
export function speak (items, lang, rate = 1) {
  if (!supported) return
  stop()
  const my = ++token
  const voice = voicesFor(lang)[0]
  queue = items.flatMap(it => chunks(it.text).map(t => ({ t, index: it.index })))
  speaking.value = true
  const next = () => {
    if (my !== token) return
    const item = queue.shift()
    if (!item) { speaking.value = false; readingIndex.value = -1; return }
    const u = new window.SpeechSynthesisUtterance(item.t)
    u.lang = LANG[lang] || lang
    if (voice) u.voice = voice
    u.rate = rate
    u.onstart = () => { if (my === token) readingIndex.value = item.index }
    u.onend = next
    u.onerror = next
    window.speechSynthesis.speak(u)
  }
  next()
}

export function stop () {
  token++
  queue = []
  if (supported) window.speechSynthesis.cancel()
  speaking.value = false
  readingIndex.value = -1
}
