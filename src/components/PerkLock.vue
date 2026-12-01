<!-- Бележка „Само за абонати“ над бонус, който потребителят още няма -->
<template>
  <div class="perk-lock">
    <q-icon :name="icon" size="26px" class="perk-lock__icon" />
    <div class="perk-lock__text">
      <div class="text-weight-bold">{{ title || $t('perks.lockTitle') }}</div>
      <div class="text-muted text-body2">{{ text || $t('perks.lockText') }}</div>
    </div>
    <q-btn unelevated rounded no-caps :class="SHOW_PLANS ? 'btn-gold' : 'btn-ghost'" :icon="SHOW_PLANS ? 'sym_r_workspace_premium' : 'sym_r_redeem'" :label="$t('account.seePlans')" :to="PLANS_PATH">
      <span v-if="!PAYMENTS_ENABLED" class="soon-pill q-ml-sm">{{ $t('pricing.soon') }}</span>
    </q-btn>
  </div>
</template>

<script setup>
import { PAYMENTS_ENABLED, PLANS_PATH, SHOW_PLANS } from '@/config/app.js'

defineProps({
  icon: { type: String, default: 'sym_r_lock' },
  title: { type: String, default: '' },
  text: { type: String, default: '' }
})
</script>

<style lang="scss" scoped>
.perk-lock {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  margin-bottom: 18px;
  border-radius: 18px;
  border: 1px dashed color-mix(in srgb, var(--gold) 55%, transparent);
  background: color-mix(in srgb, var(--gold) 8%, transparent);

  &__icon {
    color: var(--gold);
    flex: none;
  }

  &__text {
    flex: 1;
  }

  @media (max-width: 599px) {
    flex-wrap: wrap;

    .q-btn {
      width: 100%;
    }
  }
}
</style>
