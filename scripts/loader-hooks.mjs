// Lets plain Node import src/content/structure.js (alias "src/" + .jpg assets)
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
export async function resolve (specifier, context, next) {
  if (specifier.startsWith('src/')) return { url: pathToFileURL(path.join(root, specifier)).href, shortCircuit: true }
  return next(specifier, context)
}
export async function load (url, context, next) {
  if (url.endsWith('.jpg') || url.endsWith('.png')) return { format: 'module', source: `export default ${JSON.stringify(url)}`, shortCircuit: true }
  return next(url, context)
}
