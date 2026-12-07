// After `quasar build`: writes dist/spa/sw.js, a service worker that keeps the whole book
// (pages, fonts, paintings) on the device, with relative paths so it works in any folder.
import { generateSW } from 'workbox-build'

const { count, size, warnings } = await generateSW({
  globDirectory: 'dist/spa',
  globPatterns: ['**/*.{js,mjs,css,html,json,png,jpg,jpeg,webp,svg,ico,woff,woff2}'],
  globIgnores: ['sw.js', 'workbox-*.js', 'og-image.jpg'], // the link-preview picture is for chat apps, not for reading offline
  swDest: 'dist/spa/sw.js',
  maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
  navigateFallback: 'index.html',
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: false,
  inlineWorkboxRuntime: true,
  sourcemap: false
})
warnings.forEach(w => console.warn('sw:', w))
console.log(`sw.js: ${count} files, ${(size / 1024 / 1024).toFixed(1)} MB kept for offline use`)
