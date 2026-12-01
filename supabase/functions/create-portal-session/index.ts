// POST /functions/v1/create-portal-session
// Отваря Stripe Customer Portal: смяна на карта, фактури, отказ от абонамента.

import { handler, HttpError, json, readLocale } from '../_shared/http.ts'
import { getProfile, requireUser, SITE_URL, stripe } from '../_shared/clients.ts'

Deno.serve(
  handler(async (req) => {
    const user = await requireUser(req)
    const profile = await getProfile(user.id)

    if (!profile.stripe_customer_id) {
      throw new HttpError(400, 'no_customer', 'Все още нямаш абонамент.')
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: `${SITE_URL}/account`,
      locale: await readLocale(req)
    })

    return json(req, { url: session.url })
  })
)
