// POST /functions/v1/gbh-api   Authorization: Bearer <gbh_api токен от book-token>
// body: { action: string, ...параметри }
//
// Вика се от книгите-игри (през book-sdk/gbh.js). Всяко действие проверява наново
// дали собственикът на профила има абонамент – след изтичане спира веднага.
//
//   me                      → { profile, subscriber, cloud, plan, book }    (всички)
//   credits                 → { credits: [{ name, tier }] }                 (всички)
//   progress.get  {slot?}   → { saves: [{ slot, data, client_updated_at }] } (абонати; всички при CLOUD_SAVE_FOR_ALL)
//   progress.put  {slot, data, client_updated_at}
//                           → { saved: true } | { saved: false, server: {...} }  (по-новото печели)
//   ending        {id}      → { found, total, new }
//   complete      {score?}  → { id, certificate_url? }
//   track         {events: [{ kind: 'heartbeat'|'chapter'|'task', ref?, correct? }]}

import { allowAnyOrigin, handler, HttpError, json } from '../_shared/http.ts'
import { supabaseAdmin } from '../_shared/admin.ts'
import { verifyApiToken } from '../_shared/tokens.ts'

allowAnyOrigin()

const HUB_URL = (Deno.env.get('SITE_URL') ?? '').replace(/\/+$/, '')
const SLOT = /^[a-zA-Z0-9_.-]{1,40}$/
const REF = /^[\w.:\-/ ]{1,80}$/u
const MAX_SAVE_BYTES = 256 * 1024
const MAX_EVENTS = 50
const MAX_SLOTS = 10 // записи на профил за една книга

// ВРЕМЕННО: облачният прогрес и за профили без абонамент (докато плащанията са изключени).
// По подразбиране прогресът на всички се пази в базата. Secret CLOUD_SAVE_FOR_ALL=false го прави отново бонус за абонати.
const CLOUD_SAVE_FOR_ALL = (Deno.env.get('CLOUD_SAVE_FOR_ALL') ?? 'true') !== 'false'

type Body = Record<string, unknown> & { action?: string }

Deno.serve(
  handler(async (req) => {
    if (req.method !== 'POST') throw new HttpError(405, 'method_not_allowed')
    const raw = await req.text()
    if (raw.length > MAX_SAVE_BYTES + 4096) throw new HttpError(413, 'too_large', 'Записът е твърде голям.')
    let body: Body
    try {
      body = JSON.parse(raw || '{}')
    } catch {
      throw new HttpError(400, 'bad_request', 'Invalid JSON')
    }

    const action = String(body.action ?? '')

    // Публично: списъкът с благодарности (за страницата „Благодарим на“ в книгата)
    if (action === 'credits') {
      const { data, error } = await supabaseAdmin.rpc('get_credits')
      if (error) throw error
      return json(req, { credits: data ?? [] })
    }

    const claims = await verifyApiToken(req)

    const { data: profile } = await supabaseAdmin
      .from('reader_profiles')
      .select('id, name, avatar, color, is_owner')
      .eq('id', claims.profileId)
      .eq('owner_id', claims.userId)
      .maybeSingle()
    if (!profile) throw new HttpError(401, 'unauthorized', 'Профилът вече не съществува.')

    const { data: plan, error: planErr } = await supabaseAdmin.rpc('plan_of', { p_user: claims.userId })
    if (planErr) throw planErr
    const subscriber = plan !== null
    const cloud = subscriber || CLOUD_SAVE_FOR_ALL

    if (action === 'me') {
      const { data: book } = await supabaseAdmin
        .from('books')
        .select('slug, has_certificate')
        .eq('slug', claims.slug)
        .maybeSingle()
      return json(req, {
        profile: { id: profile.id, name: profile.name, avatar: profile.avatar, color: profile.color, is_owner: profile.is_owner },
        subscriber,
        cloud,
        plan,
        founder: plan === 'lifetime',
        book: book ?? { slug: claims.slug, has_certificate: false },
        hub_url: HUB_URL || null
      })
    }

    const isProgress = action === 'progress.get' || action === 'progress.put'
    if (!subscriber && !(cloud && isProgress)) {
      throw new HttpError(402, 'subscription_required', 'Тази възможност е за абонати.')
    }

    const base = { profile_id: profile.id, book_slug: claims.slug }

    switch (action) {
      case 'progress.get': {
        let q = supabaseAdmin
          .from('book_progress')
          .select('slot, data, client_updated_at')
          .eq('profile_id', profile.id)
          .eq('book_slug', claims.slug)
        if (body.slot !== undefined) {
          if (typeof body.slot !== 'string' || !SLOT.test(body.slot)) throw new HttpError(400, 'bad_request', 'slot')
          q = q.eq('slot', body.slot)
        }
        const { data, error } = await q
        if (error) throw error
        return json(req, { saves: data ?? [] })
      }

      case 'progress.put': {
        const slot = body.slot ?? 'main'
        if (typeof slot !== 'string' || !SLOT.test(slot)) throw new HttpError(400, 'bad_request', 'slot')
        if (body.data === undefined || body.data === null) throw new HttpError(400, 'bad_request', 'data')
        const clientAt = new Date(String(body.client_updated_at ?? ''))
        if (Number.isNaN(clientAt.getTime())) throw new HttpError(400, 'bad_request', 'client_updated_at')
        // Не приемаме дати от бъдещето (развален часовник на устройството)
        const at = new Date(Math.min(clientAt.getTime(), Date.now() + 60_000))

        const { data: existing } = await supabaseAdmin
          .from('book_progress')
          .select('slot, data, client_updated_at')
          .eq('profile_id', profile.id)
          .eq('book_slug', claims.slug)
          .eq('slot', slot)
          .maybeSingle()
        if (existing && new Date(existing.client_updated_at) > at && body.force !== true) {
          return json(req, { saved: false, server: existing })
        }
        if (!existing) {
          const { count } = await supabaseAdmin
            .from('book_progress')
            .select('*', { count: 'exact', head: true })
            .eq('profile_id', profile.id)
            .eq('book_slug', claims.slug)
          if ((count ?? 0) >= MAX_SLOTS) throw new HttpError(400, 'too_many_slots', `Най-много ${MAX_SLOTS} записа на книга.`)
        }

        const { error } = await supabaseAdmin
          .from('book_progress')
          .upsert({ ...base, slot, data: body.data, client_updated_at: at.toISOString(), updated_at: new Date().toISOString() })
        if (error) {
          if (error.code === '23514') throw new HttpError(413, 'too_large', 'Записът е твърде голям.')
          throw error
        }
        return json(req, { saved: true, client_updated_at: at.toISOString() })
      }

      case 'ending': {
        const id = body.id
        if (typeof id !== 'string' || !REF.test(id)) throw new HttpError(400, 'bad_request', 'id')
        const { data: inserted, error } = await supabaseAdmin
          .from('found_endings')
          .upsert({ ...base, ending_id: id }, { onConflict: 'profile_id,book_slug,ending_id', ignoreDuplicates: true })
          .select('ending_id')
        if (error) {
          if (error.code === '23503') throw new HttpError(400, 'unknown_ending', `Unknown ending "${id}" – add it to book_endings`)
          throw error
        }
        const [{ count: found }, { count: total }] = await Promise.all([
          supabaseAdmin.from('found_endings').select('*', { count: 'exact', head: true }).eq('profile_id', profile.id).eq('book_slug', claims.slug),
          supabaseAdmin.from('book_endings').select('*', { count: 'exact', head: true }).eq('book_slug', claims.slug)
        ])
        return json(req, { found: found ?? 0, total: total ?? 0, new: (inserted?.length ?? 0) > 0 })
      }

      case 'complete': {
        const score = body.score === undefined || body.score === null ? null : Math.round(Number(body.score))
        if (score !== null && !(score >= 0 && score <= 100)) throw new HttpError(400, 'bad_request', 'score 0–100')

        const { data: prev } = await supabaseAdmin
          .from('book_completions')
          .select('id, score')
          .eq('profile_id', profile.id)
          .eq('book_slug', claims.slug)
          .maybeSingle()
        let id = prev?.id as string | undefined
        if (!prev) {
          const { data, error } = await supabaseAdmin.from('book_completions').insert({ ...base, score }).select('id').single()
          if (error) throw error
          id = data.id
        } else if (score !== null && (prev.score === null || score > prev.score)) {
          // пазим най-добрия резултат и първата дата на завършване
          const { error } = await supabaseAdmin.from('book_completions').update({ score }).eq('id', prev.id)
          if (error) throw error
        }
        const { data: book } = await supabaseAdmin.from('books').select('has_certificate').eq('slug', claims.slug).single()
        return json(req, {
          id,
          certificate_url: book?.has_certificate && HUB_URL ? `${HUB_URL}/certificate/${id}` : null
        })
      }

      case 'track': {
        const events = Array.isArray(body.events) ? body.events.slice(0, MAX_EVENTS) : []
        const rows: Record<string, unknown>[] = []
        let heartbeat = false
        for (const e of events as Record<string, unknown>[]) {
          const kind = e?.kind
          if (kind === 'heartbeat') {
            heartbeat = true // най-много 1 на заявка
            continue
          }
          if (kind !== 'chapter' && kind !== 'task') continue
          if (typeof e.ref !== 'string' || !REF.test(e.ref)) continue
          rows.push({ ...base, kind, ref: e.ref, correct: kind === 'task' ? e.correct === true : null })
        }
        if (heartbeat) {
          // 1 heartbeat = 1 минута игра; приемаме най-много един на ~50 секунди
          const since = new Date(Date.now() - 50_000).toISOString()
          const { count } = await supabaseAdmin
            .from('play_events')
            .select('*', { count: 'exact', head: true })
            .eq('profile_id', profile.id)
            .eq('kind', 'heartbeat')
            .gte('created_at', since)
          if (!count) rows.push({ ...base, kind: 'heartbeat', ref: null, correct: null })
        }
        if (rows.length) {
          const { error } = await supabaseAdmin.from('play_events').insert(rows)
          if (error) throw error
        }
        return json(req, { accepted: rows.length })
      }

      default:
        throw new HttpError(400, 'bad_action', `Unknown action "${action}"`)
    }
  })
)
