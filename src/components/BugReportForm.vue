<!--
  Форма за доклад на бъг → таблица public.bug_reports (Supabase).
  Само за влезли потребители; гостите виждат „Изисква регистрация“ и бутони за вход.
-->
<template>
  <div class="bug-form glass-strong" :class="{ 'bug-form--guest': isGuest }">
    <!-- благодарим -->
    <transition name="fade" mode="out-in">
      <div v-if="sent" key="sent" class="bug-form__done">
        <div class="bug-form__check"><q-icon name="sym_r_check" size="34px" /></div>
        <div class="bug-form__done-title">{{ $t('bugs.thanksTitle') }}</div>
        <p class="text-muted">{{ $t('bugs.thanksText') }}</p>
        <q-btn unelevated rounded no-caps class="btn-ghost" icon="sym_r_bug_report" :label="$t('bugs.another')" @click="reset" />
      </div>

      <!-- докладите са само за влезли потребители -->
      <div v-else-if="isGuest" key="guest" class="bug-form__done bug-form__guest">
        <q-icon name="sym_r_lock" size="34px" class="text-gold" />
        <p class="text-muted q-mt-sm">{{ $t('bugs.noBackend') }}</p>
        <div v-if="isConfigured" class="row q-gutter-sm justify-center">
          <q-btn
            unelevated
            rounded
            no-caps
            class="btn-gold"
            :label="$t('nav.register')"
            :to="{ path: '/auth', query: { mode: 'register', redirect: backTo } }"
          />
          <q-btn unelevated rounded no-caps class="btn-ghost" :label="$t('nav.login')" :to="{ path: '/auth', query: { redirect: backTo } }" />
        </div>
        <a v-if="BUGS_EMAIL" :href="`mailto:${BUGS_EMAIL}?subject=Game%20Book%20Hub%20bug`" class="bug-form__mail q-mt-sm">
          {{ $t('bugs.mailUs', { email: BUGS_EMAIL }) }}
        </a>
      </div>

      <q-form v-else key="form" class="stack-form" @submit.prevent="submit">
        <q-select
          v-model="area"
          outlined
          emit-value
          map-options
          :options="areaOptions"
          :label="$t('bugs.area')"
          :rules="[(v) => !!v || $t('bugs.rules.area')]"
        >
          <template #prepend><q-icon name="sym_r_location_on" /></template>
        </q-select>

        <q-input
          v-model="description"
          outlined
          autogrow
          type="textarea"
          maxlength="4000"
          :label="$t('bugs.description')"
          :hint="$t('bugs.descriptionHint')"
          :rules="[(v) => (v && v.trim().length >= 10) || $t('bugs.rules.description')]"
          input-style="min-height: 96px"
        />

        <q-input
          v-model="expected"
          outlined
          autogrow
          type="textarea"
          maxlength="2000"
          :label="$t('bugs.expected')"
          input-style="min-height: 48px"
        />

        <q-input
          v-model="email"
          outlined
          type="email"
          autocomplete="email"
          :label="$t('bugs.email')"
          :hint="$t('bugs.emailHint')"
          :rules="[(v) => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || $t('bugs.rules.email')]"
        >
          <template #prepend><q-icon name="sym_r_alternate_email" /></template>
        </q-input>

        <!-- капан за ботове: хората не го виждат -->
        <input v-model="website" class="bug-form__trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />

        <div class="bug-form__tech text-muted">
          <q-icon name="sym_r_info" size="16px" />
          <span>{{ $t('bugs.techInfo') }}</span>
        </div>

        <q-btn
          type="submit"
          unelevated
          rounded
          no-caps
          size="lg"
          class="btn-gold full-width"
          icon="sym_r_send"
          :label="$t('bugs.submit')"
          :loading="loading"
        />
      </q-form>
    </transition>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase.js'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { BUGS_EMAIL, isConfigured } from '@/config/app.js'

const props = defineProps({
  /** предварително избрано място: 'hub' | slug на книга */
  initialArea: { type: String, default: '' }
})

const $q = useQuasar()
const { t, te } = useI18n()
const auth = useAuthStore()
const books = useBooksStore()
const prefs = usePrefsStore()

const area = ref(props.initialArea || null)
const description = ref('')
const expected = ref('')
const email = ref(auth.user?.email || '')
const website = ref('') // honeypot
const loading = ref(false)
const sent = ref(false)

onMounted(() => books.load())
watch(
  () => auth.user?.email,
  (v) => {
    if (v && !email.value) email.value = v
  }
)
watch(
  () => props.initialArea,
  (v) => {
    if (v) area.value = v
  }
)

const areaOptions = computed(() => [
  { label: t('bugs.areaHub'), value: 'hub' },
  ...books.items.map((b) => ({ label: b.title, value: b.slug })),
  { label: t('bugs.areaOther'), value: 'other' }
])

const clip = (v, n) => (v ? String(v).slice(0, n) : null)

// гост (или няма база): вместо формата – „Изисква регистрация“, на нивото на „Какво ни помага най-много“
const isGuest = computed(() => !sent.value && (!isConfigured || !auth.isLoggedIn))

// след вход – обратно към формата (на началната страница или на /bugs)
const backTo = computed(() => (typeof window !== 'undefined' && window.location.pathname === '/' ? '/#bugs' : '/bugs'))

async function submit() {
  // бот е попълнил скритото поле → правим се, че е изпратено
  if (website.value) {
    sent.value = true
    return
  }
  loading.value = true
  try {
    const { error } = await supabase.from('bug_reports').insert({
      area: area.value,
      description: description.value.trim(),
      expected: expected.value.trim() || null,
      email: email.value.trim() || null,
      page_url: clip(window.location.href, 500),
      user_agent: clip(navigator.userAgent, 500),
      viewport: `${window.innerWidth}x${window.innerHeight}@${window.devicePixelRatio || 1}`,
      locale: prefs.locale,
      theme: prefs.theme,
      user_id: auth.user?.id ?? null
    })
    if (error) throw error
    sent.value = true
  } catch (e) {
    // пълната грешка – в конзолата (F12), кратко обяснение – в известието
    console.error('[bug_reports]', e)
    const code = e?.message
    const known = code && te(`bugs.errors.${code}`)
    $q.notify({
      type: 'negative',
      message: known ? t(`bugs.errors.${code}`) : t('bugs.errors.generic'),
      caption: known ? undefined : [e?.code, e?.message].filter(Boolean).join(' · ').slice(0, 160),
      timeout: 8000
    })
  } finally {
    loading.value = false
  }
}

function reset() {
  description.value = ''
  expected.value = ''
  sent.value = false
}
</script>

<style lang="scss" scoped>
.bug-form {
  padding: clamp(20px, 3.5vw, 32px);
  box-shadow: var(--shadow-lg);

  // гост: компактен блок, центриран по височина (секцията го изравнява със съветите)
  &--guest {
    padding: 20px 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 26px;

    @media (max-width: 899px) {
      margin-top: 0;
    }
  }

  &__guest {
    padding: 4px 0;

    .q-icon {
      margin-bottom: 2px;
    }

    p {
      margin: 6px 0 14px;
      font-weight: 700;
      color: var(--text);
    }
  }

  &__trap {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
    opacity: 0;
  }

  &__tech {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    font-size: 0.82rem;
    line-height: 1.45;

    .q-icon {
      flex: none;
      margin-top: 1px;
    }
  }

  &__done {
    text-align: center;
    padding: 28px 8px;
  }

  &__check {
    width: 68px;
    height: 68px;
    margin: 0 auto 14px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: #0b2a20;
    background: var(--mint);
    animation: pop 0.5s var(--ease-out);
  }

  &__done-title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.4rem;
    margin-bottom: 6px;
  }

  &__mail {
    font-weight: 700;
  }
}

@keyframes pop {
  from {
    transform: scale(0.4);
    opacity: 0;
  }
  to {
    transform: none;
    opacity: 1;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
