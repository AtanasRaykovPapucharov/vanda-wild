// The studio: daily challenges (with a streak), saved palettes and paint tubes
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const KEY = 'vanda-wild:studio:v1'
const read = () => { try { return JSON.parse(window.localStorage.getItem(KEY) || '{}') } catch (e) { return {} } }
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const dayNum = (k) => Math.round(new Date(k + 'T12:00:00').getTime() / 86400000)

export const BADGES = [
  { id: 'streak3', icon: 'local_fire_department', streak: 3 },
  { id: 'streak7', icon: 'whatshot', streak: 7 },
  { id: 'streak14', icon: 'brightness_high', streak: 14 },
  { id: 'streak30', icon: 'military_tech', streak: 30 },
  { id: 'total10', icon: 'brush', total: 10 },
  { id: 'total25', icon: 'palette', total: 25 },
  { id: 'total50', icon: 'workspace_premium', total: 50 }
]

export const useStudioStore = defineStore('studio', () => {
  const saved = read()
  /** { 'YYYY-MM-DD': challenge index } */
  const done = ref(saved.done && typeof saved.done === 'object' ? saved.done : {})
  /** [{ id, name, colors: ['#hex'] }] */
  const palettes = ref(Array.isArray(saved.palettes) ? saved.palettes.slice(0, 30) : [])
  /** the tubes the reader owns (ids from the mixer) */
  const tubes = ref(Array.isArray(saved.tubes) ? saved.tubes : null)

  watch([done, palettes, tubes], () => {
    try { window.localStorage.setItem(KEY, JSON.stringify({ done: done.value, palettes: palettes.value, tubes: tubes.value })) } catch (e) { /* full */ }
  }, { deep: true })

  const total = computed(() => Object.keys(done.value).length)
  /** days in a row up to today (or up to yesterday, if today is not done yet) */
  const streak = computed(() => {
    const days = new Set(Object.keys(done.value).map(dayNum))
    let d = dayNum(dayKey())
    if (!days.has(d)) d--
    let n = 0
    while (days.has(d)) { n++; d-- }
    return n
  })
  const best = computed(() => {
    const days = [...new Set(Object.keys(done.value).map(dayNum))].sort((a, b) => a - b)
    let b = 0; let run = 0; let prev = null
    for (const d of days) { run = prev !== null && d === prev + 1 ? run + 1 : 1; b = Math.max(b, run); prev = d }
    return b
  })
  const badges = computed(() => BADGES.filter(x => (x.streak && best.value >= x.streak) || (x.total && total.value >= x.total)).map(x => x.id))
  const doneToday = computed(() => dayKey() in done.value)

  function markToday (idx) { done.value = { ...done.value, [dayKey()]: idx } }
  function unmarkToday () { const d = { ...done.value }; delete d[dayKey()]; done.value = d }

  function savePalette (name, colors) {
    palettes.value.unshift({ id: Date.now().toString(36), name, colors })
    palettes.value = palettes.value.slice(0, 30)
  }
  function removePalette (id) { palettes.value = palettes.value.filter(p => p.id !== id) }

  return { done, palettes, tubes, total, streak, best, badges, doneToday, markToday, unmarkToday, savePalette, removePalette }
})
