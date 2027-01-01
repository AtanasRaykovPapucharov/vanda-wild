// After `quasar build`: writes dist/spa/sw.js, a service worker that keeps the book (pages, fonts,
// paintings) on the device as it is read, with relative paths so it works in any folder.
import { generateSW } from 'workbox-build'

const { count, size, warnings } = await generateSW({
  globDirectory: 'dist/spa',
  // Game Book Hub: страниците винаги минават през мрежата, за да стигнат до пазача (middleware.js) – той приема
  // ?gbh_token от хъба и подновява бисквитката за вход; без мрежа – последната запазена страница.
  // Без предварително кеширане: инсталирането на нов service worker не бива да зависи от бисквитката
  // (иначе при изтекла бисквитка старият остава и файловете получават 401 „Unauthorized“).
  // Страниците, шрифтовете и картините се пазят, докато се ползват – после работят и без мрежа.
  globPatterns: [],
  swDest: 'dist/spa/sw.js',
  runtimeCaching: [
    {
      urlPattern: ({ request }) => request.mode === 'navigate',
      handler: 'NetworkFirst',
      options: { cacheName: 'vanda-wild-pages', networkTimeoutSeconds: 6, cacheableResponse: { statuses: [200] } }
    },
    {
      urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/assets/'),
      handler: 'CacheFirst',
      options: { cacheName: 'vanda-wild-assets', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 600 } }
    },
    {
      urlPattern: ({ url, sameOrigin, request }) =>
        sameOrigin && request.method === 'GET' && !/\/(sw\.js|workbox-[^/]*\.js|og-image\.jpg)$/.test(url.pathname),
      handler: 'StaleWhileRevalidate',
      options: { cacheName: 'vanda-wild-files', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 400 } }
    }
  ],
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: false,
  inlineWorkboxRuntime: true,
  sourcemap: false
})
warnings.forEach(w => console.warn('sw:', w))
console.log(`sw.js: ready (${count} files precached, the rest is kept as it is read)`)
