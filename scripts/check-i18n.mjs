// Interface texts: no duplicate keys (a second key silently replaces the first),
// every literal $t('key') used in the code exists in bg / en / es / ja, and the four languages have the same keys.
import { readFileSync, readdirSync, statSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import * as acorn from 'acorn'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')
const problems = []
const files = []
const walk = d => readdirSync(d).forEach(f => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : /\.(vue|js)$/.test(f) && files.push(p) })
walk(root)

// 1. duplicate keys in object literals of the text and content files
for (const f of files.filter(f => f.endsWith('.js') && (f.includes('/i18n/') || f.includes('/content/')))) {
  const ast = acorn.parse(readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module', locations: true })
  const visit = (n) => {
    if (!n || typeof n.type !== 'string') return
    if (n.type === 'ObjectExpression') {
      const seen = new Map()
      for (const p of n.properties) {
        if (p.type !== 'Property' || p.computed) continue
        const k = p.key.name ?? p.key.value
        if (seen.has(k)) problems.push(`${f.replace(root, 'src')}:${p.loc.start.line} duplicate key "${k}" (first on line ${seen.get(k)})`)
        else seen.set(k, p.loc.start.line)
      }
    }
    for (const v of Object.values(n)) Array.isArray(v) ? v.forEach(visit) : (v && typeof v === 'object' && visit(v))
  }
  visit(ast)
}

// 2. literal keys used in the code
const L = {}
for (const l of ['bg', 'en', 'es', 'ja']) L[l] = (await import(pathToFileURL(join(root, 'i18n', l, 'index.js')).href)).default
const get = (o, k) => k.split('.').reduce((a, x) => a?.[x], o)
for (const f of files.filter(f => !f.includes('/i18n/'))) {
  const s = readFileSync(f, 'utf8')
  for (const m of s.matchAll(/(?:\$t|\bt|\$te|\bte)\(\s*'([a-zA-Z0-9_.]+)'/g)) {
    const k = m[1]
    if (k.endsWith('.') || k.endsWith('_')) continue // a prefix, the rest is added in code
    for (const l of ['bg', 'en', 'es', 'ja']) if (get(L[l], k) === undefined) problems.push(`${f.replace(root, 'src')}: missing "${k}" in ${l}`)
  }
}

// 3. the same keys in every language
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? flat(v, p + k + '.') : [p + k])
const B = new Set(flat(L.bg))
for (const l of ['en', 'es', 'ja']) {
  const S = new Set(flat(L[l]))
  for (const k of B) if (!S.has(k)) problems.push(`${l}: missing "${k}"`)
  for (const k of S) if (!B.has(k)) problems.push(`${l}: extra "${k}" (not in bg)`)
}

if (problems.length) { console.error(problems.join('\n')); console.error(`\n✗ ${problems.length} problem(s) in the interface texts`); process.exit(1) }
console.log('✓ Interface texts OK: no duplicate keys, every key exists in bg / en / es / ja')
