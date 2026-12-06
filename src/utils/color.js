// Small colour helpers for the studio tools (OKLab: a space where distances look right to the eye)
export const hexToRgb = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
export const rgbToHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
const toLin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }
const toSrgb = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)

export function rgbToOklab (r, g, b) {
  r = toLin(r); g = toLin(g); b = toLin(b)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s]
}
export function oklabToRgb (L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
  return [toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)]
}
export const hexToOklab = (h) => rgbToOklab(...hexToRgb(h))
export const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
/** hue in degrees and chroma of an OKLab colour */
export const lch = ([L, a, b]) => [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]
/** warm = reds, oranges, yellows (and their muted kin) */
export const isWarm = (lab) => { const [, c, h] = lch(lab); return c > 0.025 && (h < 110 || h > 330) }
export function complement (hex) {
  const [L, a, b] = hexToOklab(hex)
  return rgbToHex(...oklabToRgb(L, -a, -b))
}
/** relative luminance 0..1, for "light or dark text on this colour" */
export function luminance (hex) { const [r, g, b] = hexToRgb(hex).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const inkOn = (hex) => luminance(hex) > 0.35 ? '#1a1214' : '#ffffff'

/** k-means in OKLab over the pixels of an image; returns [{ hex, share }] */
export function paletteFromImage (img, k = 6) {
  const W = 120
  const H = Math.max(1, Math.round(W * img.naturalHeight / img.naturalWidth))
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H)
  const d = g.getImageData(0, 0, W, H).data
  const px = []
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push(rgbToOklab(d[i], d[i + 1], d[i + 2]))
  if (!px.length) return []
  // k-means++ start
  const cent = [px[Math.floor(Math.random() * px.length)]]
  while (cent.length < k) {
    const dd = px.map(p => Math.min(...cent.map(q => dist(p, q))) ** 2)
    let r = Math.random() * dd.reduce((a, b) => a + b, 0)
    let idx = 0
    while (r > dd[idx] && idx < dd.length - 1) { r -= dd[idx]; idx++ }
    cent.push(px[idx])
  }
  const lab = new Array(px.length).fill(0)
  for (let it = 0; it < 12; it++) {
    for (let i = 0; i < px.length; i++) {
      let best = 0; let bd = Infinity
      for (let j = 0; j < k; j++) { const dj = dist(px[i], cent[j]); if (dj < bd) { bd = dj; best = j } }
      lab[i] = best
    }
    const sum = Array.from({ length: k }, () => [0, 0, 0, 0])
    for (let i = 0; i < px.length; i++) { const s = sum[lab[i]]; s[0] += px[i][0]; s[1] += px[i][1]; s[2] += px[i][2]; s[3]++ }
    for (let j = 0; j < k; j++) if (sum[j][3]) cent[j] = [sum[j][0] / sum[j][3], sum[j][1] / sum[j][3], sum[j][2] / sum[j][3]]
  }
  const counts = new Array(k).fill(0); lab.forEach(j => counts[j]++)
  return cent.map((c, j) => ({ hex: rgbToHex(...oklabToRgb(...c)), share: counts[j] / px.length, L: c[0] }))
    .filter(x => x.share > 0).sort((a, b) => b.share - a.share)
}
