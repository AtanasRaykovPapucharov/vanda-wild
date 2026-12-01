import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useBooksStore } from '@/stores/books.js'

/** Книгите-игри за падащите менюта в админа (+ „коя да е“), вкл. скритите и тези „Скоро“ */
export function useBookOptions() {
  const { t } = useI18n()
  const books = useBooksStore()

  const all = computed(() => [...books.items, ...books.soonItems])
  const bookOptions = computed(() => [
    { value: '', label: t('admin.anyBook') },
    ...all.value.map((b) => ({ value: b.slug, label: b.title }))
  ])
  const bookTitle = (slug) => all.value.find((b) => b.slug === slug)?.title ?? slug

  return { bookOptions, bookTitle }
}
