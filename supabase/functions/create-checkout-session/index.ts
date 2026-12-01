// POST /functions/v1/create-checkout-session
// body: { product: 'book' | 'monthly' | 'yearly' | 'lifetime', slug?: string, locale?: 'bg' | 'en' }
//
//   book     – еднократно плащане, доживотен достъп до една книга (slug е задължителен)
//   monthly  – месечен абонамент за всички книги
//   yearly   – годишен абонамент за всички книги
//   lifetime – еднократно плащане, доживотен достъп до всички книги

import type Stripe from 'npm:stripe@^23'
import { handler, HttpError, json, readLocale } from '../_shared/http.ts'
import {
  ensureCustomer,
  getAccess,
  getProfile,
  PRICES,
  type Product,
  requireUser,
  SITE_URL,
  stripe,
  supabaseAdmin
} from '../_shared/clients.ts'

const PRODUCTS = Object.keys(PRICES) as Product[]

Deno.serve(
  handler(async (req) => {
    const user = await requireUser(req)
    const locale = await readLocale(req)
    const { product, slug } = (await req.json().catch(() => ({}))) as { product?: Product; slug?: string }

    if (!product || !PRODUCTS.includes(product)) throw new HttpError(400, 'bad_request', 'Unknown product')
    if (!PRICES[product]) throw new Error(`Missing Stripe price for ${product} (STRIPE_PRICE_${product.toUpperCase()})`)

    const [profile, access] = await Promise.all([getProfile(user.id), getAccess(user.id)])
    const isLifetime = access.all_access_source === 'lifetime'
    const hasSubscription = access.all_access_source === 'subscription'

    // ---------- проверки ----------
    if (isLifetime) throw new HttpError(409, 'already_all_access', 'Already has lifetime access')

    if (product === 'book') {
      if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw new HttpError(400, 'bad_request', 'Missing book')
      const { data: book } = await supabaseAdmin
        .from('books')
        .select('slug, title, is_published')
        .eq('slug', slug)
        .maybeSingle()
      if (!book?.is_published) throw new HttpError(404, 'not_found', 'No such book')
      const owned = access.books.find((b) => b.slug === slug && b.expires_at === null)
      if (owned) throw new HttpError(409, 'already_owned', 'Already owned')
    }

    const customer = await ensureCustomer(user, profile)

    // Има абонамент и иска месечен/годишен → смяна на плана през портала (без двойно таксуване)
    if ((product === 'monthly' || product === 'yearly') && hasSubscription) {
      const portal = await stripe.billingPortal.sessions.create({
        customer,
        return_url: `${SITE_URL}/account`,
        locale
      })
      return json(req, { url: portal.url, portal: true })
    }

    // ---------- Checkout ----------
    const metadata: Record<string, string> = { supabase_user_id: user.id, product }
    if (product === 'book' && slug) metadata.book_slug = slug

    const isSubscription = product === 'monthly' || product === 'yearly'

    const params: Stripe.Checkout.SessionCreateParams = {
      mode: isSubscription ? 'subscription' : 'payment',
      customer,
      client_reference_id: user.id,
      line_items: [{ price: PRICES[product], quantity: 1 }],
      metadata,
      allow_promotion_codes: true,
      locale,
      success_url:
        product === 'book'
          ? `${SITE_URL}/library?purchase=success&book=${encodeURIComponent(slug!)}`
          : `${SITE_URL}/account?checkout=success&product=${product}`,
      cancel_url: product === 'book' ? `${SITE_URL}/library?purchase=cancel` : `${SITE_URL}/pricing?checkout=cancel`
    }

    if (isSubscription) {
      params.subscription_data = { metadata }
    } else {
      params.payment_intent_data = { metadata }
      // фактура/касова бележка по имейл и за еднократните плащания
      params.invoice_creation = { enabled: true, invoice_data: { metadata } }
    }

    const session = await stripe.checkout.sessions.create(params)
    return json(req, { url: session.url })
  })
)
