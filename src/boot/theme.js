import { defineBoot } from '#q-app/wrappers'
import { Dark, setCssVar } from 'quasar'
import { watch } from 'vue'
import { useMetaStore } from 'src/stores/meta'

// ── colour helpers ──────────────────────────────────────────
function hslRgb (h, s, l) {
  s /= 100; l /= 100
  const k = n => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)]
}
const hex = rgb => '#' + rgb.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('')
const lin = v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
export const hslHex = (h, s, l) => hex(hslRgb(h, s, l))
/** the colour of hue h and saturation s whose luminance is `target`:
 *  green and yellow are much brighter than blue at the same HSL lightness,
 *  so every hue gets the same contrast with white and black text */
export function tone (h, s, target) {
  let lo = 0, hi = 100
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2
    if (lum(hslRgb(h, s, mid)) < target) lo = mid; else hi = mid
  }
  return hslHex(h, s, (lo + hi) / 2)
}

// Light / dark theme (dark by default), the hue of the neutrals (--nh)
// and the hue of the accent: side column, links, buttons (--ah)
export default defineBoot(({ store }) => {
  const meta = useMetaStore(store)
  const root = document.documentElement.style
  const set = (k, v) => root.setProperty(k, v)
  const applyTheme = (t) => Dark.set(t === 'dark')
  const applyHue = (h) => {
    set('--nh', String(h))
    setCssVar('secondary', tone(h, 30, 0.06))
    setCssVar('dark', hslHex(h, 30, 9))
    setCssVar('dark-page', hslHex(h, 32, 5))
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', hslHex(h, 32, 6))
  }
  const applyAccent = (h) => {
    set('--ah', String(h))
    const fill = tone(h, 62, 0.16) // white text on it: about 5:1
    set('--red', fill)
    set('--red-deep', tone(h, 64, 0.075))
    set('--red-hi', tone(h + 2, 76, 0.24))
    set('--red-glow', tone(h + 9, 82, 0.34))
    set('--orange', tone(h + 16, 78, 0.3))
    set('--accent-ink', tone(h, 62, 0.1)) // text on light paper: 6:1 and more
    set('--accent-bright', tone(h + 4, 85, 0.36)) // text on the dark page: 7:1 and more
    // the coloured column (side drawer, cover card): brighter by day, deeper by night
    // warm hues lean a little to red and stay saturated, so they never turn brown
    const ch = (h >= 10 && h <= 50) ? h - 6 : h
    set('--col-top-l', tone(ch, 86, 0.15))
    set('--col-bot-l', tone(ch - 2, 88, 0.07))
    set('--col-top-d', tone(ch - 2, 88, 0.075))
    set('--col-bot-d', tone(ch - 4, 90, 0.026))
    // the cover card: saturated fire, never brown
    set('--fire-1', tone(h - 12, 92, 0.05))
    set('--fire-2', tone(h - 5, 92, 0.12))
    set('--fire-3', tone(h + 8, 96, 0.21))
    setCssVar('primary', fill)
  }
  applyTheme(meta.theme)
  applyHue(meta.hue)
  applyAccent(meta.accentHue)
  watch(() => meta.theme, applyTheme)
  watch(() => meta.hue, applyHue)
  watch(() => meta.accentHue, applyAccent)
})
