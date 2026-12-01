// The reader's profile: a name, an avatar, delivery details for postcard orders,
// the cart and the orders already sent. Everything stays on this device.
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { sanitizeAvatar } from 'components/avatar/avatar'

const KEY = 'vanda-wild:profile:v1'
const OLD_BAG = 'vanda-wild:postcards:v1'

function read () {
  try {
    const p = JSON.parse(window.localStorage.getItem(KEY) || 'null')
    if (p) return p
    // carry over a postcard bag from the earlier version
    const bag = JSON.parse(window.localStorage.getItem(OLD_BAG) || '[]')
    return { cart: Array.isArray(bag) ? bag : [] }
  } catch (e) { return {} }
}
const clip = (v, n) => String(v ?? '').slice(0, n)

export const useProfileStore = defineStore('profile', () => {
  const saved = read()
  const name = ref(clip(saved.name, 40))
  const email = ref(clip(saved.email, 80))
  const phone = ref(clip(saved.phone, 30))
  const address = ref(clip(saved.address, 300))
  const avatar = ref(sanitizeAvatar(saved.avatar, saved.name || 'vanda'))
  /** [{ id: painting id, qty, to: dedication }] */
  const cart = ref(Array.isArray(saved.cart) ? saved.cart.filter(i => i && i.id && i.qty > 0) : [])
  /** [{ date, items: [...] }] newest first */
  const orders = ref(Array.isArray(saved.orders) ? saved.orders.slice(0, 20) : [])

  const seed = computed(() => name.value.trim() || 'vanda')
  const cartCount = computed(() => cart.value.reduce((n, i) => n + i.qty, 0))
  const hasDelivery = computed(() => !!(name.value.trim() && address.value.trim()))

  watch([name, email, phone, address, avatar, cart, orders], () => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({
        name: name.value, email: email.value, phone: phone.value, address: address.value,
        avatar: avatar.value, cart: cart.value, orders: orders.value
      }))
    } catch (e) { /* storage full: keep going in memory */ }
  }, { deep: true })

  function setAvatar (draft) {
    const clean = sanitizeAvatar(draft, seed.value)
    if (!clean) return false
    avatar.value = clean
    return true
  }

  // ── cart ────────────────────────────────────────────────
  function addToCart (id, qty = 1, to = '') {
    to = clip(to.trim(), 40)
    const ex = cart.value.find(i => i.id === id && i.to === to)
    if (ex) ex.qty = Math.min(20, ex.qty + qty)
    else cart.value.push({ id, qty: Math.min(20, qty), to })
  }
  function setQty (idx, qty) {
    if (qty <= 0) cart.value.splice(idx, 1)
    else cart.value[idx].qty = Math.min(20, qty)
  }
  const inCart = (id) => cart.value.some(i => i.id === id)

  /** the reader says the order e-mail went out: keep it in the history, empty the cart */
  function placeOrder () {
    if (!cart.value.length) return
    orders.value.unshift({ date: new Date().toISOString(), items: cart.value.map(i => ({ ...i })) })
    orders.value = orders.value.slice(0, 20)
    cart.value = []
  }
  /** put an earlier order back into the cart */
  function reorder (idx) {
    const o = orders.value[idx]
    if (o) o.items.forEach(i => addToCart(i.id, i.qty, i.to))
  }

  function forget () {
    name.value = ''; email.value = ''; phone.value = ''; address.value = ''
    avatar.value = null; cart.value = []; orders.value = []
  }

  return {
    name, email, phone, address, avatar, cart, orders, seed, cartCount, hasDelivery,
    setAvatar, addToCart, setQty, inCart, placeOrder, reorder, forget
  }
})
