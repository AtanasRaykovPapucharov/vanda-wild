<!--
  Абонаментните планове с акцент: абонамент = Game Book Studio + всички бонуси на абонатите.
  Плановете са скрити за всички; този компонент се показва САМО на admin (v-if е тук).
-->
<template>
  <div v-if="auth.isAdmin">
    <section class="sgrid">
      <div class="sgrid__top">
        <span class="section-kicker">{{ c.plansKicker }}</span>
        <span class="sgrid__admin"><q-icon name="sym_r_visibility" size="13px" />{{ c.adminOnly }}</span>
      </div>
      <h2 class="sgrid__h2 text-center q-mt-sm">{{ c.plansTitle }}</h2>
      <p class="sgrid__lead text-center text-muted">{{ c.plansLead }}</p>

      <div class="plans">
        <article v-for="p in plans" :key="p.key" class="plan glass" :class="{ 'plan--featured': p.featured }" :style="{ '--c': p.color }">
          <div v-if="p.featured" class="plan__ribbon">{{ c.best }}</div>
          <div class="plan__head">
            <div class="plan__icon"><q-icon :name="p.icon" size="22px" /></div>
            <div class="plan__name">{{ c.planNames[p.key] }}</div>
            <div class="plan__desc text-muted">{{ c.planDesc[p.key] }}</div>
          </div>
          <div class="plan__price">
            <span class="font-display">{{ p.key === 'free' ? money(0) : price(p.key) }}</span>
            <span class="text-muted">{{ c.unit[p.key] }}</span>
          </div>
          <div class="plan__sub text-muted">
            <template v-if="p.key === 'yearly'">{{ fill(c.perMonth, { price: money(PRICES.yearly / 12) }) }}</template>
            <template v-else>&nbsp;</template>
          </div>

          <!-- акцентът: Studio -->
          <div class="plan__studio">
            <div class="plan__studiot"><q-icon name="sym_r_auto_stories" size="16px" />{{ c.studioIn }}</div>
            <ul>
              <li v-for="f in p.studio" :key="f"><q-icon name="sym_r_check_circle" size="17px" />{{ f }}</li>
            </ul>
          </div>

          <div class="plan__also">
            <div class="plan__alsot"><q-icon :name="p.key === 'free' ? 'sym_r_check' : 'sym_r_add_circle'" size="15px" />{{ p.key === 'free' ? c.alsoIn : c.perksIn }}</div>
            <ul>
              <li v-for="f in p.reader" :key="f"><q-icon name="sym_r_check" size="16px" />{{ f }}</li>
            </ul>
          </div>

          <router-link v-if="p.key !== 'free'" to="/perks" class="plan__more">{{ c.allPerks }} →</router-link>
          <q-btn unelevated rounded no-caps disable class="full-width q-mt-auto" :class="p.featured ? 'btn-gold' : 'btn-ghost'" :label="c.soon" icon="sym_r_schedule" />
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { usePrice } from '@/composables/usePrice.js'
import { STUDIO_LIMITS, STUDIO_PROMO } from '@/content/studioPromo.js'

const { t } = useI18n()
const auth = useAuthStore()
const prefs = usePrefsStore()
const { price, money, PRICES } = usePrice()
const c = computed(() => STUDIO_PROMO[STUDIO_PROMO[prefs.locale] ? prefs.locale : 'bg'])

const fill = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? '')
/** „0 | 1 | много“ – като vue-i18n, но за съдържанието тук */
const plural = (s, n) => {
  const f = s.split(' | ')
  return fill(f[n === 0 ? 0 : n === 1 ? 1 : f.length - 1], { n })
}

const META = {
  free: { icon: 'sym_r_menu_book', color: '#8c9cff' },
  monthly: { icon: 'sym_r_edit_note', color: '#5fe0b5' },
  yearly: { icon: 'sym_r_auto_stories', color: '#f5c06b', featured: true },
  lifetime: { icon: 'sym_r_all_inclusive', color: '#ff8fa8' }
}

// бонусите на абонатите (същите текстове като в „Бонуси“)
const PERKS = {
  monthly: ['perks.f.exclusive', 'perks.f.family', 'perks.f.community'],
  yearly: ['perks.f.exclusive', 'perks.f.family', 'perks.f.community', 'perks.f.heroGuaranteed'],
  lifetime: ['perks.f.allYearly', 'perks.f.founder', 'perks.f.future', 'perks.f.sticker']
}

const plans = computed(() => {
  const s = c.value.studioF
  const r = c.value.readerF
  return ['free', 'monthly', 'yearly', 'lifetime'].map((key) => {
    const L = STUDIO_LIMITS[key]
    const studio = [plural(s.books, L.books), fill(s.parts, { n: L.parts }), L.langs > 1 ? s.langs2 : s.langs1, fill(s.ai, { n: L.ai })]
    if (key !== 'free') studio.push(s.share)
    if (key === 'yearly' || key === 'lifetime') studio.push(s.publish, s.readersStats)
    if (key === 'lifetime') studio.push(s.founder, s.early)
    const reader = key === 'free' ? [r.all, r.cloud] : PERKS[key].map((k) => t(k))
    return { key, ...META[key], studio, reader }
  })
})
</script>

<style lang="scss" scoped>
.sgrid {
  &__top {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 10px;
  }

  &__admin {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 9px;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 700;
    color: var(--muted);
    border: 1px dashed var(--line-strong);
  }

  &__h2 {
    font-size: clamp(1.6rem, 3.4vw, 2.4rem);
    line-height: 1.1;
    margin: 0 0 16px;
  }

  &__lead {
    max-width: 680px;
    margin: 0 auto 36px;
    font-size: 1.05rem;
    line-height: 1.6;
  }
}

.plans {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  align-items: stretch;

  @media (max-width: 1099px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 599px) {
    grid-template-columns: 1fr;
  }
}

.plan {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px 20px 20px;
  border-top: 4px solid var(--c);

  &--featured {
    border: 2px solid var(--gold);
    box-shadow: 0 24px 50px -30px color-mix(in srgb, var(--gold) 70%, transparent);
    transform: translateY(-6px);
  }

  &__ribbon {
    position: absolute;
    top: -13px;
    left: 50%;
    transform: translateX(-50%);
    padding: 3px 12px;
    border-radius: 999px;
    font-size: 0.72rem;
    font-weight: 800;
    white-space: nowrap;
    color: #1a1530;
    background: var(--gold);
  }

  &__icon {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    color: var(--c);
    background: color-mix(in srgb, var(--c) 16%, transparent);
    margin-bottom: 8px;
  }

  &__name {
    font-weight: 800;
    font-size: 1.15rem;
  }

  &__desc {
    font-size: 0.88rem;
    line-height: 1.45;
    min-height: 2.6em;
  }

  &__price {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 6px;

    .font-display {
      font-size: clamp(1.6rem, 2.4vw, 2rem);
      font-weight: 700;
      white-space: nowrap;
    }
  }

  &__sub {
    font-size: 0.82rem;
    margin-top: -10px;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  li {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    font-size: 0.9rem;
    line-height: 1.35;

    .q-icon {
      flex: none;
      margin-top: 1px;
    }
  }

  &__studio {
    padding: 14px;
    border-radius: 14px;
    background: color-mix(in srgb, var(--gold) 10%, transparent);
    border: 1px solid color-mix(in srgb, var(--gold) 40%, transparent);

    li .q-icon {
      color: var(--gold);
    }

    li {
      font-weight: 600;
    }
  }

  &__studiot,
  &__alsot {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 9px;
  }

  &__studiot {
    color: var(--gold);
  }

  &__alsot {
    color: var(--muted);
  }

  &__more {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--gold);
    text-decoration: none;
    padding: 0 4px;
  }

  &__also {
    padding: 0 4px 6px;
    color: var(--muted);

    li .q-icon {
      color: var(--muted);
    }
  }
}
</style>
