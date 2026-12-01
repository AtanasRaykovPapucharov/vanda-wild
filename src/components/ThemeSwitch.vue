<!-- Тъмна (по подразбиране) ↔ светла тема -->
<template>
  <button
    type="button"
    class="theme-toggle"
    :class="{ 'is-light': !prefs.isDark }"
    :aria-label="prefs.isDark ? $t('theme.toLight') : $t('theme.toDark')"
    :title="prefs.isDark ? $t('theme.toLight') : $t('theme.toDark')"
    @click="prefs.toggleTheme()"
  >
    <span class="theme-toggle__knob">
      <q-icon name="sym_r_dark_mode" class="theme-toggle__icon theme-toggle__icon--moon" size="16px" />
      <q-icon name="sym_r_light_mode" class="theme-toggle__icon theme-toggle__icon--sun" size="16px" />
    </span>
  </button>
</template>

<script setup>
import { usePrefsStore } from '@/stores/prefs.js'

const prefs = usePrefsStore()
</script>

<style lang="scss" scoped>
.theme-toggle {
  position: relative;
  width: 58px;
  height: 32px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: linear-gradient(135deg, #1b1f4f, #3a2470);
  cursor: pointer;
  transition: background 0.4s ease;
  overflow: hidden;

  // звездички в тъмен режим
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      radial-gradient(1px 1px at 12px 9px, #fff 50%, transparent 51%),
      radial-gradient(1px 1px at 20px 21px, #fff 50%, transparent 51%),
      radial-gradient(1.5px 1.5px at 8px 18px, #fff 50%, transparent 51%);
    transition: opacity 0.3s ease;
  }

  &.is-light {
    background: linear-gradient(135deg, #ffe3a6, #ffc56b);

    &::before {
      opacity: 0;
    }
  }

  &:focus-visible {
    outline: 2px solid var(--indigo);
    outline-offset: 2px;
  }

  &__knob {
    position: absolute;
    top: 3px;
    left: 29px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #f2f3ff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
    transition:
      left 0.4s var(--ease-out),
      background 0.4s ease;
  }

  &.is-light &__knob {
    left: 3px;
    background: #fff;
  }

  &__icon {
    position: absolute;
    inset: 0;
    margin: auto;
    transition:
      opacity 0.3s ease,
      transform 0.4s var(--ease-out);

    &--moon {
      color: #4a3aa8;
    }
    &--sun {
      color: #d9860c;
      opacity: 0;
      transform: rotate(-90deg) scale(0.5);
    }
  }

  &.is-light &__icon--moon {
    opacity: 0;
    transform: rotate(90deg) scale(0.5);
  }
  &.is-light &__icon--sun {
    opacity: 1;
    transform: none;
  }
}
</style>
