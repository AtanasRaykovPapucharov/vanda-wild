import { copyToClipboard, useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { SITE_URL } from '@/config/app.js'

/**
 * Споделяне на книга-игра: /b/<slug> дава хубав преглед (картинка + описание)
 * във Facebook, Viber, Messenger и др. и после отваря книгата в хъба.
 */
export function useShare() {
  const $q = useQuasar()
  const { t } = useI18n()

  const shareUrl = (slug) => `${SITE_URL}/b/${encodeURIComponent(slug)}`

  async function share(book) {
    const url = shareUrl(book.slug)
    // телефон: системното меню за споделяне
    if (navigator.share && $q.platform.is.mobile) {
      try {
        await navigator.share({ title: book.title, text: book.subtitle || book.description || '', url })
        return
      } catch (e) {
        if (e?.name === 'AbortError') return
      }
    }
    try {
      await copyToClipboard(url)
      $q.notify({ type: 'positive', icon: 'sym_r_link', message: t('share.copied') })
    } catch {
      $q.notify({ message: url, timeout: 8000 })
    }
  }

  return { share, shareUrl }
}
