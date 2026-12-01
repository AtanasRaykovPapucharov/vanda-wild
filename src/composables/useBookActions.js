import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useErrorText } from './useErrorText.js'
import { DIRECT_BOOK_LINKS, isConfigured } from '@/config/app.js'

/**
 * Действия с книга: играй / вземи безплатно / купи.
 * busy[slug] = 'play' | 'claim' | 'buy' докато трае действието.
 */
export function useBookActions() {
  const $q = useQuasar()
  const { t } = useI18n()
  const router = useRouter()
  const auth = useAuthStore()
  const errorText = useErrorText()
  const busy = reactive({})

  function play(book) {
    // Влезлите минават през /play: избор на профил + токен за облачния прогрес.
    // Гостите отиват директно към сайта на книгата (временните линкове / безплатния план).
    // (при защитени книги – QCLI_DIRECT_BOOK_LINKS=false – всички минават през /play и вход)
    const direct = book.url && !(auth.isLoggedIn && isConfigured) && DIRECT_BOOK_LINKS
    if (direct) {
      window.open(book.url, '_blank', 'noopener')
      return
    }
    busy[book.slug] = 'play'
    router.push(`/play/${book.slug}`)
  }

  function claim(book) {
    $q.dialog({
      title: t('books.claimTitle', { title: book.title }),
      message: t('books.claimText'),
      class: 'gbh-dialog',
      ok: { label: t('books.claimOk'), unelevated: true, rounded: true, noCaps: true, class: 'btn-gold' },
      cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
    }).onOk(async () => {
      busy[book.slug] = 'claim'
      try {
        await auth.claimFreeBook(book.slug)
        $q.notify({ type: 'positive', message: t('books.claimed', { title: book.title }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e) })
      } finally {
        busy[book.slug] = ''
      }
    })
  }

  async function buy(book) {
    busy[book.slug] = 'buy'
    try {
      await auth.checkout('book', book.slug)
    } catch (e) {
      $q.notify({ type: 'negative', message: errorText(e) })
      busy[book.slug] = ''
    }
  }

  return { busy, play, claim, buy }
}
