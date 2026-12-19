// Feature switches and settings.
// Values that differ per installation come from environment variables (see .env.example):
// a `.env` file next to package.json, or the project's Environment Variables on Vercel.
// They are read at build time, so rebuild (redeploy) after changing them.

// each read is wrapped: in the browser `process` exists only where the build filled the value in
const env = {}
try { env.ORDER_EMAIL = process.env.ORDER_EMAIL } catch (e) { /* not set */ }
try { env.SHOP_URL = process.env.SHOP_URL } catch (e) { /* not set */ }
try { env.POSTCARD_PRICE = process.env.POSTCARD_PRICE } catch (e) { /* not set */ }
try { env.DEDICATION_FROM = process.env.DEDICATION_FROM } catch (e) { /* not set */ }
try { env.SHOW_DEDICATION = process.env.SHOW_DEDICATION } catch (e) { /* not set */ }
try { env.HUB_URL = process.env.HUB_URL } catch (e) { /* not set */ }
const str = (v) => (typeof v === 'string' ? v.trim() : '')

// The dedication page (birthday wishes).
// Hidden everywhere until DEDICATION_FROM (YYYY-MM-DD, the reader's local date): from that
// day on it appears on the cover, in the settings and after the last page.
// SHOW_DEDICATION=true shows it right away, SHOW_DEDICATION=false hides it for good.
export const DEDICATION_FROM = /^\d{4}-\d{2}-\d{2}$/.test(str(env.DEDICATION_FROM)) ? str(env.DEDICATION_FROM) : ''
export function dedicationOpen (now = new Date()) {
  const flag = String(env.SHOW_DEDICATION ?? '')
  if (flag === 'true') return true
  if (flag === 'false' || !DEDICATION_FROM) return false
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return today >= DEDICATION_FROM
}
export const SHOW_DEDICATION = dedicationOpen()

// Postcards with Vanda's autograph.
// The reader collects cards in a little "postcard bag" and sends the order by e-mail
// (the mail opens ready-made in the reader's own mail app; nothing is paid in the app).
// ORDER_EMAIL: Vanda's address. SHOP_URL: a link to her online shop; when set, the order
// button opens the shop instead of an e-mail. POSTCARD_PRICE: shown next to the cards,
// for example "6 лв. / картичка".
export const POSTCARDS = {
  enabled: true,
  orderEmail: str(env.ORDER_EMAIL),
  shopUrl: str(env.SHOP_URL),
  price: str(env.POSTCARD_PRICE)
}

// Game Book Hub: the "Game Book Hub" button on the cover and in the side column.
// HUB_URL is the same variable the book guard (middleware.js) already uses on Vercel.
const hub = str(env.HUB_URL).replace(/\/+$/, '')
export const HUB_URL = /^https?:\/\//i.test(hub) ? hub : hub ? 'https://' + hub : 'https://gamebookhub.com'
