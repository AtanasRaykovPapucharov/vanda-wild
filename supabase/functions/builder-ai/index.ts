// AI помощник за Game Book Studio: изпълнява един промпт и връща текста на отговора.
//
// ЗАСЕГА ЗАКЛЮЧЕН. За да се отключи:
//   supabase secrets set AI_ENABLED=true ANTHROPIC_API_KEY=sk-ant-...   (по желание AI_MODEL=...)
//   + QCLI_AI_ENABLED=true във Vercel (за бутона в редактора)
// Достъп: само влезли администратори (profiles.is_admin).
// Ключът на AI живее САМО тук (Supabase secrets) – никога в браузъра или в GitHub.
import { handler, HttpError, json } from '../_shared/http.ts'
import { requireUser, supabaseAdmin } from '../_shared/admin.ts'

const AI_ENABLED = Deno.env.get('AI_ENABLED') === 'true'
const MODEL = Deno.env.get('AI_MODEL') || 'claude-sonnet-5-5'
const MAX_PROMPT = 12000
const MAX_TOKENS = 1500

const SYSTEM = [
  'You are a co-author for interactive gamebooks (книги-игри) on Game Book Hub.',
  'Books are split into chapters and numbered parts; readers make choices, roll dice or solve small quizzes.',
  'Answer in the language the prompt asks for (Bulgarian or English). Keep the author’s style and the facts of the book.',
  'Return only the requested text, without explanations, unless the prompt asks for them. Content must be suitable for children 10+.'
].join(' ')

Deno.serve(
  handler(async (req) => {
    if (req.method !== 'POST') throw new HttpError(405, 'method_not_allowed')
    if (!AI_ENABLED) throw new HttpError(403, 'ai_locked', 'AI помощникът още е заключен.')

    const user = await requireUser(req)
    const { data: prof, error } = await supabaseAdmin.from('profiles').select('is_admin').eq('id', user.id).maybeSingle()
    if (error) throw error
    if (!prof?.is_admin) throw new HttpError(403, 'forbidden')

    const key = Deno.env.get('ANTHROPIC_API_KEY')
    if (!key) throw new HttpError(503, 'ai_not_configured', 'Липсва ANTHROPIC_API_KEY.')

    const body = (await req.json().catch(() => ({}))) as { prompt?: unknown }
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
    if (!prompt) throw new HttpError(400, 'empty_prompt')
    if (prompt.length > MAX_PROMPT) throw new HttpError(413, 'prompt_too_long')

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: SYSTEM,
        messages: [{ role: 'user', content: prompt }]
      })
    })
    if (!r.ok) {
      console.error('anthropic', r.status, (await r.text()).slice(0, 500))
      throw new HttpError(502, 'ai_failed', 'AI услугата не отговори. Опитай пак.')
    }
    const out = (await r.json()) as { content?: { type: string; text?: string }[] }
    const text = (out.content ?? [])
      .filter((c) => c.type === 'text')
      .map((c) => c.text ?? '')
      .join('')
      .trim()
    return json(req, { text })
  })
)
