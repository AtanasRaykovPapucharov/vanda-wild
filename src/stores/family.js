// Читателски профили („семейни профили“): основният + до 4 деца при абонамент.
// Активният профил се помни на устройството – с него се отварят книгите.
import { defineStore, acceptHMRUpdate } from 'pinia'
import { computed, ref, watch } from 'vue'
import { LocalStorage } from 'quasar'
import { supabase } from '@/lib/supabase.js'
import { isConfigured } from '@/config/app.js'
import { useAuthStore } from './auth.js'

export const MAX_PROFILES = 5 // ти + 4 деца
const ACTIVE_KEY = 'gbh.profile'
const COLS = 'id, name, avatar, color, is_owner, created_at, face'

export const COLORS = ['#8c9cff', '#5fe0b5', '#f5c06b', '#ff8fa8', '#6cc8ff', '#c79bff', '#ff9d5c']

export const useFamilyStore = defineStore('family', () => {
  const auth = useAuthStore()
  const profiles = ref([])
  const loaded = ref(false)
  const loading = ref(false)
  const activeId = ref(LocalStorage.getItem(ACTIVE_KEY) || null)

  const limit = computed(() => (auth.hasAllAccess ? MAX_PROFILES : 1))
  const canAdd = computed(() => profiles.value.length < limit.value)
  const owner = computed(() => profiles.value.find((p) => p.is_owner) ?? null)
  const active = computed(() => profiles.value.find((p) => p.id === activeId.value) ?? owner.value)

  async function load(force = false) {
    if (!isConfigured || !auth.isLoggedIn) return []
    if (loaded.value && !force) return profiles.value
    loading.value = true
    try {
      const query = (cols) =>
        supabase
          .from('reader_profiles')
          .select(cols)
          .order('is_owner', { ascending: false })
          .order('created_at', { ascending: true })
      let { data, error } = await query(COLS)
      // базата още е без миграцията с лицата
      if (error) ({ data, error } = await query(COLS.replace(', face', '')))
      if (error) throw error
      profiles.value = data ?? []
      loaded.value = true
      if (activeId.value && !profiles.value.some((p) => p.id === activeId.value)) setActive(null)
    } catch (e) {
      console.warn('reader_profiles', e.message)
      profiles.value = []
    } finally {
      loading.value = false
    }
    return profiles.value
  }

  function setActive(id) {
    activeId.value = id
    if (id) LocalStorage.set(ACTIVE_KEY, id)
    else LocalStorage.remove(ACTIVE_KEY)
  }

  function toError(error) {
    const err = new Error(error.message)
    err.code = (/profile_limit|parent_consent_required/.exec(error.message) || [])[0] || error.code
    return err
  }

  /** consent: родителят потвърждава съгласие (базата го изисква за детски профили) */
  async function add({ name, avatar, color, consent }) {
    const row = { owner_id: auth.user.id, name: name.trim(), avatar, color }
    if (consent) row.parent_consent_at = new Date().toISOString() // точното време го слага базата
    const { data, error } = await supabase
      .from('reader_profiles')
      .insert(row)
      .select(COLS)
      .single()
    if (error) throw toError(error)
    profiles.value.push(data)
    return data
  }

  async function update(id, patch) {
    const { data, error } = await supabase
      .from('reader_profiles')
      .update({ name: patch.name?.trim(), avatar: patch.avatar, color: patch.color })
      .eq('id', id)
      .select(COLS)
      .single()
    if (error) throw toError(error)
    const i = profiles.value.findIndex((p) => p.id === id)
    if (i >= 0) profiles.value[i] = data
  }

  /** Лицето на профила от редактора (null = лицето по подразбиране) */
  async function setFace(id, face) {
    const { data, error } = await supabase.from('reader_profiles').update({ face }).eq('id', id).select(COLS).single()
    if (error) throw toError(error)
    const i = profiles.value.findIndex((p) => p.id === id)
    if (i >= 0) profiles.value[i] = data
  }

  async function remove(id) {
    const { error } = await supabase.from('reader_profiles').delete().eq('id', id)
    if (error) throw toError(error)
    profiles.value = profiles.value.filter((p) => p.id !== id)
    if (activeId.value === id) setActive(null)
  }

  // при изход/смяна на потребител
  watch(
    () => auth.user?.id,
    () => {
      profiles.value = []
      loaded.value = false
    }
  )

  return { profiles, loaded, loading, activeId, active, owner, limit, canAdd, load, setActive, add, update, setFace, remove }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useFamilyStore, import.meta.hot))
}
