// Картинки в Studio: свиване в браузъра (webp) и качване в Supabase Storage („studio-media“)
import { supabase } from '@/lib/supabase.js'

export const MEDIA_BUCKET = 'studio-media'
export const MAX_INPUT = 15 * 1024 * 1024 // какво приемаме от потребителя преди свиване
export const KINDS = {
  cover: { maxW: 1200, maxH: 1600, quality: 0.85 }, // корица 3:4
  background: { maxW: 2400, maxH: 1600, quality: 0.8 }
}

/** File → свит Blob (webp, ако браузърът може; иначе jpeg) + размери */
export async function compressImage(file, { maxW, maxH, quality }) {
  if (!file?.type?.startsWith('image/')) throw Object.assign(new Error('not_image'), { code: 'not_image' })
  if (file.size > MAX_INPUT) throw Object.assign(new Error('too_big'), { code: 'too_big' })
  const bmp = await createImageBitmap(file).catch(() => null)
  if (!bmp) throw Object.assign(new Error('not_image'), { code: 'not_image' })
  const scale = Math.min(1, maxW / bmp.width, maxH / bmp.height)
  const w = Math.round(bmp.width * scale)
  const h = Math.round(bmp.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(bmp, 0, 0, w, h)
  bmp.close?.()
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', quality))
  const out = blob && blob.type === 'image/webp' ? blob : await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality))
  return { blob: out, width: w, height: h }
}

/** качва картинката; връща { url, path, width, height } */
export async function uploadImage(storyId, kind, file) {
  const { data: u } = await supabase.auth.getUser()
  const uid = u?.user?.id
  if (!uid) throw Object.assign(new Error('not_authenticated'), { code: 'not_authenticated' })
  const img = await compressImage(file, KINDS[kind])
  const ext = img.blob.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${uid}/${storyId}/${kind}-${Date.now().toString(36)}.${ext}`
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, img.blob, { contentType: img.blob.type, cacheControl: '31536000', upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path)
  return { url: data.publicUrl, path, width: img.width, height: img.height }
}

/** трие стария файл (без грешка, ако го няма) */
export async function removeImage(path) {
  if (!path) return
  await supabase.storage.from(MEDIA_BUCKET).remove([path]).catch(() => {})
}

/** URL → data: URL (за „Свали като сайт“ – да работи без интернет) */
export async function toDataUrl(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error('fetch_failed')
  const blob = await res.blob()
  return await new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(blob)
  })
}

/** копие на книга → копие и на снимките ѝ (иначе триенето на едната би счупило другата) */
export async function copyStoryMedia(fromId, toId, story) {
  let changed = false
  for (const box of [story.cover, story.background]) {
    if (!box?.path || !box.path.includes(`/${fromId}/`)) continue
    const to = box.path.replace(`/${fromId}/`, `/${toId}/`)
    const { error } = await supabase.storage.from(MEDIA_BUCKET).copy(box.path, to)
    if (error) continue
    box.path = to
    box.image = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(to).data.publicUrl
    changed = true
  }
  return changed
}

/** изтрита книга → изтриват се и всичките ѝ качени снимки */
export async function removeStoryMedia(storyId) {
  try {
    const { data: u } = await supabase.auth.getUser()
    const uid = u?.user?.id
    if (!uid) return
    const dir = `${uid}/${storyId}`
    const { data } = await supabase.storage.from(MEDIA_BUCKET).list(dir, { limit: 1000 })
    const paths = (data ?? []).map((f) => `${dir}/${f.name}`)
    if (paths.length) await supabase.storage.from(MEDIA_BUCKET).remove(paths)
  } catch {
    /* снимките не са критични */
  }
}
