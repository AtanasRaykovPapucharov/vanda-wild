// =====================================================================
// Game Book Hub – Vercel Routing Middleware
//
// 1) Официален адрес: служебните адреси на Vercel за production
//    (game-book-hub-…-projects.vercel.app, game-book-hub-<hash>-….vercel.app)
//    пренасочват към CANONICAL_HOST (по подразбиране game-book-hub.vercel.app).
//    Така линковете от имейлите, входът и книгите-игри работят само на един адрес.
//    Preview deployment-ите не се пипат (VERCEL_ENV=preview).
//
// 2) /b/<slug> връща малка HTML страница с преглед (заглавие, описание, корица)
//    за Facebook, Viber, Messenger, X… и веднага пренасочва към книгата в хъба.
//    Картинките са в public/og/<slug>.png (1200×630).
// =====================================================================
import { next } from '@vercel/functions'
import { FALLBACK_BOOKS } from './src/config/books.js'

// статичните файлове не минават оттук (по-бързо)
export const config = { matcher: ['/((?!assets/|icons/|og/|favicon|manifest\\.json|robots\\.txt|sw\\.js).*)'] }

const CANONICAL_HOST = (process.env.CANONICAL_HOST || 'game-book-hub.vercel.app').toLowerCase()

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/** служебен адрес на Vercel за този проект в production → към официалния */
function canonicalRedirect(url) {
  if (process.env.VERCEL_ENV !== 'production') return null
  const host = url.hostname.toLowerCase()
  if (host === CANONICAL_HOST || !host.endsWith('.vercel.app')) return null
  const target = new URL(url.pathname + url.search, `https://${CANONICAL_HOST}`)
  // 308 пази метода; #хешът (напр. #access_token от имейла) браузърът го пренася сам
  return Response.redirect(target.toString(), 308)
}

export default function middleware(request) {
  const url = new URL(request.url)

  const redirect = canonicalRedirect(url)
  if (redirect) return redirect

  if (!/^\/b\//.test(url.pathname)) return next()
  return sharePage(url)
}

function sharePage(url) {
  const slug = decodeURIComponent(url.pathname.replace(/^\/b\/?/, '').split('/')[0] || '')
  const book = FALLBACK_BOOKS.find((b) => b.slug === slug)
  const origin = url.origin

  if (!book) return Response.redirect(`${origin}/`, 302)

  const target = `${origin}/#book-${encodeURIComponent(book.slug)}`
  const title = `${book.title} – ${book.subtitle || 'книга-игра'}`
  const description = book.description || 'Интерактивна книга-игра в Game Book Hub.'
  const image = `${origin}/og/${encodeURIComponent(book.slug)}.png`

  const html = `<!doctype html>
<html lang="bg">
<head>
<meta charset="utf-8">
<title>${esc(title)} | Game Book Hub</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(description)}">
<meta property="og:type" content="book">
<meta property="og:site_name" content="Game Book Hub">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(`${origin}/b/${book.slug}`)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="bg_BG">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0c1d">
<link rel="canonical" href="${esc(target)}">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<script>location.replace(${JSON.stringify(target)})</script>
</head>
<body style="background:#0a0c1d;color:#fff;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0">
<a href="${esc(target)}" style="color:#f5c06b">${esc(book.title)} →</a>
</body>
</html>`

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=3600'
    }
  })
}
