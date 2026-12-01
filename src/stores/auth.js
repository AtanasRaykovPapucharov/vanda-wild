import { defineStore, acceptHMRUpdate } from 'pinia'
import { computed, ref } from 'vue'
import { supabase, callFunction } from '@/lib/supabase.js'
import { isConfigured, FREE_TIER, PAYMENTS_ENABLED, SITE_URL } from '@/config/app.js'
import { i18n } from '@/i18n/instance.js'

export const useAuthStore = defineStore('auth', () => {
  const session = ref(null)
  const profile = ref(null)
  const access = ref(null) // резултат от get_my_access()
  /** настройки от базата (app_settings) – напр. „Общност“ за всички */
  const flags = ref({})
  const isAdmin = ref(false)
  const ready = ref(false)
  const accessLoading = ref(false)

  let initPromise = null

  // ---------- getters ----------
  const user = computed(() => session.value?.user ?? null)
  const isLoggedIn = computed(() => Boolean(user.value))

  /** Достъп до всички книги (абонамент или доживотен) */
  const hasAllAccess = computed(() => Boolean(access.value?.all_access))
  /** „Общност“: абонатите – или всички с профил, ако админът я е отворил */
  const communityOpen = computed(() => hasAllAccess.value || Boolean(flags.value?.community_for_all))
  const allAccessSource = computed(() => access.value?.all_access_source ?? null) // 'subscription' | 'lifetime'
  const isLifetime = computed(() => allAccessSource.value === 'lifetime')
  const isSubscribed = computed(() => allAccessSource.value === 'subscription')
  const plan = computed(() => access.value?.plan ?? null) // 'monthly' | 'yearly'
  /** Още не е взел безплатната си книга (при безплатния план офертата е излишна) */
  const freeAvailable = computed(() => !FREE_TIER && Boolean(access.value?.free_available))
  /** Безплатен план: всички книги, прогрес само в браузъра */
  const onFreeTier = computed(() => FREE_TIER && !hasAllAccess.value)
  const ownedBooks = computed(() => access.value?.books ?? [])

  /** Значка „Основател“ – доживотният план */
  const isFounder = computed(() => isLifetime.value)

  const displayName = computed(
    () => profile.value?.full_name || user.value?.user_metadata?.full_name || user.value?.email || ''
  )

  /** Правото за конкретна книга: { slug, source: 'free'|'purchase'|'gift', expires_at } или null */
  function bookEntitlement(slug) {
    return ownedBooks.value.find((b) => b.slug === slug) ?? null
  }

  /**
   * Състояние на книга за потребителя:
   *  'all'    – има достъп до всички (абонамент/доживотен)
   *  'owned'  – купена завинаги
   *  'free'     – безплатната книга (с краен срок)
   *  'freeTier' – безплатен план (всички книги, прогрес в браузъра)
   *  'exclusive' – тайна книга / ранен достъп – само за абонати
   *  'locked'   – няма достъп
   * Приема slug или обекта на книгата (нужен е за тайните книги).
   */
  function bookState(bookOrSlug) {
    const slug = typeof bookOrSlug === 'string' ? bookOrSlug : bookOrSlug?.slug
    const exclusive = typeof bookOrSlug === 'object' && bookOrSlug?.exclusive
    if (hasAllAccess.value) return 'all'
    const e = bookEntitlement(slug)
    if (e) return e.expires_at ? 'free' : 'owned'
    if (exclusive) return 'exclusive'
    return FREE_TIER ? 'freeTier' : 'locked'
  }

  const canPlay = (bookOrSlug) => !['locked', 'exclusive'].includes(bookState(bookOrSlug))

  // ---------- init ----------
  function init() {
    if (initPromise) return initPromise
    initPromise = (async () => {
      if (!isConfigured) {
        ready.value = true
        return
      }
      const { data } = await supabase.auth.getSession()
      session.value = data.session
      if (session.value) await refresh()

      supabase.auth.onAuthStateChange((event, newSession) => {
        session.value = newSession
        // Supabase препоръчва да не се правят други await заявки вътре в callback-а
        setTimeout(() => {
          if (newSession && (event === 'SIGNED_IN' || event === 'USER_UPDATED')) refresh()
          if (!newSession) {
            profile.value = null
            access.value = null
            isAdmin.value = false
          }
        }, 0)
      })
      ready.value = true
    })()
    return initPromise
  }

  async function refresh() {
    await Promise.all([loadProfile(), loadAccess(), loadFlags()])
  }

  // без миграцията 20261129000000 тези функции ги няма – тогава просто остават false
  async function loadFlags() {
    const [f, a] = await Promise.all([supabase.rpc('get_app_flags'), supabase.rpc('is_admin')])
    flags.value = f.error ? {} : f.data || {}
    isAdmin.value = !a.error && a.data === true
  }

  async function loadProfile() {
    if (!user.value) return
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, created_at, credits_opt_in, credits_name')
      .eq('id', user.value.id)
      .maybeSingle()
    if (!error) profile.value = data
    else {
      // базата още е без миграцията с бонусите
      const r = await supabase.from('profiles').select('id, email, full_name, created_at').eq('id', user.value.id).maybeSingle()
      if (!r.error) profile.value = r.data
    }
  }

  async function loadAccess() {
    if (!user.value) return
    accessLoading.value = true
    try {
      const { data, error } = await supabase.rpc('get_my_access')
      if (error) throw error
      access.value = data
    } catch (e) {
      console.error('get_my_access', e)
    } finally {
      accessLoading.value = false
    }
  }

  /** Проверява достъпа на всеки 2 сек., докато условието стане вярно (след плащане) */
  async function waitForAccess(predicate, { tries = 15, interval = 2000 } = {}) {
    for (let i = 0; i < tries; i++) {
      await loadAccess()
      if (predicate()) return true
      await new Promise((r) => setTimeout(r, interval))
    }
    return false
  }

  // ---------- auth ----------
  async function signUp({ email, password, fullName, redirectPath = '/library' }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // locale → Supabase имейл шаблоните могат да са на БГ или EN (виж README)
        data: { full_name: fullName, locale: i18n.global.locale.value },
        // след потвърждението от имейла – обратно там, където е тръгнал (напр. /play/tefter)
        emailRedirectTo: `${SITE_URL}${redirectPath.startsWith('/') ? redirectPath : '/library'}`
      }
    })
    if (error) throw error
    return { needsConfirmation: !data.session }
  }

  async function signIn({ email, password }) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    await refresh()
  }

  async function signInWithGoogle(redirectPath = '/library') {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${SITE_URL}${redirectPath}` }
    })
    if (error) throw error
  }

  async function sendPasswordReset(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${SITE_URL}/reset-password`
    })
    if (error) throw error
  }

  async function updatePassword(password) {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error
  }

  async function updateName(fullName) {
    const { error } = await supabase.from('profiles').update({ full_name: fullName }).eq('id', user.value.id)
    if (error) throw error
    await loadProfile()
  }

  /** Името ти в благодарностите на книгите */
  async function updateCredits({ optIn, name }) {
    const { error } = await supabase
      .from('profiles')
      .update({ credits_opt_in: optIn, credits_name: name?.trim() || null })
      .eq('id', user.value.id)
    if (error) throw error
    await loadProfile()
  }

  async function signOut() {
    await supabase.auth.signOut()
    session.value = null
    profile.value = null
    access.value = null
    isAdmin.value = false
  }

  // ---------- покупки ----------
  const stripeLocale = () => i18n.global.locale.value

  function assertPayments() {
    if (PAYMENTS_ENABLED) return
    const err = new Error('payments_disabled')
    err.code = 'payments_disabled'
    throw err
  }

  /** product: 'book' | 'monthly' | 'yearly' | 'lifetime' */
  async function checkout(product, slug) {
    assertPayments()
    const { url } = await callFunction('create-checkout-session', { product, slug, locale: stripeLocale() })
    window.location.assign(url)
  }

  async function openBillingPortal() {
    assertPayments()
    const { url } = await callFunction('create-portal-session', { locale: stripeLocale() })
    window.location.assign(url)
  }

  /** Безплатната книга (по една на профил, за 1 месец) */
  async function claimFreeBook(slug) {
    const { data, error } = await supabase.rpc('claim_free_book', { p_slug: slug })
    if (error) {
      const err = new Error(error.message)
      err.code = error.message // claim_free_book() връща код като текст: free_already_used, ...
      throw err
    }
    await loadAccess()
    return data
  }

  /** Краткотраен линк към книгата (с подписан токен) за избрания читателски профил */
  async function getBookLaunchUrl(slug, path = '/', profileId) {
    const { url } = await callFunction('book-token', { slug, path, ...(profileId ? { profileId } : {}) })
    return url
  }

  return {
    session,
    profile,
    access,
    ready,
    accessLoading,
    user,
    isLoggedIn,
    hasAllAccess,
    communityOpen,
    flags,
    isAdmin,
    loadFlags,
    allAccessSource,
    isLifetime,
    isSubscribed,
    isFounder,
    plan,
    freeAvailable,
    onFreeTier,
    ownedBooks,
    displayName,
    bookEntitlement,
    bookState,
    canPlay,
    init,
    refresh,
    loadAccess,
    waitForAccess,
    signUp,
    signIn,
    signInWithGoogle,
    sendPasswordReset,
    updatePassword,
    updateName,
    updateCredits,
    signOut,
    checkout,
    openBillingPortal,
    claimFreeBook,
    getBookLaunchUrl
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
