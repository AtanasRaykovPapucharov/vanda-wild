<!--
  Долна навигация за телефон/таблет (под 1024 px): основните места на един палец разстояние.
  Гост: Начало · Книги · Цени · Вход      Влязъл: Библиотека · Общност · Цени · Профил
-->
<template>
  <nav class="tabbar glass-strong" :aria-label="$t('nav.menu')">
    <router-link
      v-for="it in items"
      :key="it.key"
      :to="it.to"
      class="tabbar__item"
      :class="{ 'is-active': it.active }"
      :aria-current="it.active ? 'page' : undefined"
    >
      <span class="tabbar__icon">
        <UserAvatar v-if="it.avatar" :avatar="face" :seed="seed" :name="name" :size="26" class="tabbar__avatar" />
        <q-icon v-else :name="it.icon" size="24px" />
        <q-icon v-if="it.founder" name="sym_r_military_tech" size="14px" class="tabbar__founder" />
      </span>
      <span class="tabbar__label">{{ it.label }}</span>
    </router-link>
  </nav>
</template>

<script setup>
import { SHOW_PLANS, PLANS_PATH } from '@/config/app.js'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import UserAvatar from '@/components/avatar/UserAvatar.vue'

defineProps({
  /** лицето на основния профил */
  face: { type: Object, default: null },
  seed: { type: String, default: 'gbh' },
  name: { type: String, default: '' }
})

const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()

const items = computed(() => {
  const p = route.path
  if (!auth.isLoggedIn) {
    return [
      { key: 'home', to: '/', icon: 'sym_r_home', label: t('nav.home'), active: p === '/' && route.hash !== '#books' },
      { key: 'books', to: '/#books', icon: 'sym_r_auto_stories', label: t('nav.books'), active: p === '/' && route.hash === '#books' },
      { key: 'pricing', to: PLANS_PATH, icon: SHOW_PLANS ? 'sym_r_sell' : 'sym_r_redeem', label: t('nav.pricing'), active: p.startsWith('/pricing') || p.startsWith('/perks') },
      { key: 'login', to: '/auth', icon: 'sym_r_account_circle', label: t('nav.login'), active: p.startsWith('/auth') }
    ]
  }
  return [
    { key: 'library', to: '/library', icon: 'sym_r_auto_stories', label: t('nav.library'), active: p.startsWith('/library') || p.startsWith('/play') },
    { key: 'community', to: '/community', icon: 'sym_r_forum', label: t('nav.community'), active: p.startsWith('/community') },
    { key: 'pricing', to: PLANS_PATH, icon: SHOW_PLANS ? 'sym_r_sell' : 'sym_r_redeem', label: t('nav.pricing'), active: p.startsWith('/pricing') || p.startsWith('/perks') },
    {
      key: 'account',
      to: '/account',
      avatar: true,
      founder: auth.isFounder,
      label: t('nav.account'),
      active: p.startsWith('/account')
    }
  ]
})
</script>

<style lang="scss" scoped>
.tabbar {
  position: fixed;
  z-index: 2000;
  left: 10px;
  right: 10px;
  bottom: calc(10px + env(safe-area-inset-bottom, 0px));
  height: var(--tabbar-h);
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  padding: 6px;
  border-radius: 24px;
  box-shadow: var(--shadow-lg);
  // почти плътен фон – текстът отдолу не трябва да прозира
  background: color-mix(in srgb, var(--bg) 95%, transparent) !important;
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  border: 1px solid var(--line-strong);

  &__item {
    position: relative;
    display: grid;
    justify-items: center;
    align-content: center;
    gap: 2px;
    border-radius: 18px;
    color: var(--muted);
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      color 0.2s ease,
      background 0.2s ease;

    &:active {
      transform: scale(0.96);
    }

    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: -2px;
    }

    &.is-active {
      color: var(--text);
      background: color-mix(in srgb, var(--gold) 16%, transparent);

      .q-icon {
        color: var(--gold);
      }
    }
  }

  &__icon {
    position: relative;
    display: grid;
    place-items: center;
    height: 28px;
  }

  &__avatar {
    display: block;
  }

  &__item.is-active &__avatar {
    box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--gold);
  }

  &__founder {
    position: absolute;
    right: -8px;
    top: -4px;
    color: var(--gold);
  }

  &__label {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.01em;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
