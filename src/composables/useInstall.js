import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'

// Chrome/Edge/Android: събитието идва веднъж след зареждане – пазим го за бутона „Инсталирай“
const deferred = ref(null)
const installed = ref(false)
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred.value = e
  })
  window.addEventListener('appinstalled', () => {
    installed.value = true
    deferred.value = null
  })
}

/** „Инсталирай приложението“ – на Android/компютър системният прозорец, на iPhone – упътване */
export function useInstall() {
  const $q = useQuasar()
  const { t } = useI18n()

  const standalone =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)
  const isIos = Boolean($q.platform.is.ios)

  const canInstall = computed(() => !standalone && !installed.value && Boolean(deferred.value || isIos))

  async function install() {
    if (deferred.value) {
      const e = deferred.value
      deferred.value = null
      e.prompt()
      await e.userChoice.catch(() => null)
      return
    }
    if (isIos) {
      $q.dialog({
        title: t('install.iosTitle'),
        message: t('install.iosText'),
        class: 'gbh-dialog',
        ok: { label: t('install.ok'), unelevated: true, rounded: true, noCaps: true, class: 'btn-gold' }
      })
    }
  }

  return { canInstall, install }
}
