<template>
  <q-page class="page-container pricing-page">
    <header class="text-center pricing-page__head">
      <div class="section-kicker rise">{{ $t('pricing.kicker') }}</div>
      <h1 class="pricing-page__title rise" style="--d: 80ms">
        {{ FREE_TIER ? $t('pricing.titleFree') : $t('pricing.title') }}
        <span v-if="!SHOW_PLANS" class="soon-pill pricing-page__soon">{{ $t('pricing.soon') }}</span>
      </h1>
      <p class="section-lead rise" style="--d: 160ms">{{ FREE_TIER ? $t('pricing.leadFree') : $t('pricing.lead') }}</p>
    </header>

    <PlanGrid v-if="SHOW_PLANS" />
    <!-- скритите планове – само admin ги вижда, с акцент върху Game Book Studio -->
    <StudioPlanGrid v-else class="q-mb-xl" />
    <PerksSection :hide-head="!SHOW_PLANS" />

    <section class="pricing-page__faq">
      <FaqSection :groups="SHOW_PLANS ? ['plans', 'start', 'help'] : ['start', 'help']" />
    </section>
  </q-page>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import PlanGrid from '@/components/PlanGrid.vue'
import StudioPlanGrid from '@/components/StudioPlanGrid.vue'
import PerksSection from '@/components/PerksSection.vue'
import FaqSection from '@/components/FaqSection.vue'
import { FREE_TIER, SHOW_PLANS } from '@/config/app.js'

const $q = useQuasar()
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

onMounted(() => {
  if (auth.isLoggedIn) auth.loadAccess()
  if (route.query.checkout === 'cancel') {
    $q.notify({ message: t('account.canceledCheckout') })
    router.replace({ query: {} })
  }
})
</script>

<style lang="scss" scoped>
.pricing-page__soon {
  font-family: var(--font-body, inherit);
  font-size: 0.8rem;
  vertical-align: middle;
  margin-left: 6px;
  position: relative;
  top: -0.35em;
}

.pricing-page {
  padding-top: 48px;
  padding-bottom: 48px;

  &__head {
    margin-bottom: 40px;

    .section-lead {
      margin: 0 auto;
    }
  }

  &__title {
    font-size: clamp(2rem, 4.6vw, 3.3rem);
    line-height: 1.08;
    margin: 12px auto;
    max-width: 820px;
  }

  &__faq {
    margin: 72px auto 0;
  }
}
</style>
