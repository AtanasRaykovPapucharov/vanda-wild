// Makes the book work without internet: the service worker (dist/spa/sw.js, made by
// scripts/make-sw.mjs after the build) keeps every page, font and painting on the device.
import { defineBoot } from '#q-app/wrappers'
import { Notify } from 'quasar'

const TEXT = {
  bg: { offline: 'Няма интернет. Книгата работи и без него.', update: 'Има нова версия на книгата.', reload: 'Обнови', ready: 'Книгата вече работи и без интернет.' },
  en: { offline: 'No internet. The book works without it.', update: 'A new version of the book is ready.', reload: 'Refresh', ready: 'The book now works without internet.' },
  es: { offline: 'Sin internet. El libro funciona sin él.', update: 'Hay una nueva versión del libro.', reload: 'Actualizar', ready: 'El libro ya funciona sin internet.' },
  ja: { offline: 'インターネットにつながっていません。この本はそのままで読めます。', update: '本の新しいバージョンがあります。', reload: '更新', ready: 'この本はインターネットなしでも読めるようになりました。' }
}
function tr () {
  try {
    const l = JSON.parse(window.localStorage.getItem('vanda-wild:meta:v1') || '{}').locale
    return TEXT[l] || TEXT.bg
  } catch (e) { return TEXT.bg }
}

export default defineBoot(() => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const firstInstall = !navigator.serviceWorker.controller
  let wantReload = false // only when the reader pressed "Refresh"
  // the service worker downloads the whole book (about 6 MB) for offline reading;
  // it starts a few seconds after the first page is ready, so it never slows the opening
  const later = (fn) => {
    const go = () => setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 4000 }) : fn()), firstInstall ? 4000 : 1500)
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
  }
  later(() => navigator.serviceWorker.register('./sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      const w = reg.installing
      if (!w) return
      w.addEventListener('statechange', () => {
        if (w.state !== 'installed') return
        if (firstInstall) {
          Notify.create({ message: tr().ready, icon: 'offline_pin', color: 'primary', timeout: 3500 })
        } else {
          Notify.create({
            message: tr().update,
            icon: 'system_update',
            color: 'primary',
            timeout: 0,
            actions: [{ label: tr().reload, color: 'white', handler: () => { wantReload = true; w.postMessage({ type: 'SKIP_WAITING' }) } }]
          })
        }
      })
    })
  }).catch(() => { /* without a service worker the book still works online */ }))
  // when the new version takes over after "Refresh", show it
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!wantReload) return
    wantReload = false
    window.location.reload()
  })
  window.addEventListener('offline', () => Notify.create({ message: tr().offline, icon: 'cloud_off', color: 'grey-9', timeout: 3000 }))
})
