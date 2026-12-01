<template>
  <q-layout view="hHh lpR fff" class="app-shell">
    <AuroraBackground />

    <q-header class="app-header">
      <div class="page-container">
        <nav class="nav glass-strong" :class="{ 'nav--scrolled': scrolled }">
          <AppLogo :compact="$q.screen.lt.sm" />

          <div v-if="$q.screen.gt.sm" class="nav__links">
            <template v-if="!auth.isLoggedIn">
              <router-link to="/#books" class="nav__link">{{ $t('nav.books') }}</router-link>
              <router-link to="/#how" class="nav__link">{{ $t('nav.how') }}</router-link>
              <router-link :to="PLANS_PATH" class="nav__link" active-class="is-active">{{ $t('nav.pricing') }}</router-link>
              <router-link to="/#faq" class="nav__link">{{ $t('nav.faq') }}</router-link>
            </template>
            <template v-else>
              <router-link to="/library" class="nav__link" active-class="is-active">{{ $t('nav.library') }}</router-link>
              <router-link to="/community" class="nav__link" active-class="is-active">{{ $t('nav.community') }}</router-link>
              <router-link :to="PLANS_PATH" class="nav__link" active-class="is-active">{{ $t('nav.pricing') }}</router-link>
              <router-link to="/account" class="nav__link" active-class="is-active">{{ $t('nav.account') }}</router-link>
            </template>
          </div>

          <div class="nav__actions">
            <AccessChip v-if="auth.isLoggedIn && $q.screen.gt.xs" />
            <LangSwitch />
            <ThemeSwitch />

            <template v-if="!auth.isLoggedIn">
              <q-btn
                v-if="$q.screen.gt.xs"
                flat
                no-caps
                class="nav__login"
                :label="$t('nav.login')"
                to="/auth"
              />
              <q-btn
                unelevated
                no-caps
                rounded
                class="btn-gold"
                :label="FREE_TIER ? ($q.screen.gt.xs ? $t('free.cta') : $t('books.play')) : $q.screen.gt.xs ? $t('nav.startFree') : $t('nav.register')"
                :to="FREE_TIER ? '/#books' : { path: '/auth', query: { mode: 'register' } }"
              />
            </template>

            <div v-else class="user-menu">
              <!-- телефон: аватарът води към профила, менюто е в бутона до него -->
              <router-link v-if="$q.screen.xs" to="/account" class="user-menu__avatar" :aria-label="$t('nav.account')">
                <UserAvatar :avatar="me.face" :seed="me.seed" :name="auth.displayName" :size="36" class="avatar-face" />
              </router-link>
              <!-- компютър: аватарът отваря менюто (както преди) -->
              <q-btn
                round
                flat
                dense
                :size="$q.screen.xs ? 'sm' : 'md'"
                :class="$q.screen.xs ? ['user-menu__toggle', { 'is-open': menuOpen }] : 'avatar-btn'"
                :aria-label="$t('nav.menu')"
              >
                <q-icon v-if="$q.screen.xs" name="sym_r_expand_more" size="22px" />
                <UserAvatar v-else :avatar="me.face" :seed="me.seed" :name="auth.displayName" :size="36" class="avatar-face" />
              <q-menu v-model="menuOpen" anchor="bottom right" self="top right" :offset="[0, 14]">
                <q-list style="min-width: 240px" class="q-py-xs">
                  <q-item-label header class="ellipsis text-weight-bold row items-center no-wrap">
                    <span class="ellipsis">{{ auth.displayName }}</span>
                    <q-icon v-if="auth.isFounder" name="sym_r_military_tech" color="warning" size="18px" class="q-ml-xs">
                      <q-tooltip>{{ $t('perks.items.founder.t') }}</q-tooltip>
                    </q-icon>
                  </q-item-label>
                  <q-item v-close-popup clickable to="/library">
                    <q-item-section avatar><q-icon name="sym_r_auto_stories" /></q-item-section>
                    <q-item-section>{{ $t('nav.library') }}</q-item-section>
                  </q-item>
                  <q-item v-close-popup clickable to="/community">
                    <q-item-section avatar><q-icon name="sym_r_forum" /></q-item-section>
                    <q-item-section>{{ $t('nav.community') }}</q-item-section>
                  </q-item>
                  <q-item v-close-popup clickable :to="PLANS_PATH">
                    <q-item-section avatar><q-icon :name="SHOW_PLANS ? 'sym_r_sell' : 'sym_r_redeem'" /></q-item-section>
                    <q-item-section>{{ $t('nav.pricing') }}</q-item-section>
                  </q-item>
                  <q-item v-close-popup clickable to="/account">
                    <q-item-section avatar><q-icon name="sym_r_manage_accounts" /></q-item-section>
                    <q-item-section>{{ $t('nav.account') }}</q-item-section>
                  </q-item>
                  <q-item v-if="canInstall" v-close-popup clickable @click="install">
                    <q-item-section avatar><q-icon name="sym_r_install_mobile" /></q-item-section>
                    <q-item-section>{{ $t('install.label') }}</q-item-section>
                  </q-item>
                  <q-item v-if="auth.isAdmin" v-close-popup clickable to="/studio">
                    <q-item-section avatar><q-icon name="sym_r_edit_note" /></q-item-section>
                    <q-item-section>{{ $t('builder.menu') }}</q-item-section>
                  </q-item>
                  <q-item v-if="auth.isAdmin" v-close-popup clickable to="/studio/plans">
                    <q-item-section avatar><q-icon name="sym_r_workspace_premium" /></q-item-section>
                    <q-item-section>{{ $t('builder.plansMenu') }}</q-item-section>
                  </q-item>
                  <q-item v-if="auth.isAdmin" v-close-popup clickable to="/admin">
                    <q-item-section avatar><q-icon name="sym_r_admin_panel_settings" /></q-item-section>
                    <q-item-section>{{ $t('admin.title') }}</q-item-section>
                  </q-item>
                  <q-separator spaced />
                  <q-item v-close-popup clickable @click="logout">
                    <q-item-section avatar><q-icon name="sym_r_logout" /></q-item-section>
                    <q-item-section>{{ $t('nav.logout') }}</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
              </q-btn>
            </div>
          </div>
        </nav>
      </div>
    </q-header>

    <q-page-container class="app-main">
      <router-view v-slot="{ Component, route }">
        <transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </q-page-container>

    <!-- работни екрани на цял екран (редакторът на Studio) – без footer, за да няма скролер -->
    <q-footer v-if="!route.meta.fullscreen" class="app-footer">
      <div class="page-container footer">
        <div>
          <AppLogo />
          <div class="text-muted q-mt-sm">{{ $t('footer.tagline') }}</div>
        </div>
        <div class="footer__links">
          <router-link to="/#books">{{ $t('nav.books') }}</router-link>
          <router-link :to="PLANS_PATH">{{ $t('nav.pricing') }}</router-link>
          <router-link to="/#faq">{{ $t('footer.faq') }}</router-link>
          <router-link to="/bugs">{{ $t('bugs.nav') }}</router-link>
          <a href="/terms" @click.prevent="terms.open()">{{ $t('footer.terms') }}</a>
          <router-link to="/privacy">{{ $t('footer.privacy') }}</router-link>
          <a v-if="canInstall" href="#" class="footer__install" @click.prevent="install">
            <q-icon name="sym_r_install_mobile" />{{ $t('install.label') }}
          </a>
        </div>
        <div class="footer__copy text-muted">© {{ year }} Game Book Hub. {{ $t('footer.rights') }}</div>
      </div>
    </q-footer>

    <TermsDialog />
    <DevNotice />
    <MobileTabBar v-if="showTabBar" :face="me.face" :seed="me.seed" :name="auth.displayName" />

    <q-scroll-observer @scroll="onScroll" />
  </q-layout>
</template>

<script setup>
import { computed, ref, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import AuroraBackground from '@/components/AuroraBackground.vue'
import AppLogo from '@/components/AppLogo.vue'
import LangSwitch from '@/components/LangSwitch.vue'
import ThemeSwitch from '@/components/ThemeSwitch.vue'
import AccessChip from '@/components/AccessChip.vue'
import TermsDialog from '@/components/TermsDialog.vue'
import DevNotice from '@/components/DevNotice.vue'
import MobileTabBar from '@/components/MobileTabBar.vue'
import UserAvatar from '@/components/avatar/UserAvatar.vue'
import { useFamilyStore } from '@/stores/family.js'
import { useTermsDialog } from '@/composables/useTermsDialog.js'
import { useInstall } from '@/composables/useInstall.js'
import { FREE_TIER, SHOW_PLANS, PLANS_PATH } from '@/config/app.js'

const $q = useQuasar()
const { t } = useI18n()
const auth = useAuthStore()
const router = useRouter()
const terms = useTermsDialog()
const route = useRoute()
const family = useFamilyStore()
const { canInstall, install } = useInstall()

// аватарът горе и в долната лента = лицето на основния профил
watch(
  () => auth.user?.id,
  (id) => id && family.load(),
  { immediate: true }
)
const me = computed(() => ({
  face: family.owner?.face ?? null,
  seed: family.owner?.id ?? auth.user?.id ?? 'gbh'
}))

// Долна навигация на телефон/таблет (там горните връзки са скрити). Не и при отваряне на книга.
const showTabBar = computed(() => $q.screen.lt.md && !route.path.startsWith('/play/'))
watchEffect(() => document.body.classList.toggle('has-tabbar', showTabBar.value))

const scrolled = ref(false)
const menuOpen = ref(false)
const year = new Date().getFullYear()

function onScroll(info) {
  scrolled.value = info.position.top > 12
}

async function logout() {
  await auth.signOut()
  $q.notify({ type: 'positive', message: t('nav.loggedOut') })
  router.push('/')
}
</script>

<style lang="scss" scoped>
.app-shell {
  background: transparent;
}

.app-main {
  position: relative;
  z-index: 1;
}

.app-header {
  background: transparent;
  padding-top: 12px;
  color: var(--text);
}

.nav {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 14px;
  border-radius: 999px;
  background: var(--nav-bg);
  transition:
    box-shadow 0.3s ease,
    border-color 0.3s ease;

  &--scrolled {
    box-shadow: var(--shadow-md);
    border-color: var(--line-strong);
  }

  &__links {
    display: flex;
    gap: 2px;
    margin-left: 18px;
  }

  &__link {
    color: var(--muted);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.93rem;
    padding: 8px 14px;
    border-radius: 999px;
    transition:
      color 0.2s ease,
      background 0.2s ease;

    &:hover,
    &.is-active {
      color: var(--text);
      background: var(--surface-hover);
    }
  }

  &__actions {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__login {
    color: var(--text);
    border-radius: 999px;
  }
}

.avatar-face {
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--gold) 70%, transparent);
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 2px;

  &__avatar {
    display: block;
    border-radius: 50%;
    line-height: 0;
    transition: transform 0.2s var(--ease-out);

    &:hover {
      transform: scale(1.06);
    }

    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 3px;
    }
  }

  &__toggle {
    color: var(--muted);

    :deep(.q-icon) {
      transition: transform 0.2s ease;
    }

    &:hover,
    &.is-open {
      color: var(--text);
    }

    &.is-open :deep(.q-icon) {
      transform: rotate(180deg);
    }
  }
}

.app-footer {
  position: relative;
  z-index: 1;
  background: transparent;
  color: var(--text);
  border-top: 1px solid var(--line);
  margin-top: 40px;
}

.footer {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  padding-top: 40px;
  padding-bottom: 32px;

  &__links {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 22px;
    align-self: center;

    a {
      color: var(--muted);
      text-decoration: none;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 5px;

      &:hover {
        color: var(--text);
      }
    }
  }

  &__copy {
    grid-column: 1 / -1;
    font-size: 0.85rem;
    padding-top: 18px;
    border-top: 1px solid var(--line);
  }

  @media (max-width: 599px) {
    grid-template-columns: 1fr;
  }
}

// плавна смяна на страниците
.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.28s ease,
    transform 0.28s var(--ease-out);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.page-leave-to {
  opacity: 0;
}
</style>
