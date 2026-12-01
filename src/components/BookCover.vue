<template>
  <div class="cover" :class="{ 'cover--flat': flat }" :style="{ '--c': book.accent_color || '#5b6cff' }">
    <img v-if="book.cover_url" :src="book.cover_url" :alt="book.title" class="cover__img" :style="book.cover_focus ? { objectPosition: book.cover_focus } : null" loading="lazy" />
    <BookArt v-else :art="book.art" :slug="book.slug" :accent="book.accent_color" class="cover__img" />

    <div class="cover__spine" />
    <div v-if="!hideTitle && !book.hide_title" class="cover__text">
      <div class="cover__kicker">{{ $t('books.kicker') }}</div>
      <div class="cover__title">{{ book.title }}</div>
      <div v-if="book.subtitle" class="cover__subtitle font-accent">{{ book.subtitle }}</div>
    </div>
    <div class="cover__glare" />
    <slot />
  </div>
</template>

<script setup>
import BookArt from './BookArt.vue'

defineProps({
  book: { type: Object, required: true },
  hideTitle: { type: Boolean, default: false },
  flat: { type: Boolean, default: false }
})
</script>

<style lang="scss" scoped>
.cover {
  position: relative;
  aspect-ratio: 3 / 4;
  border-radius: 6px 16px 16px 6px;
  overflow: hidden;
  isolation: isolate;
  // текстът се мащабира според ширината на корицата (малки и големи корици)
  container-type: inline-size;
  box-shadow:
    0 30px 50px -28px color-mix(in srgb, var(--c) 70%, black),
    0 10px 20px -12px rgba(0, 0, 0, 0.5),
    inset 0 0 0 1px rgba(255, 255, 255, 0.1);

  &--flat {
    border-radius: 0;
    box-shadow: none;
  }

  &__img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  // гръбче на книгата
  &__spine {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 12px;
    background: linear-gradient(
      90deg,
      rgba(0, 0, 0, 0.45),
      rgba(255, 255, 255, 0.12) 55%,
      rgba(0, 0, 0, 0.15)
    );
    z-index: 2;
  }

  &--flat &__spine {
    display: none;
  }

  &__text {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 18cqi 7cqi 7cqi 10cqi;
    background: linear-gradient(to top, rgba(6, 7, 18, 0.88), rgba(6, 7, 18, 0.55) 60%, transparent);
    color: #fff;
    z-index: 2;
  }

  &__kicker {
    font-size: clamp(0.28rem, 4cqi, 0.66rem);
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.2em;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 2.5cqi;
  }

  &__title {
    font-family: var(--font-display);
    font-size: clamp(0.42rem, 10cqi, 1.45rem);
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  &__subtitle {
    margin-top: 2.5cqi;
    font-size: clamp(0.34rem, 6.2cqi, 0.95rem);
    color: rgba(255, 255, 255, 0.82);
  }

  // отблясък, който следва курсора (v-tilt задава --mx/--my)
  &__glare {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
    background: radial-gradient(
      circle at var(--mx, 30%) var(--my, 0%),
      rgba(255, 255, 255, 0.28),
      transparent 45%
    );
    mix-blend-mode: soft-light;
    opacity: 0.7;
  }
}
</style>
