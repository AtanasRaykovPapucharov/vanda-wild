<!--
  Бонусите на платените планове, по групи. Показва се под плановете (начало и /pricing).
-->
<template>
  <div id="perks" class="perks">
    <div v-if="!hideHead" v-reveal class="perks__head">
      <div class="section-kicker">{{ $t('perks.kicker') }}</div>
      <h3 class="perks__title">
        {{ $t('perks.title') }}
        <span v-if="!PAYMENTS_ENABLED" class="soon-pill">{{ $t('pricing.soon') }}</span>
      </h3>
      <p class="text-muted perks__lead">{{ $t('perks.lead') }}</p>
    </div>

    <div class="perks__grid">
      <section
        v-for="(g, gi) in PERK_GROUPS"
        :key="g.key"
        v-reveal="gi"
        class="group glass"
        :class="`group--${g.key}`"
        :style="{ '--c': g.color }"
      >
        <header class="group__head">
          <span class="group__icon"><q-icon :name="g.icon" size="22px" /></span>
          <div>
            <div class="group__name">{{ $t(`perks.groups.${g.key}`) }}</div>
            <div v-if="g.key === 'lifetime'" class="text-caption text-muted">{{ $t('perks.lifetimeOnly') }}</div>
          </div>
        </header>
        <ul class="group__list">
          <li v-for="p in g.perks" :key="p.key" class="perk">
            <q-icon :name="p.icon" size="20px" class="perk__icon" />
            <div>
              <div class="perk__title">
                {{ $t(`perks.items.${p.key}.t`) }}
                <span v-if="p.key === 'hero' && SHOW_PLANS" class="perk__tag">{{ $t('perks.yearlyGuaranteed') }}</span>
              </div>
              <div class="perk__desc text-muted">{{ $t(`perks.items.${p.key}.d`) }}</div>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { PERK_GROUPS } from '@/config/perks.js'
import { PAYMENTS_ENABLED, SHOW_PLANS } from '@/config/app.js'

defineProps({
  /** на /perks заглавието е на страницата – тук не се повтаря */
  hideHead: { type: Boolean, default: false }
})
</script>

<style lang="scss" scoped>
.perks {
  margin-top: 56px;
  scroll-margin-top: 90px;

  &__head {
    text-align: center;
    display: grid;
    justify-items: center;
    gap: 6px;
    margin-bottom: 26px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: clamp(1.4rem, 2.6vw, 1.9rem);
    letter-spacing: -0.02em;
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
  }

  &__lead {
    max-width: 620px;
    margin: 0;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;

    @media (max-width: 799px) {
      grid-template-columns: 1fr;
    }
  }
}

.group {
  padding: 22px 22px 18px;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    right: -60px;
    top: -80px;
    width: 200px;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--c);
    filter: blur(70px);
    opacity: 0.14;
    pointer-events: none;
  }

  &--lifetime {
    border: 1.5px solid color-mix(in srgb, var(--c) 50%, transparent);
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
  }

  &__icon {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    border-radius: 13px;
    color: var(--c);
    background: color-mix(in srgb, var(--c) 16%, transparent);
  }

  &__name {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.08rem;
    letter-spacing: -0.01em;
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 14px;
  }
}

.perk {
  display: flex;
  gap: 12px;
  align-items: flex-start;

  &__icon {
    color: var(--c);
    margin-top: 2px;
    flex: none;
  }

  &__title {
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  &__desc {
    font-size: 0.88rem;
    line-height: 1.45;
    margin-top: 2px;
  }

  &__tag {
    font-size: 0.68rem;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 999px;
    color: #2a1a05;
    background: #ffd98f;
  }
}
</style>
