<template>
  <div class="shipping">
    <div class="hero glass">
      <q-icon name="sym_r_local_post_office" size="34px" />
      <div>
        <div class="text-weight-bold">{{ $t('shipping.title') }}</div>
        <div class="text-muted">{{ $t('shipping.lead') }}</div>
      </div>
      <span v-if="existing" class="status" :class="`status--${existing.status}`">{{ $t(`shipping.status.${existing.status}`) }}</span>
    </div>

    <q-form class="stack-form q-mt-lg" @submit.prevent="save">
      <q-input v-model="form.full_name" outlined :disable="locked" :label="$t('shipping.fullName')" :rules="[req]" />
      <q-input v-model="form.address" outlined :disable="locked" :label="$t('shipping.address')" :rules="[req]" />
      <div class="row q-col-gutter-md">
        <q-input v-model="form.city" outlined class="col-12 col-sm-6" :disable="locked" :label="$t('shipping.city')" :rules="[req]" />
        <q-input v-model="form.postcode" outlined class="col-6 col-sm-3" :disable="locked" :label="$t('shipping.postcode')" :rules="[req]" />
        <q-input v-model="form.country" outlined class="col-6 col-sm-3" :disable="locked" :label="$t('shipping.country')" :rules="[req]" />
      </div>
      <q-input v-model="form.phone" outlined :disable="locked" :label="$t('shipping.phone')" :hint="$t('shipping.phoneHint')" />
      <div class="text-caption text-muted">{{ $t('shipping.privacy') }}</div>
      <div v-if="!locked">
        <q-btn type="submit" unelevated rounded no-caps class="btn-gold" icon="sym_r_send" :label="$t('shipping.save')" :loading="saving" />
      </div>
    </q-form>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase.js'
import { useAuthStore } from '@/stores/auth.js'
import { useErrorText } from '@/composables/useErrorText.js'

const $q = useQuasar()
const { t, locale } = useI18n()
const auth = useAuthStore()
const errorText = useErrorText()

const FIELDS = ['full_name', 'address', 'city', 'postcode', 'country', 'phone']
const existing = ref(null)
const saving = ref(false)
const form = reactive({
  full_name: auth.profile?.full_name || '',
  address: '',
  city: '',
  postcode: '',
  country: locale.value === 'en' ? 'Bulgaria' : 'България',
  phone: ''
})

const locked = computed(() => existing.value && existing.value.status !== 'new')
const req = (v) => !!String(v ?? '').trim() || t('shipping.required')

onMounted(async () => {
  const { data } = await supabase.from('reward_shipments').select('*').eq('user_id', auth.user.id).maybeSingle()
  if (data) {
    existing.value = data
    FIELDS.forEach((k) => (form[k] = data[k] ?? ''))
  }
})

async function save() {
  saving.value = true
  try {
    const row = Object.fromEntries(FIELDS.map((k) => [k, String(form[k] ?? '').trim() || null]))
    const q = existing.value
      ? supabase.from('reward_shipments').update(row).eq('user_id', auth.user.id)
      : supabase.from('reward_shipments').insert({ ...row, user_id: auth.user.id })
    const { data, error } = await q.select('*').single()
    if (error) throw error
    existing.value = data
    $q.notify({ type: 'positive', message: t('shipping.saved') })
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    saving.value = false
  }
}
</script>

<style lang="scss" scoped>
.shipping {
  max-width: 640px;
}

.hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;

  > .q-icon {
    color: var(--gold);
  }

  > div {
    flex: 1;
  }
}

.status {
  font-size: 0.75rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
  background: var(--surface-hover);

  &--sent,
  &--delivered {
    color: #0b2a20;
    background: #8ff0d0;
  }
}
</style>
