// POST /functions/v1/book-token   body: { slug: string, path?: string, profileId?: string }
// Ако потребителят има достъп до книгата, връща URL към нея с:
//   ?gbh_token=<2 мин>  – за book-guard middleware-а (ако книгата е защитена)
//   ?gbh_api=<7 дни>    – за SDK-то в книгата (облачен прогрес, краища, отчет…)
// Токените са вързани за книгата (aud) и за избрания читателски профил (pid).

import { handler, HttpError, json } from '../_shared/http.ts'
import { FREE_TIER, getBookAccess, requireUser, supabaseAdmin } from '../_shared/admin.ts'
import { signApiToken, signHandoff } from '../_shared/tokens.ts'

const MAX_SESSION_SEC = 12 * 60 * 60 // бисквитката в книгата – най-много 12 часа
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

Deno.serve(
  handler(async (req) => {
    const user = await requireUser(req)
    const { slug, path, profileId } = (await req.json().catch(() => ({}))) as {
      slug?: string
      path?: string
      profileId?: string
    }

    if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw new HttpError(400, 'bad_request', 'Невалидна книга.')
    if (profileId !== undefined && (typeof profileId !== 'string' || !UUID.test(profileId))) {
      throw new HttpError(400, 'bad_request', 'Невалиден профил.')
    }

    const { data: book } = await supabaseAdmin
      .from('books')
      .select('slug, url, is_published')
      .eq('slug', slug)
      .maybeSingle()
    if (!book || !book.is_published) throw new HttpError(404, 'not_found', 'Няма такава книга.')

    // абонамент, доживотен, купена/подарена книга или безплатният план (без тайните книги)
    const access = await getBookAccess(user.id, slug, FREE_TIER)
    if (!access.has_access) {
      if (access.reason === 'subscription_required') {
        throw new HttpError(402, 'subscription_required', 'Тази книга е само за абонати.')
      }
      throw new HttpError(402, 'no_access', 'No access to this book')
    }

    // Читателски профил: избраният (ако е мой) или основният
    let q = supabaseAdmin.from('reader_profiles').select('id, name, avatar, color').eq('owner_id', user.id)
    q = profileId ? q.eq('id', profileId) : q.eq('is_owner', true)
    const { data: profile } = await q.maybeSingle()
    if (!profile) throw new HttpError(404, 'profile_not_found', 'Няма такъв профил.')

    const now = Math.floor(Date.now() / 1000)
    const accessUntil = access.until ? Math.floor(new Date(access.until).getTime() / 1000) : now + MAX_SESSION_SEC
    // Сесията в книгата не надживява правото (абонамент / безплатен месец)
    const sessionExp = Math.max(now + 60, Math.min(accessUntil, now + MAX_SESSION_SEC))

    const [handoff, api] = await Promise.all([
      signHandoff(user.id, book.slug, sessionExp),
      signApiToken(user.id, profile.id, book.slug)
    ])

    // Позволяваме само относителен път в същата книга
    const safePath = typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') ? path : '/'
    const url = new URL(safePath, book.url.replace(/\/+$/, '') + '/')
    url.searchParams.set('gbh_token', handoff)
    url.searchParams.set('gbh_api', api)

    return json(req, { url: url.toString(), profile, subscriber: access.subscriber === true })
  })
)
