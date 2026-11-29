<template>
  <q-layout view="hHh Lpr fFf">
    <q-header class="app-header" elevated>
      <q-toolbar class="q-px-sm">
        <q-btn flat round dense icon="menu" aria-label="HUD" @click="drawer = !drawer" />
        <q-toolbar-title class="cursor-pointer" @click="$router.push('/')">
          <span class="brand display">{{ $t('app.title') }}</span>
          <span v-if="$q.screen.gt.sm" class="brand-alt hand">{{ $t('app.titleAlt') }}</span>
        </q-toolbar-title>
        <ThemeToggle />
        <LangToggle dark class="q-ml-xs" />
        <q-btn flat round dense icon="more_vert" class="q-ml-xs">
          <q-menu anchor="bottom right" self="top right">
            <q-list style="min-width: 240px">
              <q-item>
                <q-item-section avatar><q-icon name="format_size" /></q-item-section>
                <q-item-section>{{ $t('settings.font') }}</q-item-section>
                <q-item-section side>
                  <div class="row no-wrap">
                    <q-btn dense flat round icon="text_decrease" @click.stop="meta.bumpFont(-0.05)" />
                    <q-btn dense flat round icon="text_increase" @click.stop="meta.bumpFont(0.05)" />
                  </div>
                </q-item-section>
              </q-item>
              <q-item clickable @click="meta.cycleTheme()">
                <q-item-section avatar><q-icon name="contrast" /></q-item-section>
                <q-item-section>{{ $t('settings.theme') }}</q-item-section>
                <q-item-section side>{{ $t('settings.theme_' + meta.theme) }}</q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup :to="{ name: 'dedication' }">
                <q-item-section avatar><q-icon name="cake" color="primary" /></q-item-section>
                <q-item-section>{{ $t('nav.dedication') }}</q-item-section>
              </q-item>
              <q-item clickable v-close-popup to="/">
                <q-item-section avatar><q-icon name="auto_stories" /></q-item-section>
                <q-item-section>{{ $t('nav.home') }}</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="confirmNew">
                <q-item-section avatar><q-icon name="restart_alt" /></q-item-section>
                <q-item-section>{{ $t('settings.reset') }}</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>

      <!-- desktop & tablet: navigation lives in the header -->
      <q-tabs v-if="!isPhone" dense no-caps inline-label align="center" class="header-tabs" active-color="accent" indicator-color="accent" outside-arrows mobile-arrows>
        <q-route-tab v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }" :icon="tab.icon" :label="$t('nav.' + tab.label)" exact>
          <q-badge v-if="tab.badge" floating color="accent" text-color="dark" rounded>{{ tab.badge }}</q-badge>
        </q-route-tab>
      </q-tabs>
    </q-header>

    <q-drawer v-model="drawer" show-if-above :width="300" :breakpoint="1023" class="hud-drawer">
      <HudPanel />
    </q-drawer>

    <!-- phones: navigation lives in the footer -->
    <q-footer v-if="isPhone" class="app-footer">
      <q-tabs dense no-caps align="justify" active-color="primary" indicator-color="primary" class="text-grey-7 phone-tabs">
        <q-route-tab v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }" :icon="tab.icon" exact :aria-label="$t('nav.' + tab.label)">
          <q-badge v-if="tab.badge" floating color="accent" text-color="dark" rounded>{{ tab.badge }}</q-badge>
        </q-route-tab>
      </q-tabs>
    </q-footer>

    <q-page-container>
      <router-view v-slot="{ Component }">
        <transition name="fade-slide" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import HudPanel from 'components/HudPanel.vue'
import LangToggle from 'components/LangToggle.vue'
import ThemeToggle from 'components/ThemeToggle.vue'

const $q = useQuasar()
const { t } = useI18n()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const drawer = ref(false)
const isPhone = computed(() => $q.screen.lt.sm)

const openLessons = computed(() => Object.values(game.s.lessons).filter(l => !(l.read && l.task && l.quiz)).length)

const tabs = computed(() => [
  { name: 'story', label: 'story', icon: 'auto_stories' },
  { name: 'map', label: 'map', icon: 'map' },
  { name: 'lessons', label: 'lessons', icon: 'school', badge: openLessons.value || null },
  { name: 'course', label: 'course', icon: 'draw' },
  { name: 'sketchbook', label: 'sketchbook', icon: 'brush' },
  { name: 'gallery', label: 'gallery', icon: 'collections' },
  { name: 'progress', label: 'progress', icon: 'insights' }
])

function confirmNew () {
  $q.dialog({
    title: t('settings.reset'),
    message: t('title.confirmNew'),
    cancel: { label: t('common.cancel'), flat: true },
    ok: { label: t('common.yes'), color: 'primary' }
  }).onOk(() => {
    game.newGame()
    router.push({ name: 'story' })
  })
}
</script>

<style lang="scss" scoped>
.brand-alt { font-size: 1.4rem; color: #ffcf8a; margin-left: 12px; opacity: .9; }
.header-tabs {
  background: rgba(0, 0, 0, .18);
  color: rgba(255, 255, 255, .82);
  :deep(.q-tab) { min-height: 40px; padding: 0 14px; font-family: var(--serif-display); font-weight: 700; font-size: 1rem; }
  :deep(.q-tab__label) { font-size: 1rem; }
  :deep(.q-tab--active) { color: #ffd18a; }
}
.brand {
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: .02em;
  text-shadow: 0 1px 2px rgba(0, 0, 0, .3);
}
@media (max-width: 420px) {
  .brand-alt { font-size: 1.4rem; color: #ffcf8a; margin-left: 12px; opacity: .9; }
.header-tabs {
  background: rgba(0, 0, 0, .18);
  color: rgba(255, 255, 255, .82);
  :deep(.q-tab) { min-height: 40px; padding: 0 14px; font-family: var(--serif-display); font-weight: 700; font-size: 1rem; }
  :deep(.q-tab__label) { font-size: 1rem; }
  :deep(.q-tab--active) { color: #ffd18a; }
}
.brand { font-size: 1.15rem; }
}
.hud-drawer {
  background: transparent;
}
:deep(.q-drawer) {
  background: var(--drawer);
  background-image: var(--noise);
  border-right: 1px solid var(--line);
}
</style>
