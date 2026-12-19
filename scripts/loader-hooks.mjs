// Lets plain Node import the app's modules: alias "src/", extensionless relative
// imports (as Vite allows) and .jpg/.png assets
import { pathToFileURL, fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const withExt = (p) => (fs.existsSync(p) && fs.statSync(p).isFile()) ? p : ['.js', '/index.js'].map(e => p + e).find(f => fs.existsSync(f)) || p
export async function resolve (specifier, context, next) {
  if (specifier.startsWith('src/')) return { url: pathToFileURL(withExt(path.join(root, specifier))).href, shortCircuit: true }
  if (specifier.startsWith('stores/')) return { url: pathToFileURL(withExt(path.join(root, 'src', specifier))).href, shortCircuit: true }
  if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith('file:') && !path.extname(specifier)) {
    const p = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier)
    return { url: pathToFileURL(withExt(p)).href, shortCircuit: true }
  }
  return next(specifier, context)
}
export async function load (url, context, next) {
  if (url.endsWith('.jpg') || url.endsWith('.png') || url.endsWith('.webp')) return { format: 'module', source: `export default ${JSON.stringify(url)}`, shortCircuit: true }
  return next(url, context)
}
