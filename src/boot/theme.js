import { defineBoot } from '#q-app/wrappers'
import { Dark, setCssVar } from 'quasar'
import { watch } from 'vue'
import { useMetaStore } from 'src/stores/meta'

// Light / dark theme (dark by default) and the hue of all neutral colours
export default defineBoot(({ store }) => {
  const meta = useMetaStore(store)
  const applyTheme = (t) => Dark.set(t === 'dark')
  const applyHue = (h) => {
    document.documentElement.style.setProperty('--nh', String(h))
    // Quasar's "secondary" follows the neutral hue, so no plain grey is left
    setCssVar('secondary', `hsl(${h}, 30%, 34%)`)
    setCssVar('dark', `hsl(${h}, 30%, 9%)`)
    setCssVar('dark-page', `hsl(${h}, 32%, 5%)`)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', `hsl(${h}, 32%, 6%)`)
  }
  applyTheme(meta.theme)
  applyHue(meta.hue)
  watch(() => meta.theme, applyTheme)
  watch(() => meta.hue, applyHue)
})
