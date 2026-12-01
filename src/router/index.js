import { RECOVERY_FROM_URL, AUTH_URL_ERROR } from '@/lib/supabase.js'
import { defineRouter } from '#q-app'
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory
} from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import routes from './routes.js'

export default defineRouter(({ store }) => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    // Скролваме до котва само за истински id-та (не за #access_token=... от Supabase)
    scrollBehavior: (to) =>
      /^#[a-z][\w-]*$/i.test(to.hash) ? { el: to.hash, behavior: 'smooth' } : { left: 0, top: 0 },
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE)
  })

  let recoveryPending = RECOVERY_FROM_URL || AUTH_URL_ERROR === 'otp_expired'
  Router.beforeEach(async (to) => {
    const auth = useAuthStore(store)
    await auth.init()

    // линк „Нова парола“ → винаги към формата за нова парола (и ако Supabase ни е пратил на началната)
    if (recoveryPending) {
      recoveryPending = false
      if (to.name !== 'reset-password') return { name: 'reset-password' }
    }

    if (to.meta.requiresAuth && !auth.isLoggedIn) {
      // към книга без профил → направо регистрация (безплатният план изисква профил)
      return { path: '/auth', query: { redirect: to.fullPath, ...(to.name === 'play' || to.name === 'read' ? { mode: 'register' } : {}) } }
    }
    if (to.meta.requiresAdmin) {
      if (!auth.isAdmin) await auth.loadFlags()
      if (!auth.isAdmin) return '/library'
    }
    if (to.meta.guestOnly && auth.isLoggedIn) {
      return typeof to.query.redirect === 'string' ? to.query.redirect : '/library'
    }
  })

  return Router
})
