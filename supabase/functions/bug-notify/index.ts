// Известие при нов доклад за бъг.
// Вика се от Supabase Database Webhook (таблица bug_reports, събитие INSERT) с хедър
//   x-webhook-secret: <BUG_NOTIFY_SECRET>
// Праща към Telegram и/или имейл (Resend) – според това кои тайни са зададени:
//   TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
//   RESEND_API_KEY + NOTIFY_EMAIL_TO (+ NOTIFY_EMAIL_FROM, напр. "Game Book Hub <bugs@твоя-домейн.bg>")
import { handler, HttpError, json } from '../_shared/http.ts'

const SECRET = Deno.env.get('BUG_NOTIFY_SECRET') ?? ''
const SITE_URL = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '')

type BugRecord = {
  id: string
  area: string
  description: string
  expected?: string | null
  email?: string | null
  page_url?: string | null
  viewport?: string | null
  locale?: string | null
  user_id?: string | null
}

/** сравнение без изтичане на време (тайната не се познава по бързината на отговора) */
function safeEqual(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a)
  const y = new TextEncoder().encode(b)
  if (x.length !== y.length) return false
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

const clip = (s: string | null | undefined, n: number) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s ?? '')
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

function lines(r: BugRecord): string[] {
  return [
    `🐞 Нов доклад за бъг – ${r.area}`,
    '',
    clip(r.description, 1500),
    r.expected ? `\nОчаквано: ${clip(r.expected, 600)}` : '',
    '',
    r.page_url ? `Страница: ${r.page_url}` : '',
    r.viewport || r.locale ? `Екран/език: ${[r.viewport, r.locale].filter(Boolean).join(' · ')}` : '',
    r.email ? `Имейл: ${r.email}` : '',
    r.user_id ? 'От влязъл потребител' : '',
    SITE_URL ? `\nВсички доклади: ${SITE_URL}/admin?tab=bugs` : ''
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '')
}

async function telegram(text: string): Promise<string | null> {
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN')
  const chat = Deno.env.get('TELEGRAM_CHAT_ID')
  if (!token || !chat) return null
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true })
  })
  return r.ok ? 'telegram' : `telegram_failed_${r.status}`
}

async function email(subject: string, text: string): Promise<string | null> {
  const key = Deno.env.get('RESEND_API_KEY')
  const to = Deno.env.get('NOTIFY_EMAIL_TO')
  if (!key || !to) return null
  const from = Deno.env.get('NOTIFY_EMAIL_FROM') ?? 'Game Book Hub <onboarding@resend.dev>'
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: to.split(',').map((s) => s.trim()),
      subject,
      text,
      html: `<pre style="font-family:Arial,Helvetica,sans-serif;white-space:pre-wrap;font-size:14px">${esc(text)}</pre>`
    })
  })
  return r.ok ? 'email' : `email_failed_${r.status}`
}

Deno.serve(
  handler(async (req) => {
    if (req.method !== 'POST') throw new HttpError(405, 'method_not_allowed')
    if (!SECRET || !safeEqual(req.headers.get('x-webhook-secret') ?? '', SECRET)) {
      throw new HttpError(401, 'unauthorized')
    }

    const payload = await req.json().catch(() => null)
    const r = payload?.record as BugRecord | undefined
    if (payload?.table !== 'bug_reports' || payload?.type !== 'INSERT' || !r?.description) {
      return json(req, { ok: true, skipped: true })
    }

    const text = lines(r).join('\n')
    const sent = (await Promise.all([telegram(text), email(`Нов бъг: ${clip(r.description, 60)}`, text)])).filter(Boolean)
    if (!sent.length) console.warn('[bug-notify] няма настроен канал (TELEGRAM_* или RESEND_API_KEY/NOTIFY_EMAIL_TO)')
    else console.log('[bug-notify]', r.id, sent.join(', '))
    return json(req, { ok: true, sent })
  })
)
