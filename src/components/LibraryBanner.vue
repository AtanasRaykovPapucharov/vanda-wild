<!-- Банер в библиотеката: безплатна книга / отключи всички -->
<template>
  <div v-if="auth.access && !auth.hasAllAccess" class="banner glass" :class="{ 'banner--gift': auth.freeAvailable || auth.onFreeTier }">
    <div class="banner__icon">
      <q-icon :name="auth.freeAvailable || auth.onFreeTier ? 'sym_r_redeem' : 'sym_r_auto_stories'" size="28px" />
    </div>
    <div class="banner__text">
      <template v-if="auth.onFreeTier">
        <div class="banner__title">{{ $t('free.bannerT') }}</div>
        <div class="text-muted">{{ CLOUD_SAVE_FOR_ALL ? $t('free.bannerDCloud') : $t('free.bannerD') }}</div>
      </template>
      <template v-else-if="auth.freeAvailable">
        <div class="banner__title">{{ $t('library.freeBannerT') }}</div>
        <div class="text-muted">{{ $t('library.freeBannerD') }}</div>
      </template>
      <template v-else>
        <div class="banner__title">{{ $t('library.allBannerT') }}</div>
        <div class="text-muted" :class="{ 'money-off': !PAYMENTS_ENABLED }">
          {{ $t('library.allBannerD', { price: money(PRICES.yearly / 12) }) }}
        </div>
      </template>
    </div>
    <q-btn
      unelevated
      rounded
      no-caps
      :class="auth.freeAvailable || auth.onFreeTier ? 'btn-ghost' : 'btn-gold'"
      class="banner__cta"
      :label="$t('library.seePlans')"
      :to="PLANS_PATH"
    />
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth.js'
import { usePrice } from '@/composables/usePrice.js'
import { CLOUD_SAVE_FOR_ALL, PAYMENTS_ENABLED, PLANS_PATH } from '@/config/app.js'

const auth = useAuthStore()
const { money, PRICES } = usePrice()
</script>

<style lang="scss" scoped>
.banner {
  --tone: var(--indigo);
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px 22px;
  position: relative;
  overflow: hidden;

  &--gift {
    --tone: var(--gold);
    border-color: color-mix(in srgb, var(--gold) 40%, transparent);
  }

  &::before {
    content: '';
    position: absolute;
    right: -10%;
    top: -120%;
    width: 50%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--tone);
    filter: blur(80px);
    opacity: 0.18;
  }

  &__icon {
    width: 56px;
    height: 56px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 18px;
    color: var(--tone);
    background: color-mix(in srgb, var(--tone) 15%, transparent);
  }

  &__text {
    flex: 1;
    position: relative;
  }

  &__title {
    font-weight: 800;
    font-size: 1.08rem;
    margin-bottom: 2px;
  }

  &__cta {
    position: relative;
  }

  @media (max-width: 699px) {
    flex-wrap: wrap;

    &__cta {
      width: 100%;
    }
  }
}
</style>
