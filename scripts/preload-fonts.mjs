// After the build: tells the browser in index.html to fetch the icon font right away,
// together with the main script, instead of after the first page is drawn
// (otherwise the buttons briefly show words like "arrow_forward" instead of icons).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

const dir = 'dist/spa'
const css = readdirSync(`${dir}/assets`).filter(f => f.endsWith('.css'))
const fonts = new Set()
for (const f of css) {
  const s = readFileSync(`${dir}/assets/${f}`, 'utf8')
  // the Material Icons @font-face: its woff2 file
  for (const m of s.matchAll(/@font-face\{[^}]*font-family:\s*["']?Material Icons["']?[^}]*\}/g)) {
    const w = m[0].match(/url\(\.?\/?([^)]+\.woff2)\)/)
    if (w) fonts.add(w[1].replace(/^\.\//, ''))
  }
}
const html = readFileSync(`${dir}/index.html`, 'utf8')
const links = [...fonts].map(f => `<link rel="preload" href="./assets/${f}" as="font" type="font/woff2" crossorigin>`).join('')
if (!links) {
  console.log('preload-fonts: icon font not found, nothing added')
} else if (!html.includes(links)) {
  writeFileSync(`${dir}/index.html`, html.replace('</title>', '</title>' + links))
  console.log('preload-fonts:', [...fonts].join(', '))
}
