<template>
  <q-page class="flex flex-center q-pa-md">
    <div class="glass-strong q-pa-xl rise" style="width: 100%; max-width: 440px">
      <h1 class="text-h5 q-mt-none">{{ $t('auth.resetTitle') }}</h1>

      <!-- няма сесия: линкът е изтекъл / вече отворен → нов линк направо оттук -->
      <template v-if="!auth.isLoggedIn">
        <div v-if="sentTo" class="row no-wrap items-center q-gutter-sm">
          <q-icon name="sym_r_mark_email_read" size="32px" class="text-gold" />
          <div>{{ $t('auth.sentReset', { email: sentTo }) }}</div>
        </div>
        <template v-else>
          <p class="text-muted">{{ AUTH_URL_ERROR ? $t('auth.resetExpired') : $t('auth.resetInvalid') }}</p>
          <q-form class="stack-form" @submit.prevent="resend">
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
            <q-btn type="submit" unelevated rounded no-caps class="btn-gold full-width" :label="$t('auth.resetSendNew')" :loading="loading" />
          </q-form>
        </template>
      </template>

      <q-form v-else class="stack-form" @submit.prevent="save">
        <q-input
          v-model="password"
          outlined
          type="password"
          :label="$t('auth.newPassword')"
          autocomplete="new-password"
          :rules="[(v) => (v && v.length >= 8) || $t('auth.rules.password')]"
        />
        <q-btn type="submit" unelevated rounded no-caps class="btn-gold full-width" :label="$t('auth.save')" :loading="loading" />
      </q-form>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { AUTH_URL_ERROR } from '@/lib/supabase.js'

const $q = useQuasar()
const { t } = useI18n()
const errorText = useErrorText()
const router = useRouter()
const auth = useAuthStore()
const password = ref('')
const loading = ref(false)
const email = ref('')
const sentTo = ref('')

async function resend() {
  loading.value = true
  try {
    await auth.sendPasswordReset(email.value.trim())
    sentTo.value = email.value.trim()
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    loading.value = false
  }
}

async function save() {
  loading.value = true
  try {
    await auth.updatePassword(password.value)
    $q.notify({ type: 'positive', message: t('auth.passwordChanged') })
    router.replace('/library')
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    loading.value = false
  }
}
</script>
