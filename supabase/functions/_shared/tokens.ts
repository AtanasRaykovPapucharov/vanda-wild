// Подписани токени за книгите (HS256, BOOK_TOKEN_SECRET):
//   handoff – 2 мин, в ?gbh_token, проверява се от book-guard middleware-а
//   api     – 7 дни, в ?gbh_api, ползва се от SDK-то на книгата за gbh-api (профил + книга)

import { jwtVerify, SignJWT } from 'npm:jose@^6'
import { HttpError, requireEnv } from './http.ts'

const SECRET = new TextEncoder().encode(requireEnv('BOOK_TOKEN_SECRET'))
export const ISSUER = 'game-book-hub'
export const API_TTL_SEC = 7 * 24 * 60 * 60

export async function signHandoff(userId: string, slug: string, sessionExp: number, ttlSec = 120) {
  const now = Math.floor(Date.now() / 1000)
  return await new SignJWT({ typ: 'handoff', sx: sessionExp })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setAudience(slug)
    .setIssuer(ISSUER)
    .setIssuedAt(now)
    .setExpirationTime(now + ttlSec)
    .sign(SECRET)
}

export async function signApiToken(userId: string, profileId: string, slug: string) {
  const now = Math.floor(Date.now() / 1000)
  return await new SignJWT({ typ: 'api', pid: profileId })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setAudience(slug)
    .setIssuer(ISSUER)
    .setIssuedAt(now)
    .setExpirationTime(now + API_TTL_SEC)
    .sign(SECRET)
}

export type ApiClaims = { userId: string; profileId: string; slug: string }

export async function verifyApiToken(req: Request): Promise<ApiClaims> {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) throw new HttpError(401, 'unauthorized', 'Missing book token')
  try {
    const { payload } = await jwtVerify(token, SECRET, { issuer: ISSUER, algorithms: ['HS256'] })
    const slug = Array.isArray(payload.aud) ? payload.aud[0] : payload.aud
    if (payload.typ !== 'api' || !payload.sub || typeof payload.pid !== 'string' || !slug) throw new Error('bad')
    return { userId: payload.sub, profileId: payload.pid, slug }
  } catch {
    throw new HttpError(401, 'unauthorized', 'Book token is invalid or expired. Open the book from the hub again.')
  }
}
