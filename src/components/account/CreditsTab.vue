<template>
  <div class="credits">
    <PerkLock v-if="!auth.hasAllAccess" icon="sym_r_stars" :text="$t('credits.lock')" />
    <p class="text-muted">{{ $t('credits.lead') }}</p>

    <q-form class="stack-form" @submit.prevent="save">
      <q-toggle v-model="optIn" color="warning" :label="$t('credits.optIn')" />
      <q-input
        v-model="name"
        outlined
        maxlength="60"
        :disable="!optIn"
        :label="$t('credits.name')"
        :hint="$t('credits.nameHint')"
        :placeholder="auth.profile?.full_name || ''"
      />

      <!-- как ще изглежда в книгата -->
      <div class="preview" :class="{ 'is-off': !optIn }">
        <div class="preview__kicker font-accent">{{ $t('credits.previewTitle') }}</div>
        <div class="preview__name" :class="{ 'is-founder': auth.isFounder }">
          <q-icon v-if="auth.isFounder" name="sym_r_military_tech" />
          {{ shownName || '—' }}
        </div>
        <div class="text-caption text-muted">{{ auth.isFounder ? $t('credits.founderRow') : $t('credits.supporterRow') }}</div>
      </div>

      <div>
        <q-btn type="submit" unelevated rounded no-caps class="btn-gold" :label="$t('auth.save')" :loading="saving" />
      </div>
    </q-form>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useErrorText } from '@/composables/useErrorText.js'
import PerkLock from '@/components/PerkLock.vue'

const $q = useQuasar()
const { t } = useI18n()
const auth = useAuthStore()
const errorText = useErrorText()

const optIn = ref(false)
const name = ref('')
const saving = ref(false)

watch(
  () => auth.profile,
  (p) => {
    optIn.value = Boolean(p?.credits_opt_in)
    name.value = p?.credits_name || ''
  },
  { immediate: true }
)

const shownName = computed(() => name.value.trim() || auth.profile?.full_name || '')

async function save() {
  saving.value = true
  try {
    await auth.updateCredits({ optIn: optIn.value, name: name.value })
    $q.notify({ type: 'positive', message: t('account.saved') })
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    saving.value = false
  }
}
</script>

<style lang="scss" scoped>
.credits {
  max-width: 560px;
}

.preview {
  padding: 22px;
  text-align: center;
  border-radius: 20px;
  border: 1px solid var(--line);
  background:
    radial-gradient(80% 120% at 50% 0%, color-mix(in srgb, var(--gold) 12%, transparent), transparent 70%),
    var(--surface);
  transition: opacity 0.2s ease;

  &.is-off {
    opacity: 0.45;
  }

  &__kicker {
    font-style: italic;
    color: var(--muted);
    margin-bottom: 6px;
  }

  &__name {
    font-family: var(--font-display);
    font-size: 1.3rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;

    &.is-founder {
      color: var(--gold);
    }
  }
}
</style>
