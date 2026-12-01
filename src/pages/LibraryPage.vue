<template>
  <q-page class="page-container library">
    <header class="library__head">
      <div class="text-muted rise">{{ $t('library.hello', { name: firstName }) }}</div>
      <h1 class="library__title rise" style="--d: 80ms">{{ $t('library.title') }}</h1>
    </header>

    <div v-if="waiting" class="glass q-pa-md q-mb-lg row items-center no-wrap">
      <q-spinner-dots color="warning" size="28px" class="q-mr-md" />
      {{ $t('books.purchaseWaiting') }}
    </div>

    <ContinueCard />

    <LibraryBanner class="q-mb-xl rise" style="--d: 160ms" />

    <!-- реклама на Game Book Studio – засега само за admin -->
    <StudioPromo compact class="q-mb-xl" />

    <div v-if="books.error && !books.usingFallback" class="glass q-pa-md q-mb-lg row items-center">
      <div class="col">{{ $t('books.loadError', { msg: books.error }) }}</div>
      <q-btn flat no-caps :label="$t('books.retry')" @click="books.load(true)" />
    </div>

    <div v-if="books.loading && !books.items.length" class="grid">
      <q-skeleton v-for="n in 4" :key="n" height="460px" class="rounded-borders" />
    </div>

    <div v-else class="grid">
      <BookCard
        v-for="(b, i) in books.items"
        :key="b.slug"
        v-reveal="i"
        :book="b"
        :state="auth.bookState(b)"
        :free-available="auth.freeAvailable"
        :busy="actions.busy[b.slug] || ''"
        @play="actions.play"
        @claim="actions.claim"
      />
      <!-- очаквайте скоро: видими, но неактивни -->
      <BookCard
        v-for="(b, i) in books.soonItems"
        :key="b.slug"
        v-reveal="books.items.length + i"
        :book="b"
        state="soon"
      />
    </div>

    <div v-if="books.loaded && !books.items.length" class="text-center text-muted q-py-xl">
      {{ $t('books.empty') }}
    </div>

    <!-- книги-игри от Game Book Studio -->
    <StudioShelf />
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { useBookActions } from '@/composables/useBookActions.js'
import BookCard from '@/components/BookCard.vue'
import LibraryBanner from '@/components/LibraryBanner.vue'
import StudioPromo from '@/components/StudioPromo.vue'
import StudioShelf from '@/components/StudioShelf.vue'
import ContinueCard from '@/components/ContinueCard.vue'

const $q = useQuasar()
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const books = useBooksStore()
const actions = useBookActions()
const waiting = ref(false)

const firstName = computed(() => (auth.displayName || '').split(/[\s@]/)[0])

onMounted(async () => {
  await books.load()
  auth.loadAccess()

  const q = route.query
  // Книгата ни е върнала тук, защото не е успяла да провери токена
  if (q.error === 'book_access') $q.notify({ type: 'warning', message: t('books.bookAccessError') })
  if (q.purchase === 'cancel') $q.notify({ message: t('books.purchaseCanceled') })

  // Върнали сме се от Stripe – чакаме webhook-а да запише покупката
  if (q.purchase === 'success' && typeof q.book === 'string') {
    const slug = q.book
    const title = books.bySlug(slug)?.title ?? slug
    waiting.value = true
    const ok = await auth.waitForAccess(() => auth.bookState(slug) === 'owned' || auth.hasAllAccess)
    waiting.value = false
    $q.notify(
      ok
        ? { type: 'positive', message: t('books.purchaseDone', { title }) }
        : { type: 'warning', message: t('books.purchaseSlow') }
    )
  }
  if (Object.keys(q).length) router.replace({ query: {} })
})
</script>

<style lang="scss" scoped>
.library {
  padding-top: 40px;
  padding-bottom: 40px;

  &__head {
    margin-bottom: 26px;
  }

  &__title {
    font-size: clamp(2rem, 4.5vw, 3.2rem);
    margin: 6px 0 0;
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 28px 22px;

  @media (max-width: 1100px) {
    grid-template-columns: repeat(3, 1fr);
  }
  @media (max-width: 800px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 599px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>
