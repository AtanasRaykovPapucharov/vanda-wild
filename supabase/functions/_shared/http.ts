// Общи помощници за Edge Functions: CORS, JSON отговори, грешки

const ALLOWED_ORIGINS = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

// gbh-api се вика от книгите (различни домейни) само с Bearer токен, без бисквитки → '*' е безопасно
let ANY_ORIGIN = false
export function allowAnyOrigin() {
  ANY_ORIGIN = true
}

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? ''
  // Ако ALLOWED_ORIGINS не е зададен – разрешаваме всичко (удобно за dev)
  const allow = ANY_ORIGIN
    ? '*'
    : ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin)
      ? origin || '*'
      : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin'
  }
}

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message?: string
  ) {
    super(message ?? code)
  }
}

export function json(req: Request, data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders(req), 'Content-Type': 'application/json' }
  })
}

/** Обвивка: CORS preflight + еднакъв формат на грешките { error, message } */
export function handler(fn: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) })
    try {
      return await fn(req)
    } catch (e) {
      if (e instanceof HttpError) {
        return json(req, { error: e.code, message: e.message }, e.status)
      }
      console.error(e)
      return json(req, { error: 'internal', message: 'Възникна грешка. Опитай отново.' }, 500)
    }
  }
}

export function requireEnv(name: string): string {
  const v = Deno.env.get(name)
  if (!v) throw new Error(`Missing env var ${name}`)
  return v
}

/** Езикът на Stripe страниците според избрания в хъба ('bg' | 'en'). */
export async function readLocale(req: Request): Promise<'bg' | 'en' | 'auto'> {
  const body = (await req.clone().json().catch(() => ({}))) as { locale?: string }
  return body.locale === 'bg' || body.locale === 'en' ? body.locale : 'auto'
}
