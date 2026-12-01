<!-- Лого: знак (книга, от която историята се разклонява) + "Game Book" + HUB -->
<template>
  <router-link to="/" class="logo" aria-label="Game Book Hub">
    <svg class="logo__mark" viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">
      <defs>
        <linearGradient :id="id('bg')" x1="8" y1="4" x2="56" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#3b3fd8" />
          <stop offset="0.55" stop-color="#5b23a8" />
          <stop offset="1" stop-color="#1c0d45" />
        </linearGradient>
        <radialGradient :id="id('glow')" cx="32" cy="40" r="26" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#ffcf6e" stop-opacity="0.55" />
          <stop offset="1" stop-color="#ffcf6e" stop-opacity="0" />
        </radialGradient>
        <linearGradient :id="id('gold')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff0c9" />
          <stop offset="0.45" stop-color="#ffc861" />
          <stop offset="1" stop-color="#e88f22" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" :fill="url('bg')" />
      <rect width="64" height="64" rx="16" :fill="url('glow')" />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.3" fill="none" stroke="#fff" stroke-opacity="0.16" stroke-width="1.5" />
      <path
        class="logo__path"
        d="M32 43V31c0-5-9-6-11-13M32 31c0-5 9-6 11-13"
        fill="none"
        stroke="#fff3d6"
        stroke-width="2.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle class="logo__dot" cx="20.6" cy="16.4" r="3.2" fill="#8ff0d0" />
      <path class="logo__star" d="M43.4 10.2l1.5 3.6 3.6 1.5-3.6 1.5-1.5 3.6-1.5-3.6-3.6-1.5 3.6-1.5z" fill="#ffe3a0" />
      <path d="M8.5 42.5c8.2-3.4 16-3 23.5 1.6v11.4c-7.5-4.4-15.3-4.8-23.5-1.6z" :fill="url('gold')" />
      <path d="M55.5 42.5c-8.2-3.4-16-3-23.5 1.6v11.4c7.5-4.4 15.3-4.8 23.5-1.6z" :fill="url('gold')" opacity="0.82" />
    </svg>
    <span v-if="!compact" class="logo__word">
      <span class="logo__name">Game Book</span>
      <span class="logo__hub">HUB</span>
    </span>
  </router-link>
</template>

<script setup>
import { useId } from 'vue'

defineProps({ compact: { type: Boolean, default: false } })

const uid = useId()
const id = (n) => `${uid}-${n}`
const url = (n) => `url(#${id(n)})`
</script>

<style lang="scss" scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--text);

  &__mark {
    flex: none;
    filter: drop-shadow(0 6px 14px rgba(91, 35, 168, 0.45));
    transition: transform 0.4s var(--ease-out);
  }

  &:hover &__mark {
    transform: rotate(-6deg) scale(1.06);
  }

  // при hover звездата "светва"
  &__star,
  &__dot {
    transform-box: fill-box;
    transform-origin: center;
    transition: transform 0.5s var(--ease-out);
  }

  &:hover &__star {
    transform: rotate(90deg) scale(1.25);
  }

  &:hover &__dot {
    transform: scale(1.2);
  }

  &__word {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    white-space: nowrap;
  }

  &__name {
    font-family: var(--font-display);
    font-size: 1.02rem;
    font-weight: 700;
    letter-spacing: -0.03em;
  }

  &__hub {
    font-family: var(--font-display);
    font-size: 0.62rem;
    font-weight: 800;
    letter-spacing: 0.14em;
    padding: 4px 7px 3px;
    border-radius: 7px;
    color: #24180a;
    background: var(--gold-grad);
    box-shadow: 0 4px 12px -4px rgba(232, 163, 60, 0.7);
  }
}
</style>
