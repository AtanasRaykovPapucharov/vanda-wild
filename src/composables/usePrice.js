import { computed } from 'vue'
import { usePrefsStore } from '@/stores/prefs.js'
import { CURRENCY, PRICES } from '@/config/pricing.js'

/** Форматира цени според езика: "4,99 €" (БГ) или "€4.99" (EN) */
export function usePrice() {
  const prefs = usePrefsStore()
  const fmt = computed(
    () => new Intl.NumberFormat(prefs.localeInfo.dateLocale, { style: 'currency', currency: CURRENCY })
  )
  const whole = computed(
    () =>
      new Intl.NumberFormat(prefs.localeInfo.dateLocale, {
        style: 'currency',
        currency: CURRENCY,
        maximumFractionDigits: 0
      })
  )
  // цели суми без десетични: "0 €", а не "0,00 €"
  const money = (amount) => (Number.isInteger(amount) ? whole.value : fmt.value).format(amount)
  const price = (key) => money(PRICES[key] ?? key)
  return { price, money, PRICES }
}
