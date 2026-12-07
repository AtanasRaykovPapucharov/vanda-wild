// Things that survive a "new game": language, reading settings, endings found
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { load, save } from './persist'

const KEY = 'vanda-wild:meta:v1'

function detectLocale () {
  try {
    const l = (navigator.language || 'bg').slice(0, 2).toLowerCase()
    return ['bg', 'en', 'es', 'ja'].includes(l) ? l : 'bg'
  } catch (e) { return 'bg' }
}

export const useMetaStore = defineStore('meta', () => {
  const saved = load(KEY, { locale: null, fontScale: 1, endings: [], playthroughs: 0, seenIntro: false, theme: null, hue: 275 })

  const locale = ref(saved.locale || detectLocale())
  const fontScale = ref(saved.fontScale)
  const endings = ref(saved.endings)
  const playthroughs = ref(saved.playthroughs)
  const seenIntro = ref(saved.seenIntro)
  const tipsSeen = ref(!!saved.tipsSeen)
  /** 'light' | 'dark' (first visit follows the system preference) */
  // dark is the default look; the choice is remembered
  const theme = ref(saved.mode === 'light' ? 'light' : 'dark') // new key: old saves start in dark
  /** hue (0..360) of every neutral colour; violet by default */
  const hue = ref(Number.isFinite(saved.hue) ? saved.hue : 275)
  /** hue of the accent: side column, links, buttons; terracotta by default */
  const accentHue = ref(Number.isFinite(saved.accentHue) ? saved.accentHue : 14)
  /** background sound: 'off' | 'auto' | 'rain' | 'night' | 'fire' */
  const ambience = ref(['off', 'auto', 'rain', 'night', 'fire'].includes(saved.ambience) ? saved.ambience : 'off')
  const volume = ref(Number.isFinite(saved.volume) ? saved.volume : 0.5)
  /** speed of reading aloud */
  const speechRate = ref(Number.isFinite(saved.speechRate) ? saved.speechRate : 1)
  /** every page ever reached, in any playthrough (for the tree of choices) */
  const seenNodes = ref(Array.isArray(saved.seenNodes) ? saved.seenNodes : [])
  function markSeen (ids) {
    const add = [].concat(ids).filter(id => !seenNodes.value.includes(id))
    if (add.length) seenNodes.value = [...seenNodes.value, ...add]
  }
  function cycleTheme () {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  function addEnding (id) {
    if (!endings.value.includes(id)) endings.value.push(id)
  }
  function bumpFont (d) {
    fontScale.value = Math.min(1.3, Math.max(0.85, +(fontScale.value + d).toFixed(2)))
  }

  watch([locale, fontScale, endings, playthroughs, seenIntro, theme, tipsSeen, hue, accentHue, ambience, volume, speechRate, seenNodes], () => {
    save(KEY, {
      locale: locale.value,
      fontScale: fontScale.value,
      endings: endings.value,
      playthroughs: playthroughs.value,
      seenIntro: seenIntro.value,
      mode: theme.value,
      tipsSeen: tipsSeen.value,
      hue: hue.value,
      accentHue: accentHue.value,
      ambience: ambience.value,
      volume: volume.value,
      speechRate: speechRate.value,
      seenNodes: seenNodes.value
    })
  }, { deep: true })

  return { locale, fontScale, endings, playthroughs, seenIntro, theme, tipsSeen, hue, accentHue, ambience, volume, speechRate, seenNodes, markSeen, cycleTheme, addEnding, bumpFont }
})
