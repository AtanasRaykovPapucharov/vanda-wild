// "Install as an app": Chrome/Android/Edge offer a prompt; iPhone needs Share → Add to Home Screen
import { ref } from 'vue'

export const installEvent = ref(null)
export const installed = ref(false)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent.value = e })
  window.addEventListener('appinstalled', () => { installed.value = true; installEvent.value = null })
  installed.value = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
}

export const isIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
  (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)

export async function promptInstall () {
  const e = installEvent.value
  if (!e) return false
  e.prompt()
  const choice = await e.userChoice.catch(() => null)
  installEvent.value = null
  return choice?.outcome === 'accepted'
}
