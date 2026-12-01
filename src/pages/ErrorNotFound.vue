<template>
  <div class="nf fullscreen flex flex-center text-center q-pa-md">
    <AuroraBackground />
    <div class="nf__content">
      <div class="nf__code font-display">404</div>
      <p class="nf__text">{{ $t('notFound.text') }}</p>
      <q-btn class="btn-gold q-mt-lg" unelevated rounded no-caps size="lg" to="/" :label="$t('notFound.home')" />
    </div>
  </div>
</template>

<script setup>
import AuroraBackground from '@/components/AuroraBackground.vue'
</script>

<style lang="scss" scoped>
.nf {
  background: var(--bg);

  &__content {
    position: relative;
    z-index: 1;
  }

  &__code {
    font-size: clamp(6rem, 20vw, 11rem);
    font-weight: 800;
    line-height: 1;
    background: var(--accent-grad);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  &__text {
    font-size: 1.3rem;
    max-width: 460px;
    margin: 16px auto 0;
  }
}
</style>
