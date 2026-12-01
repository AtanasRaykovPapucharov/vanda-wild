import { createClient, type User } from 'npm:@supabase/supabase-js@2'
import { HttpError, requireEnv } from './http.ts'

// Общото за всички функции, без Stripe (gbh-api и book-token не се нуждаят от Stripe ключ)

/**
 * Сървърният ключ. Supabase го подава автоматично:
 *   новият secret ключ (sb_secret_…) в SUPABASE_SECRET_KEYS = {"default":"sb_secret_…"}
 *   или старият service_role в SUPABASE_SERVICE_ROLE_KEY (отпада в края на 2026).
 * По желание може да се зададе ръчно като secret SUPABASE_SECRET_KEY.
 */
function serverKey(): string {
  const own = Deno.env.get('SUPABASE_SECRET_KEY')
  if (own) return own
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>
    if (keys.default) return keys.default
  } catch {
    /* не е JSON */
  }
  return requireEnv('SUPABASE_SERVICE_ROLE_KEY')
}

export const supabaseAdmin = createClient(requireEnv('SUPABASE_URL'), serverKey(), {
  auth: { persistSession: false, autoRefreshToken: false }
})

/** Проверява Bearer токена от браузъра и връща потребителя. */
export async function requireUser(req: Request): Promise<User> {
  const auth = req.headers.get('Authorization') ?? ''
  const token = auth.replace(/^Bearer\s+/i, '')
  if (!token) throw new HttpError(401, 'unauthorized', 'Не си влязъл в профила си.')
  const { data, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !data.user) throw new HttpError(401, 'unauthorized', 'Сесията е изтекла. Влез отново.')
  return data.user
}

export type Access = {
  all_access: boolean
  all_access_source: 'subscription' | 'lifetime' | null
  all_access_until: string | null
  has_access: boolean
  books: { slug: string; source: 'free' | 'purchase' | 'gift'; expires_at: string | null }[]
  free_available: boolean
  plan: 'monthly' | 'yearly' | null
  current_period_end?: string | null
  subscription_status: string | null
  has_customer: boolean
}

export type BookAccess = {
  has_access: boolean
  until: string | null // null = без срок
  source?: string
  subscriber?: boolean
  reason?: 'not_found' | 'subscription_required' | 'no_access'
}

/** Безплатният план (всички публични книги, прогрес само в браузъра). По подразбиране – включен. */
export const FREE_TIER = (Deno.env.get('FREE_TIER') ?? 'true') !== 'false'

export async function getAccess(userId: string): Promise<Access> {
  const { data, error } = await supabaseAdmin.rpc('access_for_user', { p_user: userId })
  if (error) throw error
  return data as Access
}

export async function getBookAccess(userId: string, slug: string, freeTier = false): Promise<BookAccess> {
  const { data, error } = await supabaseAdmin.rpc('book_access_for_user', {
    p_user: userId,
    p_slug: slug,
    p_free_tier: freeTier
  })
  if (error) throw error
  return data as BookAccess
}

