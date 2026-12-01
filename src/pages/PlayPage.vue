<template>
  <q-page class="play flex flex-center q-pa-md">
    <div class="play__card glass-strong" :class="{ 'play__card--wide': state === 'pick' }">
      <!-- книгата се "отваря", докато взимаме достъпа -->
      <div v-if="state !== 'pick'" class="book3d" :class="{ 'is-open': state === 'loading' }">
        <div class="book3d__pages">
          <span v-for="n in 4" :key="n" />
        </div>
        <div class="book3d__front">
          <BookCover v-if="book" :book="book" flat />
        </div>
      </div>

      <template v-if="state === 'loading'">
        <div class="play__title">{{ $t('play.opening') }}</div>
        <div class="text-muted">
          {{ book?.title }}<template v-if="family.active && family.profiles.length > 1"> · {{ family.active.name }}</template>
        </div>
      </template>

      <!-- „Кой ще чете?“ – семейни профили -->
      <template v-else-if="state === 'pick'">
        <div class="play__title">{{ $t('family.whoReads') }}</div>
        <div class="text-muted q-mb-lg">{{ book?.title }}</div>
        <div class="pick">
          <button
            v-for="p in family.profiles"
            :key="p.id"
            type="button"
            class="pick__item"
            :class="{ 'is-active': p.id === family.active?.id }"
            :style="{ '--c': p.color }"
            @click="pick(p)"
          >
            <UserAvatar class="pick__avatar" :avatar="p.face" :seed="p.id" :name="p.name" :color="p.color" :size="84" :ring="p.id === family.active?.id ? p.color : ''" />
            <span class="pick__name">{{ p.name }}</span>
          </button>
        </div>
        <q-btn flat rounded no-caps class="q-mt-lg" icon="sym_r_group" :label="$t('family.manage')" to="/account?tab=family" />
      </template>

      <!-- тайна книга / ранен достъп -->
      <template v-else-if="state === 'exclusive'">
        <div class="play__title">{{ book?.earlyUntil ? $t('perks.earlyTitle') : $t('perks.secretTitle') }}</div>
        <p class="text-muted">
          {{
            book?.earlyUntil
              ? $t('perks.earlyText', { date: prefs.formatDate(book.earlyUntil) })
              : $t('perks.secretText')
          }}
        </p>
        <div class="play__options">
          <q-btn
            unelevated
            rounded
            no-caps
            size="lg"
            class="btn-gold full-width"
            icon="sym_r_key"
            :label="$t('perks.unlockExclusive')"
            :to="PLANS_PATH"
          />
        </div>
        <q-btn flat rounded no-caps class="q-mt-sm" :label="$t('play.back')" to="/library" />
      </template>

      <template v-else-if="state === 'locked'">
        <div class="play__title">{{ $t('play.lockedTitle') }}</div>
        <p class="text-muted">{{ $t('play.lockedLead') }}</p>
        <div class="play__options">
          <q-btn
            v-if="auth.freeAvailable && book"
            unelevated
            rounded
            no-caps
            size="lg"
            class="btn-gold full-width"
            icon="sym_r_redeem"
            :label="$t('books.claimFree')"
            :loading="actions.busy[slug] === 'claim'"
            @click="claimAndPlay"
          />
          <q-btn
            unelevated
            rounded
            no-caps
            size="lg"
            class="full-width"
            :class="auth.freeAvailable ? 'btn-ghost' : 'btn-gold'"
            icon="sym_r_workspace_premium"
            :label="$t('books.unlockAll')"
            :to="PLANS_PATH"
          />
        </div>
        <q-btn flat rounded no-caps class="q-mt-sm" :label="$t('play.back')" to="/library" />
      </template>

      <template v-else>
        <div class="play__title">{{ $t('play.errorTitle') }}</div>
        <p class="text-muted">{{ errorMsg }}</p>
        <div class="row q-gutter-sm justify-center">
          <q-btn unelevated rounded no-caps class="btn-gold" :label="$t('play.retry')" @click="launch" />
          <q-btn flat rounded no-caps :label="$t('nav.library')" to="/library" />
        </div>
      </template>
    </div>
  </q-page>
</template>

<script setup>
import { rememberLastPlayed } from '@/components/ContinueCard.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { useFamilyStore } from '@/stores/family.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { DIRECT_BOOK_LINKS, PLANS_PATH } from '@/config/app.js'
import { useBookActions } from '@/composables/useBookActions.js'
import BookCover from '@/components/BookCover.vue'
import UserAvatar from '@/components/avatar/UserAvatar.vue'

const { t } = useI18n()
const errorText = useErrorText()
const route = useRoute()
const auth = useAuthStore()
const books = useBooksStore()
const family = useFamilyStore()
const prefs = usePrefsStore()

const actions = useBookActions()
const state = ref('loading')
const errorMsg = ref('')
let picked = typeof route.query.profile === 'string' ? route.query.profile : null

const slug = computed(() => String(route.params.slug))
const book = computed(() => books.bySlug(slug.value))

onMounted(async () => {
  await Promise.all([books.load(), family.load()])
  await launch()
})

function pick(p) {
  family.setActive(p.id)
  picked = p.id
  launch()
}

async function launch() {
  state.value = 'loading'
  const b = book.value
  if (b && b.exclusive && !auth.canPlay(b)) {
    state.value = 'exclusive'
    return
  }
  // няколко читателя на едно устройство → питаме кой ще чете (всеки със свой прогрес)
  if (family.profiles.length > 1 && !picked) {
    state.value = 'pick'
    return
  }
  if (picked) family.setActive(picked)

  try {
    // path позволява на книгата да ни върне към конкретна страница (?path=/chapter/3)
    const path = typeof route.query.path === 'string' ? route.query.path : '/'
    const url = await auth.getBookLaunchUrl(slug.value, path, family.active?.id)
    rememberLastPlayed(slug.value, family.active?.id)
    // Пълна навигация (не iframe) – бисквитката на книгата е first-party и работи в Safari/iOS
    window.location.replace(url)
  } catch (e) {
    if (e.code === 'subscription_required') {
      state.value = 'exclusive'
    } else if (e.code === 'no_access') {
      state.value = 'locked'
      auth.loadAccess()
    } else if (b?.url && DIRECT_BOOK_LINKS) {
      // функциите още не са пуснати – отваряме публичния адрес (прогресът остава в браузъра).
      // При защитени книги това би върнало пак тук, затова тогава показваме грешката.
      window.location.replace(b.url)
    } else {
      state.value = 'error'
      errorMsg.value = e.code === 'not_found' ? t('play.notFound') : errorText(e)
    }
  }
}

// След като вземе безплатната книга – отваряме я веднага
function claimAndPlay() {
  actions.claim(book.value)
  const stop = watch(
    () => auth.canPlay(slug.value),
    (ok) => {
      if (ok) {
        stop()
        launch()
      }
    }
  )
}
</script>

<style lang="scss" scoped>
.play {
  min-height: calc(100svh - 200px);

  &__card {
    width: 100%;
    max-width: 460px;
    padding: 40px 32px 32px;
    text-align: center;
    box-shadow: var(--shadow-lg);

    &--wide {
      max-width: 640px;
    }
  }

  &__options {
    display: grid;
    gap: 10px;
    margin-top: 18px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.4rem;
    margin: 8px 0 4px;
  }
}

.book3d {
  position: relative;
  width: 120px;
  aspect-ratio: 3 / 4;
  margin: 0 auto 26px;
  perspective: 900px;

  &__pages {
    position: absolute;
    inset: 4px 4px 4px 0;
    background: #f4ecd8;
    border-radius: 2px 8px 8px 2px;
    box-shadow: var(--shadow-md);

    span {
      position: absolute;
      left: 16%;
      right: 14%;
      height: 3px;
      border-radius: 2px;
      background: #d9ccad;

      &:nth-child(1) {
        top: 22%;
      }
      &:nth-child(2) {
        top: 34%;
        right: 30%;
      }
      &:nth-child(3) {
        top: 46%;
      }
      &:nth-child(4) {
        top: 58%;
        right: 40%;
      }
    }
  }

  &__front {
    position: absolute;
    inset: 0;
    border-radius: 3px 10px 10px 3px;
    overflow: hidden;
    transform-origin: left center;
    transition: transform 1.2s var(--ease-out);
    background: var(--indigo);
    box-shadow: var(--shadow-md);
  }

  &.is-open &__front {
    animation: open-book 2.4s var(--ease-out) infinite alternate;
  }
}

@keyframes open-book {
  0%,
  15% {
    transform: rotateY(0deg);
  }
  100% {
    transform: rotateY(-140deg);
  }
}

.pick {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 18px;

  &__item {
    all: unset;
    cursor: pointer;
    display: grid;
    justify-items: center;
    gap: 10px;
    width: 104px;
    padding: 12px 6px;
    border-radius: 20px;
    transition:
      transform 0.25s var(--ease-out),
      background 0.2s ease;

    &:hover,
    &:focus-visible {
      transform: translateY(-4px);
      background: var(--surface);
    }

    &:focus-visible {
      outline: 2px solid var(--c);
    }
  }

  &__avatar {
    box-shadow: 0 16px 30px -18px var(--c);
  }


  &__name {
    font-weight: 700;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
