// Цени САМО за показване. Истинските цени са в Stripe (STRIPE_PRICE_* в Supabase secrets) –
// ако ги промениш там, промени ги и тук (или чрез QCLI_PRICE_* в .env / Vercel).

const num = (v, d) => (v != null && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : d)

export const CURRENCY = String(import.meta.env.QCLI_CURRENCY || 'EUR')

export const PRICES = {
  book: num(import.meta.env.QCLI_PRICE_BOOK, 4.99),
  monthly: num(import.meta.env.QCLI_PRICE_MONTHLY, 14.99),
  yearly: num(import.meta.env.QCLI_PRICE_YEARLY, 99.99),
  lifetime: num(import.meta.env.QCLI_PRICE_LIFETIME, 499.99)
}

// Безплатната книга – 1 месец (трябва да съвпада с claim_free_book() в SQL)
export const FREE_BOOK_MONTHS = 1

/** Колко се спестява с годишния план спрямо 12 месечни плащания (в %) */
export const YEARLY_SAVING = Math.floor((1 - PRICES.yearly / (PRICES.monthly * 12)) * 100)
