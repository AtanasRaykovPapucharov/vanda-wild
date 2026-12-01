<!--
  Game Book Studio – реклама + абонаментните планове с акцент върху Studio.
  ПРЕГЛЕД САМО ЗА ADMIN (маршрутът е с requiresAdmin); за читателите плановете остават скрити.
-->
<template>
  <q-page class="splans page-container">
    <div class="splans__note">
      <q-icon name="sym_r_visibility" size="18px" />
      <b>{{ c.adminOnly }}.</b> {{ c.adminNote }}
    </div>

    <StudioPromo class="rise" />

    <!-- какво можеш -->
    <section class="splans__sec">
      <h2 class="splans__h2 text-center">{{ c.featuresTitle }}</h2>
      <div class="feat">
        <article v-for="(f, i) in c.features" :key="f.t" v-reveal="i" class="feat__card glass">
          <div class="feat__icon"><q-icon :name="f.icon" size="24px" /></div>
          <b>{{ f.t }}</b>
          <span class="text-muted">{{ f.d }}</span>
        </article>
      </div>
    </section>

    <!-- как -->
    <section class="splans__sec">
      <h2 class="splans__h2 text-center">{{ c.howTitle }}</h2>
      <ol class="how">
        <li v-for="(h, i) in c.how" :key="h.t" class="how__step">
          <span class="how__n">{{ i + 1 }}</span>
          <div>
            <b>{{ h.t }}</b>
            <div class="text-muted">{{ h.d }}</div>
          </div>
        </li>
      </ol>
      <div class="text-center q-mt-md">
        <q-btn flat rounded no-caps icon="sym_r_menu_book" :label="c.guide" to="/studio/guide" />
      </div>
    </section>

    <!-- планове: абонамент = Studio + бонусите -->
    <StudioPlanGrid id="plans" class="splans__sec" />

    <!-- сравнение -->
    <section class="splans__sec">
      <h2 class="splans__h2 text-center">{{ c.compareTitle }}</h2>
      <div class="cmp glass">
        <table>
          <thead>
            <tr>
              <th>{{ c.compare.feature }}</th>
              <th v-for="p in plans" :key="p.key" :class="{ 'is-featured': p.featured }">{{ c.planNames[p.key] }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in compareRows" :key="r.key">
              <td>{{ c.compare[r.key] }}</td>
              <td v-for="p in plans" :key="p.key" :class="{ 'is-featured': p.featured }">{{ r.value(p.key) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- въпроси -->
    <section class="splans__sec splans__faq">
      <h2 class="splans__h2 text-center">{{ c.faqTitle }}</h2>
      <q-list class="glass faq">
        <q-expansion-item v-for="(f, i) in c.faq" :key="i" :label="f.q" header-class="faq__q" expand-separator>
          <div class="faq__a text-muted">{{ f.a }}</div>
        </q-expansion-item>
      </q-list>
    </section>

    <section class="splans__final glass">
      <h2 class="splans__h2">{{ c.ctaTitle }}</h2>
      <p class="text-muted">{{ c.ctaLead }}</p>
      <q-btn unelevated rounded no-caps size="lg" class="btn-gold" icon="sym_r_construction" :label="c.open" to="/studio" />
    </section>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import StudioPromo from '@/components/StudioPromo.vue'
import StudioPlanGrid from '@/components/StudioPlanGrid.vue'
import { usePrefsStore } from '@/stores/prefs.js'
import { STUDIO_LIMITS, STUDIO_PROMO } from '@/content/studioPromo.js'

const prefs = usePrefsStore()
const c = computed(() => STUDIO_PROMO[STUDIO_PROMO[prefs.locale] ? prefs.locale : 'bg'])

// за таблицата за сравнение
const plans = ['free', 'monthly', 'yearly', 'lifetime'].map((key) => ({ key, featured: key === 'yearly' }))

const compareRows = computed(() => {
  const yes = c.value.yes
  const no = c.value.no
  return [
    { key: 'books', value: (k) => STUDIO_LIMITS[k].books },
    { key: 'parts', value: (k) => STUDIO_LIMITS[k].parts },
    { key: 'langs', value: (k) => (STUDIO_LIMITS[k].langs > 1 ? 'BG + EN' : '1') },
    { key: 'ai', value: (k) => STUDIO_LIMITS[k].ai },
    { key: 'publish', value: (k) => (k === 'yearly' || k === 'lifetime' ? yes : no) },
    { key: 'stats', value: (k) => (k === 'yearly' || k === 'lifetime' ? yes : no) }
  ]
})
</script>

<style lang="scss" scoped>
.splans {
  max-width: 1200px;
  padding-top: 28px;
  padding-bottom: 80px;

  &__note {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 18px;
    padding: 10px 14px;
    border-radius: 14px;
    border: 1px dashed var(--line-strong);
    color: var(--muted);
    font-size: 0.9rem;

    b {
      color: var(--text);
    }
  }

  &__sec {
    margin-top: 72px;
  }

  &__h2 {
    font-size: clamp(1.6rem, 3.4vw, 2.4rem);
    line-height: 1.1;
    margin: 0 0 24px;
  }

  &__lead {
    max-width: 640px;
    margin: -8px auto 32px;
    font-size: 1.05rem;
    line-height: 1.6;
  }

  &__faq {
    max-width: 820px;
    margin-left: auto;
    margin-right: auto;
  }

  &__final {
    margin-top: 72px;
    padding: 40px 24px;
    text-align: center;
    border-radius: 24px;

    p {
      max-width: 520px;
      margin: 0 auto 20px;
    }
  }
}

.feat {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 899px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 599px) {
    grid-template-columns: 1fr;
  }

  &__card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 20px;
    line-height: 1.5;

    b {
      font-size: 1.05rem;
    }
  }

  &__icon {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 14px;
    color: var(--gold);
    background: color-mix(in srgb, var(--gold) 14%, transparent);
  }
}

.how {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 799px) {
    grid-template-columns: 1fr;
  }

  &__step {
    display: flex;
    gap: 14px;
    padding: 18px;
    border-radius: 18px;
    border: 1px solid var(--line);
    line-height: 1.5;
  }

  &__n {
    flex: none;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--gold);
    color: #1a1530;
    font-weight: 800;
  }
}

.cmp {
  overflow-x: auto;
  border-radius: 20px;

  table {
    width: 100%;
    border-collapse: collapse;
    min-width: 620px;
  }

  th,
  td {
    padding: 12px 16px;
    text-align: center;
    border-bottom: 1px solid var(--line);
  }

  th:first-child,
  td:first-child {
    text-align: left;
    color: var(--muted);
  }

  th {
    font-size: 0.85rem;
    font-weight: 800;
  }

  td {
    font-weight: 600;
  }

  .is-featured {
    background: color-mix(in srgb, var(--gold) 9%, transparent);
    color: var(--text);
  }

  tbody tr:last-child td {
    border-bottom: none;
  }
}

.faq {
  border-radius: 18px;
  overflow: hidden;

  :deep(.faq__q) {
    font-weight: 700;
    padding: 12px 16px;
  }

  &__a {
    padding: 0 16px 16px;
    line-height: 1.55;
  }
}
</style>
