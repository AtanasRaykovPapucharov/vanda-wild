import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_ANON_KEY, isConfigured } from '@/config/app.js'

if (!isConfigured) {
  console.warn(
    '[Game Book Hub] Липсват QCLI_SUPABASE_URL / QCLI_SUPABASE_ANON_KEY. Копирай .env.example като .env и ги попълни.'
  )
}

// Линкове от имейл: Supabase чете и изчиства #хеша при старта, затова го запомняме преди това.
const urlHash = new URLSearchParams(typeof window !== 'undefined' ? window.location.hash.slice(1) : '')
/** true, ако страницата е отворена от линк „Нова парола“ (дори Supabase да ни е върнал на началната) */
export const RECOVERY_FROM_URL = urlHash.get('type') === 'recovery'
/** грешка от линка в имейла, напр. otp_expired (изтекъл или вече отворен линк) */
export const AUTH_URL_ERROR = urlHash.get('error_code') || urlHash.get('error') || ''

export const supabase = createClient(
  SUPABASE_URL || 'http://localhost:54321',
  SUPABASE_ANON_KEY || 'missing-key',
  {
    auth: {
      // implicit: линковете от имейл (потвърждение, нова парола) работят
      // и когато се отворят на друго устройство (PKCE изисква същия браузър)
      flowType: 'implicit',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
)

/**
 * Извиква Supabase Edge Function и връща data или хвърля грешка с четим текст.
 */
export async function callFunction(name, body = {}) {
  const { data, error } = await supabase.functions.invoke(name, { body })
  if (error) {
    let message = error.message
    let code
    try {
      // FunctionsHttpError пази оригиналния Response в error.context
      const payload = await error.context?.json?.()
      if (payload?.error) message = payload.message || payload.error
      code = payload?.error
    } catch {
      /* тялото не е JSON */
    }
    const err = new Error(message)
    err.code = code
    throw err
  }
  return data
}

/**
 * Извиква SQL функция (RPC). Кодовете от `raise exception 'subscription_required'` стават err.code,
 * за да ги преведе useErrorText().
 */
export async function rpc(name, args = {}) {
  const { data, error } = await supabase.rpc(name, args)
  if (error) {
    const err = new Error(error.message)
    err.code = /^[a-z_]+$/.test(error.message) ? error.message : error.code
    throw err
  }
  return data
}
