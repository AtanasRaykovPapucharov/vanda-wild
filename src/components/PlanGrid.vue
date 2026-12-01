<!--
  Безплатният план (FREE_TIER) + трите платени варианта (месечен, годишен, доживотен).
  Докато PAYMENTS_ENABLED е false, платените са сиви и неактивни („Скоро“).
-->
<template>
  <div class="plans">
    <!-- безплатен план завинаги -->
    <div v-if="FREE_TIER" v-reveal class="tier glass">
      <div class="tier__left">
        <div class="tier__icon"><q-icon name="sym_r_redeem" size="28px" /></div>
        <div>
          <div class="tier__name">{{ $t('free.planName') }}</div>
          <div class="text-muted">{{ $t('free.planDesc') }}</div>
          <div class="tier__price">
            <span class="font-display">{{ money(0) }}</span>
            <span class="text-muted">{{ $t('free.unit') }}</span>
          </div>
        </div>
      </div>
      <ul class="tier__features">
        <li><q-icon name="sym_r_check" size="18px" />{{ $t('free.fAll') }}</li>
        <li><q-icon name="sym_r_check" size="18px" />{{ $t('free.fNoAccount') }}</li>
        <li v-if="!CLOUD_SAVE_FOR_ALL" class="tier__local">
          <q-icon name="sym_r_save" size="18px" />{{ $t('free.fLocal') }}
          <q-icon name="sym_r_info" size="16px" class="tier__hint">
            <q-tooltip max-width="260px" class="text-body2">{{ $t('free.localHint') }}</q-tooltip>
          </q-icon>
        </li>
        <li v-if="CLOUD_SAVE_FOR_ALL" class="tier__cloud">
          <q-icon name="sym_r_cloud_done" size="18px" />{{ $t('free.fCloudTemp') }}
        </li>
      </ul>
      <q-btn
        unelevated
        rounded
        no-caps
        size="lg"
        class="btn-gold tier__cta"
        icon-right="sym_r_arrow_forward"
        :label="$t('free.cta')"
        :to="auth.isLoggedIn ? '/library' : '/#books'"
      />
    </div>

    <!-- безплатна книга (когато няма безплатен план) -->
    <div v-else-if="showFree" v-reveal class="free glass">
      <div class="free__icon"><q-icon name="sym_r_redeem" size="28px" /></div>
      <div class="free__text">
        <div class="free__title">{{ $t('pricing.freeTitle') }}</div>
        <div class="text-muted">{{ $t('pricing.freeText') }}</div>
      </div>
      <q-btn
        unelevated
        rounded
        no-caps
        class="btn-gold"
        icon-right="sym_r_arrow_forward"
        :label="$t('pricing.freeCta')"
        :to="auth.isLoggedIn ? '/library' : { path: '/auth', query: { mode: 'register' } }"
      />
    </div>

    <div class="grid">
      <article
        v-for="(p, i) in plans"
        :key="p.key"
        v-reveal="i"
        class="plan glass"
        :class="{ 'plan--featured': p.featured, 'plan--current': p.current, 'plan--soon': !PAYMENTS_ENABLED }"
      >
        <div v-if="!PAYMENTS_ENABLED" class="plan__ribbon plan__ribbon--soon">{{ $t('pricing.soon') }}</div>
        <div v-else-if="p.featured" class="plan__ribbon">{{ $t('pricing.best') }}</div>
        <div class="plan__inner">

        <div class="plan__icon" :style="{ '--c': p.color }"><q-icon :name="p.icon" size="24px" /></div>
        <div class="plan__name">{{ $t(p.name) }}</div>
        <div class="plan__desc text-muted">{{ $t(p.desc) }}</div>

        <div class="plan__price">
          <span class="plan__amount font-display">{{ price(p.key) }}</span>
          <span class="plan__unit text-muted">{{ $t(p.unit) }}</span>
        </div>
        <div class="plan__sub">
          <template v-if="p.key === 'yearly'">
            <span class="save">{{ $t('pricing.save', { n: YEARLY_SAVING }) }}</span>
            <span class="text-muted">{{ $t('pricing.perMonth', { price: money(PRICES.yearly / 12) }) }}</span>
          </template>
          <span v-else>&nbsp;</span>
        </div>

        <ul class="plan__features">
          <li v-for="f in p.features" :key="f" :class="{ 'is-strong': f === 'perks.f.heroGuaranteed' || f === 'perks.f.founder' }">
            <q-icon name="sym_r_check" size="18px" />{{ $t(f) }}
          </li>
        </ul>

        <a href="#perks" class="plan__more" @click.prevent="toPerks">{{ $t('perks.seeAll') }} →</a>

        <q-btn
          unelevated
          rounded
          no-caps
          class="full-width"
          :class="p.featured ? 'btn-gold' : 'btn-ghost'"
          :label="p.cta"
          :disable="p.disabled"
          :loading="busy === p.key"
          @click="choose(p)"
        />
        </div>
      </article>
    </div>

    <div class="text-caption text-muted q-mt-md row items-center justify-center">
      <q-icon :name="PAYMENTS_ENABLED ? 'sym_r_lock' : 'sym_r_construction'" class="q-mr-xs" />
      {{ PAYMENTS_ENABLED ? $t('pricing.note') : $t('pricing.paymentsOff') }}
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { usePrice } from '@/composables/usePrice.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { YEARLY_SAVING } from '@/config/pricing.js'
import { CLOUD_SAVE_FOR_ALL, FREE_TIER, PAYMENTS_ENABLED } from '@/config/app.js'
import { PLAN_FEATURES } from '@/config/perks.js'

const props = defineProps({
  /** показвай карето "Първата книга – безплатно" */
  free: { type: Boolean, default: true }
})

const $q = useQuasar()
const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()
const errorText = useErrorText()
const { price, money, PRICES } = usePrice()
const busy = ref('')

const showFree = computed(() => props.free && (!auth.isLoggedIn || auth.freeAvailable))

const plans = computed(() => {
  const life = auth.isLifetime
  const sub = auth.isSubscribed
  const ctaFor = (key) => {
    if (!PAYMENTS_ENABLED) return t('pricing.soon')
    if (life) return t('pricing.owned')
    if (sub && (key === 'monthly' || key === 'yearly'))
      return auth.plan === key ? t('pricing.current') : t('pricing.switchPlan')
    return t('pricing.choose')
  }
  return [
    {
      key: 'monthly',
      name: 'pricing.planMonthly',
      desc: 'pricing.planMonthlyD',
      unit: 'pricing.unitMonth',
      icon: 'sym_r_calendar_month',
      color: '#5fe0b5',
      features: PLAN_FEATURES.monthly
    },
    {
      key: 'yearly',
      name: 'pricing.planYearly',
      desc: 'pricing.planYearlyD',
      unit: 'pricing.unitYear',
      icon: 'sym_r_event_available',
      color: '#f5c06b',
      featured: true,
      features: PLAN_FEATURES.yearly
    },
    {
      key: 'lifetime',
      name: 'pricing.planLifetime',
      desc: 'pricing.planLifetimeD',
      unit: 'pricing.unitOnce',
      icon: 'sym_r_all_inclusive',
      color: '#ff8fa8',
      features: PLAN_FEATURES.lifetime
    }
  ].map((p) => ({
    ...p,
    cta: ctaFor(p.key),
    current: (sub && auth.plan === p.key) || (life && p.key === 'lifetime'),
    disabled: !PAYMENTS_ENABLED || life || (sub && auth.plan === p.key)
  }))
})

function toPerks() {
  const el = document.getElementById('perks')
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  else router.push({ path: '/pricing', hash: '#perks' })
}

async function choose(p) {
  if (!PAYMENTS_ENABLED) return
  if (!auth.isLoggedIn) {
    router.push({ path: '/auth', query: { mode: 'register', redirect: '/pricing' } })
    return
  }
  busy.value = p.key
  try {
    await auth.checkout(p.key)
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
    busy.value = ''
  }
}
</script>

<style lang="scss" scoped>
.free {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 22px;
  margin-bottom: 22px;
  position: relative;
  overflow: hidden;
  border-color: color-mix(in srgb, var(--gold) 40%, transparent);

  &::before {
    content: '';
    position: absolute;
    left: -5%;
    top: -150%;
    width: 40%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--gold);
    filter: blur(70px);
    opacity: 0.2;
  }

  &__icon {
    width: 56px;
    height: 56px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 18px;
    background: var(--gold-grad);
    color: #24180a;
    position: relative;
  }

  &__text {
    flex: 1;
    position: relative;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.15rem;
    letter-spacing: -0.02em;
  }

  @media (max-width: 599px) {
    flex-wrap: wrap;
    .q-btn {
      width: 100%;
    }
  }
}

.tier {
  display: grid;
  grid-template-columns: 1.1fr 1fr auto;
  align-items: center;
  gap: 24px;
  padding: 26px 28px;
  margin-bottom: 26px;
  position: relative;
  overflow: hidden;
  border: 1.5px solid color-mix(in srgb, var(--gold) 60%, transparent);
  box-shadow: 0 30px 60px -40px color-mix(in srgb, var(--gold) 80%, transparent);
  background:
    radial-gradient(90% 140% at 0% 0%, color-mix(in srgb, var(--gold) 16%, transparent), transparent 60%),
    var(--surface);

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
  }

  &__left {
    display: flex;
    gap: 18px;
    align-items: flex-start;
  }

  &__icon {
    width: 56px;
    height: 56px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 18px;
    background: var(--gold-grad);
    color: #24180a;
  }

  &__name {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.3rem;
    letter-spacing: -0.02em;
  }

  &__price {
    margin-top: 10px;
    display: flex;
    align-items: baseline;
    gap: 8px;

    .font-display {
      font-size: 2.2rem;
      font-weight: 800;
      line-height: 1;
    }
  }

  &__features {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 9px;

    li {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .q-icon {
      color: var(--mint);
    }
  }

  &__local .q-icon:first-child {
    color: var(--gold);
  }

  &__cloud {
    font-weight: 700;

    .q-icon {
      color: var(--indigo) !important;
    }
  }

  &__hint {
    color: var(--muted) !important;
    cursor: help;
  }

  &__cta {
    white-space: nowrap;
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  align-items: stretch;

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
    max-width: 460px;
    margin: 0 auto;
  }
}

.plan {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 24px 22px 22px;
  transition:
    transform 0.35s var(--ease-out),
    border-color 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    border-color: var(--line-strong);
  }

  &--featured {
    border: 1.5px solid color-mix(in srgb, var(--gold) 70%, transparent);
    box-shadow: 0 30px 60px -36px color-mix(in srgb, var(--gold) 80%, transparent);
    background:
      radial-gradient(120% 60% at 50% 0%, color-mix(in srgb, var(--gold) 16%, transparent), transparent 70%),
      var(--surface);
  }

  &--current {
    border-color: color-mix(in srgb, var(--mint) 60%, transparent);
  }

  // временно изключени плащания: сиво, без hover
  &--soon {
    border-style: dashed;
    border-color: var(--line-strong);
    box-shadow: none;
    background: var(--surface);

    &:hover {
      transform: none;
    }

    .plan__inner {
      filter: grayscale(1);
      opacity: 0.5;
    }
  }

  &__inner {
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  &__ribbon--soon {
    background: var(--surface-strong);
    color: var(--text);
    border: 1px solid var(--line-strong);
    box-shadow: none;
    text-transform: uppercase;
  }

  &__ribbon {
    position: absolute;
    top: -12px;
    left: 50%;
    transform: translateX(-50%);
    padding: 5px 14px;
    border-radius: 999px;
    background: var(--gold-grad);
    color: #24180a;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    white-space: nowrap;
    box-shadow: 0 8px 20px -8px rgba(232, 163, 60, 0.8);
  }

  &__icon {
    width: 46px;
    height: 46px;
    display: grid;
    place-items: center;
    border-radius: 14px;
    color: var(--c);
    background: color-mix(in srgb, var(--c) 16%, transparent);
    margin-bottom: 14px;
  }

  &__name {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.15rem;
    letter-spacing: -0.02em;
  }

  &__desc {
    font-size: 0.9rem;
    margin-top: 4px;
    min-height: 2.8em;
  }

  &__price {
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__amount {
    font-size: 2rem;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  &__unit {
    font-size: 0.85rem;
  }

  &__sub {
    min-height: 26px;
    margin-top: 8px;
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
    font-size: 0.82rem;
  }

  &__features {
    list-style: none;
    padding: 0;
    margin: 14px 0 22px;
    display: grid;
    gap: 9px;
    flex: 1;
    font-size: 0.92rem;

    li {
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }

    .q-icon {
      color: var(--mint);
      flex: none;
    }

    li.is-strong {
      font-weight: 700;

      .q-icon {
        color: var(--gold);
      }
    }
  }

  &__more {
    margin: -8px 0 18px;
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--indigo);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

.save {
  padding: 3px 9px;
  border-radius: 999px;
  font-weight: 800;
  color: var(--mint);
  background: color-mix(in srgb, var(--mint) 15%, transparent);
}
</style>
