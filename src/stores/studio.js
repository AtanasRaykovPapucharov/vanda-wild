// Game Book Studio – книгите-игри на автора (таблица stories)
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase.js'
import { mainLang, newStory, normalizeStory, txt } from '@/builder/format.js'
import { autoLayout } from '@/builder/layout.js'
import { copyStoryMedia, removeStoryMedia } from '@/builder/media.js'

const COLS = 'id, title, subtitle, data, visibility, review_status, review_note, published_at, created_at, updated_at'
const LIST_COLS = 'id, title, subtitle, data->cover, visibility, review_status, published_at, updated_at'

export const useStudioStore = defineStore('studio', () => {
  const list = ref([])
  const loaded = ref(false)

  async function load() {
    const { data, error } = await supabase.from('stories').select(LIST_COLS).order('updated_at', { ascending: false })
    if (error) throw error
    list.value = data ?? []
    loaded.value = true
    return list.value
  }

  async function get(id) {
    const { data, error } = await supabase.from('stories').select(COLS).eq('id', id).maybeSingle()
    if (error) throw error
    if (!data) return null
    data.data = normalizeStory(data.data)
    return data
  }

  /** колоните title/subtitle са на основния език (за списъка); data пази и двата */
  const cols = (story) => {
    const m = mainLang(story)
    return { title: txt(story.title, m, m).slice(0, 120), subtitle: txt(story.subtitle, m, m).slice(0, 160) }
  }

  /** pick(key) → { bg, en } – примерните текстове на двата езика */
  async function create({ lang, pick }) {
    const story = autoLayout(newStory({ lang, pick }))
    const { data, error } = await supabase
      .from('stories')
      .insert({ ...cols(story), data: story })
      .select('id')
      .single()
    if (error) throw error
    return data.id
  }

  async function save(id, story) {
    const { error } = await supabase
      .from('stories')
      .update({ ...cols(story), data: story })
      .eq('id', id)
    if (error) throw error
  }

  async function duplicate(id, suffix) {
    const s = await get(id)
    if (!s) return null
    const story = JSON.parse(JSON.stringify(s.data))
    for (const l of Object.keys(story.title)) if (story.title[l]) story.title[l] = `${story.title[l]} ${suffix}`.slice(0, 120)
    const { data, error } = await supabase.from('stories').insert({ ...cols(story), data: story }).select('id').single()
    if (error) throw error
    if (await copyStoryMedia(id, data.id, story)) await save(data.id, story).catch(() => {})
    return data.id
  }

  /** внася готова книга-игра (JSON във формата на Studio); връща новото id */
  async function importStory(raw) {
    if (!raw || typeof raw !== 'object' || !raw.parts || !raw.chapters) throw new Error('bad_story')
    const story = normalizeStory(JSON.parse(JSON.stringify(raw)))
    // без позиции на картата → подреди
    if (Object.values(story.parts).every((p) => !p.pos.x && !p.pos.y)) autoLayout(story)
    const { data, error } = await supabase.from('stories').insert({ ...cols(story), data: story }).select('id').single()
    if (error) throw error
    return data.id
  }

  /** сваля книгата-игра като .json файл */
  async function exportStory(id) {
    const s = await get(id)
    if (!s) return
    const blob = new Blob([JSON.stringify(s.data, null, 1)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${(s.title || 'gamebook').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.gamebook.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  // ---------- публикуване ----------
  /** private | link | public – копира черновата като публикувано копие */
  async function publish(id, visibility) {
    const { data, error } = await supabase.rpc('publish_story', { p_id: id, p_visibility: visibility })
    if (error) throw error
    const row = list.value.find((s) => s.id === id)
    if (row) Object.assign(row, data)
    return data
  }

  /** само мета-данните за публикуването (без съдържанието) */
  async function meta(id) {
    const { data, error } = await supabase.from('stories').select(LIST_COLS).eq('id', id).maybeSingle()
    if (error) throw error
    return data
  }

  async function stats(id) {
    const { data, error } = await supabase.rpc('story_stats', { p_story: id })
    if (error) throw error
    return data
  }

  /** за четене: публикуваното копие (или черновата за автора, ако draft) */
  async function forReading(id, draft = false) {
    const { data, error } = await supabase.rpc('get_story_for_reading', { p_id: id, p_draft: draft })
    if (error) throw error
    if (!data) return null
    data.data = normalizeStory(data.data)
    return data
  }

  async function progress(id) {
    const { data, error } = await supabase.from('story_progress').select('state, endings').eq('story_id', id).maybeSingle()
    if (error) throw error
    return data
  }

  async function saveProgress(id, state, ending = null) {
    const { data, error } = await supabase.rpc('save_story_progress', { p_story: id, p_state: state, p_ending: ending })
    if (error) throw error
    return data
  }

  async function remove(id) {
    const { error } = await supabase.from('stories').delete().eq('id', id)
    if (error) throw error
    removeStoryMedia(id)
    list.value = list.value.filter((s) => s.id !== id)
  }

  return { list, loaded, load, get, create, save, duplicate, importStory, exportStory, publish, meta, stats, forReading, progress, saveProgress, remove }
})
