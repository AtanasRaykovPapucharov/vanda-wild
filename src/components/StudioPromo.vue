<!-- Реклама на Game Book Studio. Засега се показва САМО на admin (v-if е тук, вътре в компонента). -->
<template>
  <section v-if="auth.isAdmin" class="spromo" :class="{ 'spromo--compact': compact }">
    <div class="spromo__glow" aria-hidden="true" />
    <div class="spromo__text">
      <div class="spromo__top">
        <span class="spromo__kicker"><q-icon name="sym_r_auto_stories" size="16px" />{{ c.kicker }}</span>
        <span class="spromo__admin"><q-icon name="sym_r_visibility" size="13px" />{{ c.adminOnly }}</span>
      </div>
      <h2 class="spromo__title">
        <span class="spromo__main">{{ c.title }}</span>
        <span class="spromo__sub"><span class="spromo__accent">{{ c.titleAccent }}</span></span>
      </h2>
      <p class="spromo__lead">{{ c.lead }}</p>
      <div class="spromo__chips">
        <span v-for="ch in c.chips" :key="ch" class="spromo__chip">{{ ch }}</span>
      </div>
      <div class="spromo__cta">
        <q-btn unelevated rounded no-caps size="lg" class="btn-gold" icon="sym_r_construction" :label="c.open" to="/studio" />
        <q-btn outline rounded no-caps size="lg" class="spromo__ghost" icon="sym_r_workspace_premium" :label="c.plans" to="/studio/plans" />
      </div>
    </div>
    <div v-if="!compact" class="spromo__shot">
      <img :src="`/promo/studio-editor-${loc}.webp`" alt="Game Book Studio" loading="lazy" />
      <div class="spromo__stats">
        <div v-for="s in c.stats" :key="s.t" class="spromo__stat">
          <b>{{ s.n }}</b><span>{{ s.t }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { STUDIO_PROMO } from '@/content/studioPromo.js'

defineProps({ compact: { type: Boolean, default: false } })
const auth = useAuthStore()
const prefs = usePrefsStore()
const loc = computed(() => (STUDIO_PROMO[prefs.locale] ? prefs.locale : 'bg'))
const c = computed(() => STUDIO_PROMO[loc.value])
</script>

<style lang="scss" scoped>
.spromo {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 32px;
  align-items: center;
  padding: clamp(22px, 4vw, 44px);
  border-radius: 28px;
  border: 1px solid color-mix(in srgb, var(--gold) 45%, transparent);
  background:
    radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, #8c9cff 22%, transparent), transparent 55%),
    radial-gradient(90% 120% at 100% 100%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 60%),
    var(--surface);

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
  }

  &--compact {
    grid-template-columns: 1fr;
  }

  &__glow {
    position: absolute;
    inset: -40% -10% auto auto;
    width: 420px;
    height: 420px;
    border-radius: 50%;
    background: radial-gradient(circle, color-mix(in srgb, var(--gold) 26%, transparent), transparent 70%);
    pointer-events: none;
  }

  &__text {
    position: relative;
  }

  &__top {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  &__kicker {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--gold);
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

  &__title {
    margin: 12px 0 14px;
    font-size: clamp(1.9rem, 4vw, 3rem);
    line-height: 1.05;
  }

  &__main {
    color: var(--text);
  }

  // втори ред: цветен, малко по-дребен – на един ред
  &__sub {
    display: block;
    margin-top: 8px;
    font-size: 0.74em;
    line-height: 1.15;
    white-space: nowrap;

    @media (max-width: 420px) {
      font-size: 0.64em;
    }
  }

  &__accent {
    display: inline;
    background: linear-gradient(90deg, var(--gold), #ff8fa8 60%, #8c9cff);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  &__lead {
    max-width: 560px;
    font-size: 1.05rem;
    line-height: 1.6;
    color: var(--muted);
    margin: 0 0 16px;
  }

  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 22px;
  }

  &__chip {
    padding: 4px 11px;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    border: 1px solid var(--line-strong);
    background: color-mix(in srgb, var(--text) 4%, transparent);
  }

  &__cta {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  &__ghost {
    color: var(--text);
  }

  &__shot {
    position: relative;

    img {
      display: block;
      width: 100%;
      border-radius: 16px;
      border: 1px solid var(--line-strong);
      box-shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.7);
      transform: perspective(1400px) rotateY(-7deg) rotateX(3deg);
      transform-origin: left center;
    }
  }

  &__stats {
    position: absolute;
    left: -18px;
    bottom: -14px;
    display: flex;
    gap: 8px;

    @media (max-width: 599px) {
      position: static;
      margin-top: 12px;
    }
  }

  &__stat {
    display: flex;
    flex-direction: column;
    padding: 8px 14px;
    border-radius: 14px;
    background: var(--surface-strong, var(--bg));
    border: 1px solid var(--line-strong);
    box-shadow: 0 12px 24px -16px rgba(0, 0, 0, 0.6);

    b {
      font-family: var(--font-display);
      font-size: 1.3rem;
      color: var(--gold);
      line-height: 1.1;
    }

    span {
      font-size: 0.72rem;
      color: var(--muted);
    }
  }
}
</style>
