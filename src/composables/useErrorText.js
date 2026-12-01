import { useI18n } from 'vue-i18n'

/** Превръща грешка от Supabase / Edge Function в текст на избрания език. */
export function useErrorText() {
  const { t, te } = useI18n()

  return (e) => {
    const m = e?.message || ''
    if (e?.code && te(`errors.${e.code}`)) return t(`errors.${e.code}`)
    if (/Invalid login credentials/i.test(m)) return t('auth.errors.invalid')
    if (/Email not confirmed/i.test(m)) return t('auth.errors.notConfirmed')
    if (/already registered/i.test(m)) return t('auth.errors.exists')
    if (/not authorized/i.test(m) || e?.code === 'email_address_not_authorized') return t('auth.errors.mailNotAllowed')
    if (/email rate limit/i.test(m) || e?.code === 'over_email_send_rate_limit') return t('auth.errors.emailRate')
    if (/rate limit/i.test(m)) return t('auth.errors.rate')
    return m || t('errors.generic')
  }
}
