// Things that survive a "new game": language, reading settings, endings found
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { load, save } from './persist'

const KEY = 'vanda-wild:meta:v1'

function detectLocale () {
  try {
    const l = (navigator.language || 'bg').slice(0, 2).toLowerCase()
    return ['bg', 'en', 'es'].includes(l) ? l : 'bg'
  } catch (e) { return 'bg' }
}

export const useMetaStore = defineStore('meta', () => {
  const saved = load(KEY, { locale: null, fontScale: 1, endings: [], playthroughs: 0, seenIntro: false, theme: 'auto' })

  const locale = ref(saved.locale || detectLocale())
  const fontScale = ref(saved.fontScale)
  const endings = ref(saved.endings)
  const playthroughs = ref(saved.playthroughs)
  const seenIntro = ref(saved.seenIntro)
  /** 'auto' | 'light' | 'dark' */
  const theme = ref(saved.theme || 'auto')
  function cycleTheme () {
    theme.value = theme.value === 'auto' ? 'dark' : theme.value === 'dark' ? 'light' : 'auto'
  }

  function addEnding (id) {
    if (!endings.value.includes(id)) endings.value.push(id)
  }
  function bumpFont (d) {
    fontScale.value = Math.min(1.3, Math.max(0.85, +(fontScale.value + d).toFixed(2)))
  }

  watch([locale, fontScale, endings, playthroughs, seenIntro, theme], () => {
    save(KEY, {
      locale: locale.value,
      fontScale: fontScale.value,
      endings: endings.value,
      playthroughs: playthroughs.value,
      seenIntro: seenIntro.value,
      theme: theme.value
    })
  }, { deep: true })

  return { locale, fontScale, endings, playthroughs, seenIntro, theme, cycleTheme, addEnding, bumpFont }
})
