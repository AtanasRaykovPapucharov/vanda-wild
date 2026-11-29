import { defineBoot } from '#q-app/wrappers'
import { Dark, setCssVar } from 'quasar'
import { watch } from 'vue'
import { useMetaStore } from 'src/stores/meta'

function hslHex (h, s, l) {
  s /= 100; l /= 100
  const k = n => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('')
}

// Light / dark theme (dark by default), the hue of the neutrals (--nh)
// and the hue of the accent: side column, links, buttons (--ah)
export default defineBoot(({ store }) => {
  const meta = useMetaStore(store)
  const root = document.documentElement.style
  const applyTheme = (t) => Dark.set(t === 'dark')
  const applyHue = (h) => {
    root.setProperty('--nh', String(h))
    setCssVar('secondary', hslHex(h, 30, 34))
    setCssVar('dark', hslHex(h, 30, 9))
    setCssVar('dark-page', hslHex(h, 32, 5))
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', hslHex(h, 32, 6))
  }
  const applyAccent = (h) => {
    root.setProperty('--ah', String(h))
    setCssVar('primary', hslHex(h, 62, 50))
  }
  applyTheme(meta.theme)
  applyHue(meta.hue)
  applyAccent(meta.accentHue)
  watch(() => meta.theme, applyTheme)
  watch(() => meta.hue, applyHue)
  watch(() => meta.accentHue, applyAccent)
})
