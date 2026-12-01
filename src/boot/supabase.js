import { defineBoot } from '#q-app'
import { useAuthStore } from '@/stores/auth.js'

// Стартира слушателя за Supabase сесията преди рутерът да реши къде да отиде.
export default defineBoot(async ({ store }) => {
  const auth = useAuthStore(store)
  await auth.init()
})
