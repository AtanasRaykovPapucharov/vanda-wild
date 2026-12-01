// POST /functions/v1/stripe-webhook   (verify_jwt = false – вика го Stripe, не браузърът)
//
//  * абонаменти (месечен/годишен)      → public.subscriptions
//  * еднократни покупки (книга/доживотен) → public.entitlements
//  * възстановени плащания              → entitlements.revoked_at

import Stripe from 'npm:stripe@^23'
import { requireEnv } from '../_shared/http.ts'
import { PRICES, stripe, supabaseAdmin } from '../_shared/clients.ts'

const WEBHOOK_SECRET = requireEnv('STRIPE_WEBHOOK_SECRET')
const cryptoProvider = Stripe.createSubtleCryptoProvider()

const toIso = (sec?: number | null) => (sec ? new Date(sec * 1000).toISOString() : null)
const idOf = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : (v?.id ?? null))

async function userIdForCustomer(customerId: string | null): Promise<string | null> {
  if (!customerId) return null
  const { data } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle()
  return data?.id ?? null
}

// ---------------- абонаменти ----------------
async function upsertSubscription(sub: Stripe.Subscription) {
  const customerId = idOf(sub.customer)!
  const userId = sub.metadata?.supabase_user_id || (await userIdForCustomer(customerId))
  if (!userId) {
    console.warn('No user for subscription', sub.id)
    return
  }

  const item = sub.items?.data?.[0]
  // От API 2025-03-31 периодът е на ниво item; пазим и стария път
  // deno-lint-ignore no-explicit-any
  const periodEnd = (item as any)?.current_period_end ?? (sub as any).current_period_end ?? null
  const priceId = item?.price?.id ?? null
  const plan = priceId === PRICES.yearly ? 'yearly' : priceId === PRICES.monthly ? 'monthly' : null

  const { error } = await supabaseAdmin.from('subscriptions').upsert(
    {
      id: sub.id,
      user_id: userId,
      stripe_customer_id: customerId,
      status: sub.status,
      price_id: priceId,
      plan,
      current_period_end: toIso(periodEnd),
      trial_end: toIso(sub.trial_end),
      cancel_at_period_end: Boolean(sub.cancel_at_period_end || sub.cancel_at),
      canceled_at: toIso(sub.canceled_at)
    },
    { onConflict: 'id' }
  )
  if (error) throw error
}

// ---------------- еднократни покупки ----------------
async function grantFromSession(session: Stripe.Checkout.Session) {
  if (session.mode !== 'payment' || session.payment_status !== 'paid') return

  const product = session.metadata?.product
  const userId =
    session.metadata?.supabase_user_id || session.client_reference_id || (await userIdForCustomer(idOf(session.customer)))
  if (!userId || (product !== 'book' && product !== 'lifetime')) {
    console.warn('Cannot grant from session', session.id, product)
    return
  }

  const row =
    product === 'book'
      ? { scope: 'book', book_slug: session.metadata?.book_slug, source: 'purchase' }
      : { scope: 'all', book_slug: null, source: 'lifetime' }

  // upsert по session id → повторно изпратено събитие не създава второ право
  const { error } = await supabaseAdmin.from('entitlements').upsert(
    {
      user_id: userId,
      ...row,
      expires_at: null,
      stripe_checkout_session_id: session.id,
      stripe_payment_intent_id: idOf(session.payment_intent),
      amount_total: session.amount_total,
      currency: session.currency
    },
    { onConflict: 'stripe_checkout_session_id', ignoreDuplicates: true }
  )
  if (error) throw error

  // Купил е доживотен достъп → спираме абонамента в края на платения период
  if (product === 'lifetime') {
    const { data: subs } = await supabaseAdmin
      .from('subscriptions')
      .select('id')
      .eq('user_id', userId)
      .in('status', ['active', 'trialing', 'past_due'])
    for (const s of subs ?? []) {
      const updated = await stripe.subscriptions.update(s.id, { cancel_at_period_end: true })
      await upsertSubscription(updated)
    }
  }
}

async function revokeForRefund(charge: Stripe.Charge) {
  // само при пълно възстановяване
  if (!charge.refunded) return
  const pi = idOf(charge.payment_intent)
  if (!pi) return
  const { error } = await supabaseAdmin
    .from('entitlements')
    .update({ revoked_at: new Date().toISOString() })
    .eq('stripe_payment_intent_id', pi)
    .is('revoked_at', null)
  if (error) throw error
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const signature = req.headers.get('Stripe-Signature')
  const body = await req.text()

  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature ?? '', WEBHOOK_SECRET, undefined, cryptoProvider)
  } catch (err) {
    console.error('Invalid signature', (err as Error).message)
    return new Response('Invalid signature', { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.mode === 'subscription' && session.subscription) {
          await upsertSubscription(await stripe.subscriptions.retrieve(idOf(session.subscription)!))
        } else {
          await grantFromSession(session)
        }
        break
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
      case 'customer.subscription.paused':
      case 'customer.subscription.resumed': {
        // най-новото състояние – събитията може да пристигнат в разбъркан ред
        const obj = event.data.object as Stripe.Subscription
        await upsertSubscription(await stripe.subscriptions.retrieve(obj.id))
        break
      }
      case 'charge.refunded':
        await revokeForRefund(event.data.object as Stripe.Charge)
        break
      default:
        break
    }
  } catch (err) {
    console.error('Webhook handler failed for', event.type, err)
    return new Response('Webhook handler failed', { status: 500 }) // Stripe ще опита пак
  }

  return new Response(JSON.stringify({ received: true }), { headers: { 'Content-Type': 'application/json' } })
})
