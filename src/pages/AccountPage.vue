<template>
  <q-page class="page-container account">
    <h1 class="account__title rise">{{ $t('account.title') }}</h1>

    <div v-if="waitingForStripe" class="glass q-pa-md q-mb-lg row items-center no-wrap">
      <q-spinner-dots color="warning" size="28px" class="q-mr-md" />
      {{ $t('account.waiting') }}
    </div>

    <!-- ДОСТЪП -->
    <section class="status glass-strong rise" style="--d: 80ms" :class="`status--${status.tone}`">
      <div class="status__icon"><q-icon :name="status.icon" size="34px" /></div>

      <div class="status__text">
        <div class="status__kicker">{{ $t('account.status') }}</div>
        <div class="status__title">
          {{ status.title }}
          <span v-if="auth.isFounder" class="founder-pill"><q-icon name="sym_r_military_tech" />{{ $t('perks.items.founder.t') }}</span>
        </div>
        <div class="text-muted">{{ status.text }}</div>
      </div>

      <div class="status__actions">
        <q-btn
          v-if="!auth.hasAllAccess"
          unelevated
          rounded
          no-caps
          class="btn-gold"
          icon="sym_r_workspace_premium"
          :label="$t('account.seePlans')"
          :to="PLANS_PATH"
        />
        <q-btn
          v-if="SHOW_PLANS && auth.isSubscribed"
          unelevated
          rounded
          no-caps
          class="btn-ghost"
          :class="{ 'money-off': !PAYMENTS_ENABLED }"
          icon="sym_r_all_inclusive"
          :label="$t('account.lifetimeUpsell')"
          :disable="!PAYMENTS_ENABLED"
          to="/pricing"
        />
        <q-btn
          v-if="SHOW_PLANS && (auth.access?.has_customer || !PAYMENTS_ENABLED)"
          unelevated
          rounded
          no-caps
          class="btn-ghost"
          :class="{ 'money-off': !PAYMENTS_ENABLED }"
          icon="sym_r_credit_card"
          :disable="!PAYMENTS_ENABLED"
          :loading="busy === 'portal'"
          @click="portal"
        >
          {{ $t('account.manage') }}
          <span v-if="!PAYMENTS_ENABLED" class="soon-pill q-ml-sm">{{ $t('pricing.soon') }}</span>
        </q-btn>
      </div>
    </section>

    <q-tabs
      v-model="tab"
      dense
      no-caps
      :inline-label="$q.screen.gt.xs"
      :outside-arrows="$q.screen.gt.xs"
      :mobile-arrows="$q.screen.gt.xs"
      align="left"
      active-color="warning"
      indicator-color="warning"
      class="tabs q-mt-lg rise"
      style="--d: 120ms"
    >
      <q-tab v-for="x in tabs" :key="x.name" :name="x.name" :icon="x.icon" :label="$t(x.label)" />
    </q-tabs>

    <q-tab-panels v-model="tab" animated keep-alive class="panels">
      <q-tab-panel name="family"><FamilyTab /></q-tab-panel>
      <q-tab-panel name="collection"><CollectionTab /></q-tab-panel>
      <q-tab-panel name="report"><ReportTab /></q-tab-panel>
      <q-tab-panel name="credits"><CreditsTab /></q-tab-panel>
      <q-tab-panel v-if="auth.isLifetime" name="shipping"><ShippingTab /></q-tab-panel>

      <q-tab-panel name="overview">
    <!-- МОИТЕ КНИГИ -->
    <section class="glass q-pa-lg rise" style="--d: 140ms">
      <div class="card-kicker"><q-icon name="sym_r_auto_stories" />{{ $t('account.myBooks') }}</div>
      <div v-if="!myBooks.length" class="text-muted">
        {{ $t('account.noBooks') }}
        <router-link to="/library">{{ $t('nav.library') }} →</router-link>
      </div>
      <div v-else class="my-books">
        <router-link v-for="b in myBooks" :key="b.slug" :to="`/play/${b.slug}`" class="my-book hover-lift">
          <div class="my-book__cover"><BookCover :book="b" hide-title /></div>
          <div class="my-book__text">
            <div class="my-book__title">{{ b.title }}</div>
            <div class="my-book__meta">
              <q-icon :name="b.icon" size="15px" />{{ b.meta }}
            </div>
          </div>
        </router-link>
      </div>
    </section>

    <div class="account__grid">
      <!-- ДАННИ -->
      <section class="glass q-pa-lg rise" style="--d: 200ms">
        <div class="card-kicker"><q-icon name="sym_r_person" />{{ $t('account.personal') }}</div>
        <q-form class="stack-form" @submit.prevent="saveName">
          <q-input v-model="name" outlined :label="$t('auth.name')">
            <!-- аватарът на собственика – отваря редактора -->
            <template #append>
              <q-btn flat round dense icon="sym_r_face_retouching_natural" :aria-label="$t('avatar.title')" @click="openOwnerFace">
                <q-tooltip>{{ $t('avatar.title') }}</q-tooltip>
              </q-btn>
            </template>
          </q-input>
          <q-input :model-value="auth.user?.email" outlined :label="$t('auth.email')" readonly />
          <div>
            <q-btn type="submit" unelevated rounded no-caps class="btn-ghost" :label="$t('auth.save')" :loading="busy === 'name'" />
          </div>
        </q-form>
      </section>

      <!-- ПАРОЛА -->
      <section class="glass q-pa-lg rise" style="--d: 260ms">
        <div class="card-kicker"><q-icon name="sym_r_shield_lock" />{{ $t('account.security') }}</div>
        <q-form class="stack-form" @submit.prevent="savePassword">
          <q-input
            v-model="newPassword"
            outlined
            type="password"
            :label="$t('auth.newPassword')"
            autocomplete="new-password"
            :rules="[(v) => !v || v.length >= 8 || $t('auth.rules.password')]"
          />
          <div>
            <q-btn
              type="submit"
              unelevated
              rounded
              no-caps
              class="btn-ghost"
              :label="$t('account.changePassword')"
              :disable="!newPassword"
              :loading="busy === 'password'"
            />
          </div>
        </q-form>
      </section>
    </div>
      </q-tab-panel>
    </q-tab-panels>

    <AvatarBuilder
      v-model="faceOpen"
      :face="family.owner?.face"
      :seed="family.owner?.id || 'gbh'"
      :name="name || auth.displayName"
      :persist="saveOwnerFace"
    />
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'
import BookCover from '@/components/BookCover.vue'
import AvatarBuilder from '@/components/avatar/AvatarBuilder.vue'
import { useFamilyStore } from '@/stores/family.js'
import FamilyTab from '@/components/account/FamilyTab.vue'
import CollectionTab from '@/components/account/CollectionTab.vue'
import ReportTab from '@/components/account/ReportTab.vue'
import CreditsTab from '@/components/account/CreditsTab.vue'
import ShippingTab from '@/components/account/ShippingTab.vue'
import { CLOUD_SAVE_FOR_ALL, PAYMENTS_ENABLED, SHOW_PLANS, PLANS_PATH } from '@/config/app.js'

const $q = useQuasar()
const { t } = useI18n()
const errorText = useErrorText()
const family = useFamilyStore()

// Аватар от „Лични данни“ (същият като в „Семейство“ → твоя профил)
const faceOpen = ref(false)
async function openOwnerFace() {
  await family.load()
  if (!family.owner) {
    // базата още е без читателските профили → към „Семейство“
    tab.value = 'family'
    return
  }
  faceOpen.value = true
}
async function saveOwnerFace(face) {
  try {
    await family.setFace(family.owner.id, face)
    $q.notify({ type: 'positive', message: t('avatar.saved') })
  } catch (e) {
    throw new Error(errorText(e))
  }
}
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const books = useBooksStore()
const prefs = usePrefsStore()

const tabs = computed(() => [
  { name: 'overview', icon: 'sym_r_person', label: 'account.tabs.overview' },
  { name: 'family', icon: 'sym_r_family_restroom', label: 'account.tabs.family' },
  { name: 'collection', icon: 'sym_r_trophy', label: 'account.tabs.collection' },
  { name: 'report', icon: 'sym_r_monitoring', label: 'account.tabs.report' },
  { name: 'credits', icon: 'sym_r_stars', label: 'account.tabs.credits' },
  ...(auth.isLifetime ? [{ name: 'shipping', icon: 'sym_r_local_post_office', label: 'account.tabs.shipping' }] : [])
])
const tab = ref(typeof route.query.tab === 'string' ? route.query.tab : 'overview')
watch(tab, (v) => router.replace({ query: v === 'overview' ? {} : { tab: v } }))

const busy = ref('')
const name = ref(auth.profile?.full_name || '')
const newPassword = ref('')
const waitingForStripe = ref(false)

watch(
  () => auth.profile?.full_name,
  (v) => {
    if (v && !name.value) name.value = v
  }
)

const fmt = (d) => prefs.formatDate(d)

const status = computed(() => {
  const a = auth.access
  if (!a) return { tone: 'neutral', icon: 'sym_r_hourglass', title: t('account.loading'), text: '' }

  if (auth.isLifetime)
    return { tone: 'ok', icon: 'sym_r_all_inclusive', title: t('account.lifetimeT'), text: t('account.lifetimeD') }

  if (auth.isSubscribed) {
    const title =
      a.plan === 'yearly' ? t('account.yearlyT') : a.plan === 'monthly' ? t('account.monthlyT') : t('account.subT')
    if (a.subscription_status === 'past_due')
      return { tone: 'warn', icon: 'sym_r_warning', title: t('account.pastDueT'), text: t('account.pastDueD') }
    if (a.cancel_at_period_end)
      return { tone: 'warn', icon: 'sym_r_event_busy', title: t('account.cancelT'), text: t('account.cancelD', { date: fmt(a.all_access_until) }) }
    return { tone: 'ok', icon: 'sym_r_workspace_premium', title, text: t('account.subD', { date: fmt(a.all_access_until) }) }
  }

  if (auth.onFreeTier) return { tone: 'ok', icon: 'sym_r_redeem', title: t('free.accountT'), text: CLOUD_SAVE_FOR_ALL ? t('free.accountDCloud') : t('free.accountD') }

  return { tone: 'off', icon: 'sym_r_auto_stories', title: t('account.noneT'), text: t('account.noneD') }
})

// Книгите с право – купени, безплатна, или всички при абонамент
const myBooks = computed(() => {
  if (auth.hasAllAccess) {
    return books.items.map((b) => ({ ...b, icon: 'sym_r_workspace_premium', meta: t('account.viaAll') }))
  }
  if (auth.onFreeTier) {
    // всички книги; купените/безплатната остават със своя етикет
    return books.items.map((b) => {
      const e = auth.bookEntitlement(b.slug)
      if (e && !e.expires_at) return { ...b, icon: 'sym_r_verified', meta: t('account.forever') }
      return { ...b, icon: 'sym_r_redeem', meta: t('free.meta') }
    })
  }
  return auth.ownedBooks
    .map((e) => {
      const b = books.bySlug(e.slug)
      if (!b) return null
      return e.expires_at
        ? { ...b, icon: 'sym_r_schedule', meta: t('account.until', { date: fmt(e.expires_at) }) }
        : { ...b, icon: 'sym_r_verified', meta: t('account.forever') }
    })
    .filter(Boolean)
})

onMounted(async () => {
  books.load()
  await auth.loadAccess()
  const q = route.query
  if (q.checkout === 'cancel') $q.notify({ message: t('account.canceledCheckout') })
  if (q.checkout === 'success') {
    waitingForStripe.value = true
    const ok = auth.hasAllAccess || (await auth.waitForAccess(() => auth.hasAllAccess))
    waitingForStripe.value = false
    $q.notify(ok ? { type: 'positive', message: t('account.thanks') } : { type: 'warning', message: t('account.processing') })
  }
  if (q.checkout) router.replace({ query: tab.value === 'overview' ? {} : { tab: tab.value } })
})

async function run(key, fn) {
  busy.value = key
  try {
    await fn()
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    busy.value = ''
  }
}

const portal = () => run('portal', () => auth.openBillingPortal())
const saveName = () =>
  run('name', async () => {
    await auth.updateName(name.value.trim())
    $q.notify({ type: 'positive', message: t('account.saved') })
  })
const savePassword = () =>
  run('password', async () => {
    await auth.updatePassword(newPassword.value)
    newPassword.value = ''
    $q.notify({ type: 'positive', message: t('auth.passwordChanged') })
  })
</script>

<style lang="scss" scoped>
.account {
  max-width: 1000px;
  padding-top: 40px;
  padding-bottom: 40px;

  @media (max-width: 599px) {
    padding-top: 20px;
  }

  &__title {
    font-size: clamp(2rem, 4.5vw, 3rem);
    margin: 0 0 26px;

    @media (max-width: 599px) {
      margin-bottom: 16px;
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-top: 20px;

    @media (max-width: 767px) {
      grid-template-columns: 1fr;
    }
  }
}

.status {
  --tone: var(--indigo);
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 26px;
  position: relative;
  overflow: hidden;

  &--ok {
    --tone: var(--mint);
  }
  &--warn {
    --tone: var(--gold);
  }
  &--off {
    --tone: var(--indigo);
  }

  &::before {
    content: '';
    position: absolute;
    left: -10%;
    top: -80%;
    width: 45%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--tone);
    filter: blur(80px);
    opacity: 0.18;
  }

  &__icon {
    width: 72px;
    height: 72px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 22px;
    color: var(--tone);
    background: color-mix(in srgb, var(--tone) 15%, transparent);
    position: relative;
  }

  &__text {
    flex: 1;
    position: relative;
  }

  &__kicker {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__title {
    font-family: var(--font-display);
    font-size: 1.3rem;
    font-weight: 700;
    margin: 4px 0;
    letter-spacing: -0.02em;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    position: relative;
  }

  @media (max-width: 767px) {
    flex-wrap: wrap;

    &__actions {
      width: 100%;
    }
  }

  @media (max-width: 599px) {
    gap: 14px;
    padding: 18px;

    &__icon {
      width: 48px;
      height: 48px;
      border-radius: 16px;

      .q-icon {
        font-size: 26px !important;
      }
    }

    &__text {
      flex: 1 1 calc(100% - 64px);
      min-width: 0;
    }

    &__title {
      font-size: 1.12rem;
    }

    &__actions .q-btn {
      width: 100%;
    }
  }
}


.tabs {
  border-bottom: 1px solid var(--line);

  @media (max-width: 599px) {
    margin-left: -12px;
    margin-right: -12px;

    :deep(.q-tab) {
      padding: 0 10px;
      min-height: 58px;
    }

    :deep(.q-tab__label) {
      font-size: 0.75rem;
    }
  }

  :deep(.q-tab) {
    border-radius: 12px 12px 0 0;
    padding: 0 14px;
    font-weight: 700;
  }
}

.panels {
  background: transparent;
  color: inherit;
  margin: 0 -16px;

  :deep(.q-tab-panel) {
    padding: 20px 16px;
  }
}

.founder-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 8px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  vertical-align: middle;
  color: #2a1a05;
  background: var(--gold-grad);

  .q-icon {
    font-size: 16px;
  }
}

.my-books {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}

.my-book {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--line);
  background: var(--surface);
  text-decoration: none;
  color: var(--text);

  &__cover {
    width: 52px;
    flex: none;
  }

  &__title {
    font-weight: 700;
    line-height: 1.25;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 0.8rem;
    color: var(--muted);
    margin-top: 4px;
  }
}
</style>
