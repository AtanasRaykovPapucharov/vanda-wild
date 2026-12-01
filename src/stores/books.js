import { defineStore, acceptHMRUpdate } from 'pinia'
import { computed, ref } from 'vue'
import { supabase } from '@/lib/supabase.js'
import { isConfigured, HIDDEN_BOOKS, SOON_BOOKS } from '@/config/app.js'
import { FALLBACK_BOOKS } from '@/config/books.js'
import { usePrefsStore } from './prefs.js'

const BASE_FIELDS =
  'slug, url, art, title, title_en, subtitle, subtitle_en, description, description_en, cover_url, accent_color, tags, tags_en, age_label, sort_order'
// books_catalog (миграция subscriber_perks): url е null за тайните книги и тези в ранен достъп
const CATALOG_FIELDS = BASE_FIELDS + ', tier, early_access_until, has_certificate, exclusive'

async function fetchCatalog() {
  const r = await supabase.from('books_catalog').select(CATALOG_FIELDS).order('sort_order', { ascending: true })
  if (!r.error) return r.data ?? []
  // базата още е без миграцията с бонусите
  const old = await supabase.from('books').select(BASE_FIELDS).order('sort_order', { ascending: true })
  if (old.error) throw old.error
  return old.data ?? []
}

export const useBooksStore = defineStore('books', () => {
  const raw = ref([])
  const loaded = ref(false)
  const loading = ref(false)
  const error = ref(null)
  const usingFallback = ref(false)

  const prefs = usePrefsStore()

  /** Книгите на избрания език (английското поле, ако го има, иначе българското) */
  function localize(b) {
    const en = prefs.locale === 'en'
    return {
      ...b,
      title: (en && b.title_en) || b.title,
      subtitle: (en && b.subtitle_en) || b.subtitle,
      description: (en && b.description_en) || b.description,
      tags: (en && b.tags_en?.length ? b.tags_en : b.tags) || [],
      tier: b.tier ?? 'public',
      exclusive: Boolean(b.exclusive),
      /** ранен достъп: книгата е само за абонати до тази дата */
      earlyUntil: b.early_access_until && new Date(b.early_access_until) > new Date() ? b.early_access_until : null,
      hasCertificate: Boolean(b.has_certificate)
    }
  }

  const items = computed(() =>
    raw.value
      .filter((b) => !HIDDEN_BOOKS.includes(b.slug) && !SOON_BOOKS.includes(b.slug)) // временно скрити
      .map(localize)
  )

  /** Книгите „Скоро“ – само за Библиотеката, не могат да се отварят */
  const soonItems = computed(() =>
    raw.value.filter((b) => SOON_BOOKS.includes(b.slug)).map((b) => ({ ...localize(b), url: null, soon: true }))
  )

  async function load(force = false) {
    if (loaded.value && !force) return items.value
    loading.value = true
    error.value = null
    try {
      if (!isConfigured) throw new Error('Supabase is not configured')
      raw.value = await fetchCatalog()
      usingFallback.value = false
      loaded.value = true
    } catch (e) {
      error.value = e.message
      // На началната страница показваме поне резервния каталог
      raw.value = FALLBACK_BOOKS
      usingFallback.value = true
    } finally {
      loading.value = false
    }
    return items.value
  }

  function bySlug(slug) {
    return items.value.find((b) => b.slug === slug)
  }

  return { items, soonItems, loaded, loading, error, usingFallback, load, bySlug }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useBooksStore, import.meta.hot))
}
