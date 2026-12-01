import Stripe from 'npm:stripe@^23'
import { type User } from 'npm:@supabase/supabase-js@2'
import { requireEnv } from './http.ts'
import { supabaseAdmin } from './admin.ts'

export * from './admin.ts'

export const stripe = new Stripe(requireEnv('STRIPE_SECRET_KEY'), {
  httpClient: Stripe.createFetchHttpClient()
})

export const SITE_URL = requireEnv('SITE_URL').replace(/\/+$/, '')

/** Stripe Price ID-та от secrets (проверяват се при покупка, не при старт на функцията) */
export const PRICES = {
  book: Deno.env.get('STRIPE_PRICE_BOOK') ?? '',
  monthly: Deno.env.get('STRIPE_PRICE_MONTHLY') ?? '',
  yearly: Deno.env.get('STRIPE_PRICE_YEARLY') ?? '',
  lifetime: Deno.env.get('STRIPE_PRICE_LIFETIME') ?? ''
} as const

export type Product = keyof typeof PRICES

/** Връща или създава Stripe клиент за потребителя */
export async function ensureCustomer(user: User, profile: { stripe_customer_id: string | null; full_name: string | null }) {
  if (profile.stripe_customer_id) return profile.stripe_customer_id
  const customer = await stripe.customers.create(
    {
      email: user.email ?? undefined,
      name: profile.full_name ?? undefined,
      metadata: { supabase_user_id: user.id }
    },
    { idempotencyKey: `customer-${user.id}` }
  )
  const { error } = await supabaseAdmin
    .from('profiles')
    .update({ stripe_customer_id: customer.id })
    .eq('id', user.id)
  if (error) throw error
  return customer.id
}

export async function getProfile(userId: string) {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('id, email, full_name, trial_ends_at, stripe_customer_id')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data
}
