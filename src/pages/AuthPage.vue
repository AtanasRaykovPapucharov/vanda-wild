<template>
  <q-page class="auth page-container">
    <!-- лява част: илюстрация -->
    <aside v-if="$q.screen.gt.sm" class="auth__art">
      <div class="auth__covers">
        <div v-for="(b, i) in books.items.slice(0, 4)" :key="b.slug" class="auth__cover" :style="{ '--i': i }">
          <BookCover :book="b" />
        </div>
      </div>
      <blockquote class="auth__quote font-accent">{{ $t('auth.quote') }}</blockquote>
    </aside>

    <!-- форма -->
    <div class="auth__panel glass-strong rise">
      <h1 class="auth__title">{{ title }}</h1>
      <p class="text-muted q-mb-lg">{{ lead }}</p>

      <div v-if="mode !== 'forgot'" class="auth__tabs" role="tablist">
        <span class="auth__tabs-pill" :style="{ transform: mode === 'register' ? 'translateX(100%)' : 'none' }" />
        <button type="button" role="tab" :aria-selected="mode === 'login'" :class="{ 'is-active': mode === 'login' }" @click="mode = 'login'">
          {{ $t('auth.tabLogin') }}
        </button>
        <button type="button" role="tab" :aria-selected="mode === 'register'" :class="{ 'is-active': mode === 'register' }" @click="mode = 'register'">
          {{ $t('auth.tabRegister') }}
        </button>
      </div>

      <transition name="fade" mode="out-in">
        <div v-if="sentTo" key="sent" class="auth__sent">
          <q-icon name="sym_r_mark_email_read" size="40px" class="text-gold" />
          <div>{{ mode === 'forgot' ? $t('auth.sentReset', { email: sentTo }) : $t('auth.sentConfirm', { email: sentTo }) }}</div>
        </div>

        <q-form v-else :key="mode" class="stack-form" @submit.prevent="submit">
          <q-input
            v-if="mode === 'register'"
            v-model="fullName"
            outlined
            :label="$t('auth.name')"
            autocomplete="name"
            :rules="[(v) => !!v?.trim() || $t('auth.rules.name')]"
          >
            <template #prepend><q-icon name="sym_r_person" /></template>
          </q-input>
          <q-input
            v-model="email"
            outlined
            type="email"
            :label="$t('auth.email')"
            autocomplete="email"
            :rules="[(v) => /.+@.+\..+/.test(v) || $t('auth.rules.email')]"
          >
            <template #prepend><q-icon name="sym_r_mail" /></template>
          </q-input>
          <q-input
            v-if="mode !== 'forgot'"
            v-model="password"
            outlined
            :type="showPwd ? 'text' : 'password'"
            :label="$t('auth.password')"
            :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
            :rules="[(v) => (v && v.length >= 8) || $t('auth.rules.password')]"
          >
            <template #prepend><q-icon name="sym_r_key" /></template>
            <template #append>
              <q-icon
                :name="showPwd ? 'sym_r_visibility_off' : 'sym_r_visibility'"
                class="cursor-pointer"
                @click="showPwd = !showPwd"
              />
            </template>
          </q-input>

          <q-checkbox v-if="mode === 'register'" v-model="acceptTerms" dense class="text-muted">
            {{ $t('auth.acceptTerms') }}
            <a href="/terms" @click.prevent.stop="openTerms">{{ $t('auth.termsLink') }}</a>
            {{ $t('auth.and') }}
            <a href="/privacy" target="_blank" @click.stop>{{ $t('auth.privacyLink') }}</a>
          </q-checkbox>

          <q-btn
            type="submit"
            unelevated
            rounded
            no-caps
            size="lg"
            class="btn-gold full-width q-mt-xs"
            :loading="loading"
            :disable="mode === 'register' && !acceptTerms"
            :label="submitLabel"
          />

          <div class="row justify-between text-body2">
            <a v-if="mode === 'login'" href="#" @click.prevent="mode = 'forgot'">{{ $t('auth.forgotLink') }}</a>
            <a v-if="mode === 'forgot'" href="#" @click.prevent="mode = 'login'">{{ $t('auth.backToLogin') }}</a>
          </div>
        </q-form>
      </transition>

      <template v-if="ENABLE_GOOGLE && mode !== 'forgot' && !sentTo">
        <div class="auth__or"><span>{{ $t('auth.or') }}</span></div>
        <q-btn
          unelevated
          rounded
          no-caps
          class="btn-ghost full-width"
          icon="img:https://www.gstatic.com/images/branding/product/1x/googleg_48dp.png"
          :label="$t('auth.google')"
          @click="google"
        />
      </template>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { ENABLE_GOOGLE, FREE_TIER } from '@/config/app.js'
import BookCover from '@/components/BookCover.vue'
import { useTermsDialog } from '@/composables/useTermsDialog.js'

const $q = useQuasar()
const { t } = useI18n()
const errorText = useErrorText()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const books = useBooksStore()

const mode = ref(route.query.mode === 'register' ? 'register' : 'login')
const fullName = ref('')
const email = ref('')
const password = ref('')
const showPwd = ref(false)
const acceptTerms = ref(false)
const loading = ref(false)
const sentTo = ref('')

// "условията за ползване" отваря диалога; "Приемам" там отмята и полето
const terms = useTermsDialog()
const openTerms = () => terms.open({ onAccept: () => (acceptTerms.value = true) })

onMounted(() => books.load())
watch(mode, () => (sentTo.value = ''))

const redirect = computed(() =>
  typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
    ? route.query.redirect
    : '/library'
)

const title = computed(
  () => ({ login: t('auth.loginTitle'), register: t('auth.registerTitle'), forgot: t('auth.forgotTitle') })[mode.value]
)
const lead = computed(() =>
  mode.value === 'register' ? (FREE_TIER ? t('free.registerLead') : t('auth.registerLead')) : t('auth.loginLead')
)
const submitLabel = computed(
  () =>
    ({
      login: t('auth.submitLogin'),
      register: t('auth.submitRegister'),
      forgot: t('auth.submitForgot')
    })[mode.value]
)

async function submit() {
  loading.value = true
  try {
    if (mode.value === 'login') {
      await auth.signIn({ email: email.value.trim(), password: password.value })
      router.replace(redirect.value)
    } else if (mode.value === 'register') {
      const { needsConfirmation } = await auth.signUp({
        email: email.value.trim(),
        password: password.value,
        fullName: fullName.value.trim(),
        redirectPath: redirect.value
      })
      if (needsConfirmation) {
        sentTo.value = email.value.trim()
      } else {
        $q.notify({ type: 'positive', message: t('auth.welcome') })
        router.replace(redirect.value)
      }
    } else {
      await auth.sendPasswordReset(email.value.trim())
      sentTo.value = email.value.trim()
    }
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    loading.value = false
  }
}

async function google() {
  try {
    await auth.signInWithGoogle(redirect.value)
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  }
}
</script>

<style lang="scss" scoped>
.auth {
  display: grid;
  grid-template-columns: 1fr minmax(0, 460px);
  gap: 56px;
  align-items: center;
  padding-top: 40px;
  padding-bottom: 40px;
  min-height: calc(100svh - 200px);

  @media (max-width: 1023px) {
    grid-template-columns: 1fr;
    justify-items: center;
  }

  &__art {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 40px;
  }

  &__covers {
    position: relative;
    width: 100%;
    max-width: 520px;
    height: 360px;
  }

  &__cover {
    position: absolute;
    width: 42%;
    top: calc(var(--i) * 6%);
    left: calc(var(--i) * 19%);
    transform: rotate(calc((var(--i) - 1.5) * 7deg));
    animation: float 8s ease-in-out infinite;
    animation-delay: calc(var(--i) * -2s);
  }

  &__quote {
    margin: 0;
    font-size: 1.5rem;
    text-align: center;
    max-width: 420px;
    color: var(--text);
    opacity: 0.85;
  }

  &__panel {
    width: 100%;
    padding: clamp(24px, 4vw, 38px);
    box-shadow: var(--shadow-lg);
  }

  &__title {
    font-size: 1.8rem;
    margin: 0 0 6px;
  }

  &__tabs {
    position: relative;
    display: grid;
    grid-template-columns: 1fr 1fr;
    padding: 4px;
    border-radius: 999px;
    background: var(--surface);
    border: 1px solid var(--line);
    margin-bottom: 22px;

    button {
      position: relative;
      z-index: 1;
      border: 0;
      background: transparent;
      padding: 10px;
      font: 700 0.92rem var(--font-body);
      color: var(--muted);
      cursor: pointer;
      border-radius: 999px;
      transition: color 0.3s;

      &.is-active {
        color: #24180a;
      }
    }
  }

  &__tabs-pill {
    position: absolute;
    top: 4px;
    bottom: 4px;
    left: 4px;
    width: calc(50% - 4px);
    border-radius: 999px;
    background: var(--gold-grad);
    transition: transform 0.4s var(--ease-out);
  }

  &__sent {
    display: flex;
    gap: 14px;
    align-items: center;
    padding: 18px;
    border-radius: var(--radius-sm);
    background: var(--surface);
    border: 1px solid var(--line);
  }

  &__or {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 18px 0;
    color: var(--muted);
    font-size: 0.85rem;

    &::before,
    &::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--line);
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
