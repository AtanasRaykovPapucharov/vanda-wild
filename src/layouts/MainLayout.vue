<template>
  <q-layout view="hHh Lpr fFf">
    <AuroraBg />
    <q-header class="app-header">
      <div class="hdr" :class="{ phone: isPhone, compact: navInFooter }">
        <!-- left: HUD + brand -->
        <div class="hdr-left">
          <!-- обратно към Game Book Hub (общият бутон на хъба; на телефон – само логото) -->
          <gbh-hub-link style="flex: none"></gbh-hub-link>
          <q-btn flat round dense icon="menu" :aria-label="$t('hud.open')" @click="drawer = !drawer">
            <q-tooltip>{{ $t('hud.open') }}</q-tooltip>
          </q-btn>
          <router-link to="/" class="brand-link" :aria-label="$t('nav.home')">
            <VawLogo :size="isPhone ? 34 : 40" />
            <span class="brand hand">Vanda Wild</span>
          </router-link>
        </div>

        <!-- center: the links -->
        <nav v-if="!navInFooter" class="hdr-center" :aria-label="$t('nav.story')">
          <q-tabs dense no-caps inline-label shrink class="hdr-tabs" indicator-color="transparent" outside-arrows mobile-arrows>
            <q-route-tab v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }" :icon="tab.icon" :label="wide ? $t('nav.' + tab.label) : undefined" exact>
              <q-tooltip v-if="!wide">{{ $t('nav.' + tab.label) }}</q-tooltip>
              <q-badge v-if="tab.badge" floating color="primary" text-color="white" rounded>{{ tab.badge }}</q-badge>
            </q-route-tab>
          </q-tabs>
        </nav>

        <!-- right: theme, languages, postcard bag, profile, settings -->
        <div class="hdr-right">
          <ThemeToggle v-if="!isPhone" />
          <LangToggle dark :compact="isPhone" />
          <q-btn v-if="POSTCARDS.enabled && profile.cartCount" flat round dense icon="local_post_office" class="hdr-bag" :aria-label="$t('postcard.bag')" @click="bagOpen = true">
            <q-badge floating rounded color="accent" text-color="dark">{{ profile.cartCount }}</q-badge>
            <q-tooltip>{{ $t('postcard.bag') }}</q-tooltip>
          </q-btn>
          <button type="button" class="hdr-avatar" :aria-label="$t('profile.title')" @click="profileOpen = true">
            <UserAvatar :size="30" />
            <q-tooltip>{{ $t('profile.title') }}</q-tooltip>
          </button>
          <SettingsMenu home @howto="howTo = true" @reset="confirmNew" />
        </div>
      </div>
    </q-header>

    <q-drawer v-model="drawer" show-if-above :width="300" :breakpoint="1023" class="hud-drawer">
      <HudPanel />
    </q-drawer>

    <!-- phones and tablets: navigation lives in the footer; on phones five items, the rest under "More" -->
    <q-footer v-if="navInFooter" class="app-footer">
      <div class="foot-row">
        <q-tabs dense no-caps align="justify" active-color="primary" indicator-color="transparent" class="phone-tabs">
          <q-route-tab v-for="tab in footTabs" :key="tab.name" :to="{ name: tab.name }" :icon="tab.icon" :label="$t('nav.' + tab.label)" exact>
            <q-badge v-if="tab.badge" floating color="accent" text-color="dark" rounded>{{ tab.badge }}</q-badge>
          </q-route-tab>
        </q-tabs>
        <button v-if="isNarrow" type="button" class="more-tab" :class="{ on: moreActive }" :aria-expanded="moreOpen" @click="moreOpen = true">
          <q-icon :name="moreActive ? moreCurrent.icon : 'apps'" size="22px" />
          <span>{{ moreActive ? $t('nav.' + moreCurrent.label) : $t('nav.more') }}</span>
        </button>
      </div>
    </q-footer>
    <q-dialog v-model="moreOpen" position="bottom">
      <q-card class="more-sheet">
        <div class="more-grip" aria-hidden="true" />
        <nav class="more-grid" :aria-label="$t('nav.more')">
          <router-link v-for="tab in moreTabs" :key="tab.name" :to="{ name: tab.name }" class="more-item" :class="{ on: $route.name === tab.name }" @click="moreOpen = false">
            <q-icon :name="tab.icon" size="28px" />
            <span class="more-label">{{ $t('nav.' + tab.label) }}</span>
            <span class="more-hint">{{ $t('nav.hint_' + tab.name) }}</span>
          </router-link>
        </nav>
      </q-card>
    </q-dialog>

    <q-page-container>
      <router-view v-slot="{ Component }">
        <transition name="fade-slide" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
      <q-page-scroller class="gt-xs" position="bottom-right" :scroll-offset="500" :offset="[16, 16]">
        <q-btn fab-mini icon="keyboard_arrow_up" color="primary" :aria-label="$t('settings.top')" />
      </q-page-scroller>
      <HowToDialog v-model="howTo" />
      <ProfileDialog />
      <template v-if="POSTCARDS.enabled">
        <PostcardDialog />
        <PostcardBag />
      </template>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useRouter, useRoute } from 'vue-router'
import { useGameStore } from 'stores/game'
import HudPanel from 'components/HudPanel.vue'
import LangToggle from 'components/LangToggle.vue'
import ThemeToggle from 'components/ThemeToggle.vue'
import VawLogo from 'components/VawLogo.vue'
import SettingsMenu from 'components/SettingsMenu.vue'
import PostcardDialog from 'components/PostcardDialog.vue'
import PostcardBag from 'components/PostcardBag.vue'
import { POSTCARDS } from 'src/config'
import { play, autoFor, setVolume } from 'src/composables/ambience'
import { useMetaStore } from 'stores/meta'
import ProfileDialog from 'components/ProfileDialog.vue'
import UserAvatar from 'components/avatar/UserAvatar.vue'
import { useProfileStore } from 'stores/profile'
import { bagOpen, profileOpen } from 'src/composables/ui'
import AuroraBg from 'components/AuroraBg.vue'
import HowToDialog from 'components/HowToDialog.vue'
import { drawerOpen } from 'src/composables/ui'

const profile = useProfileStore()
// background sound: a fixed one, or 'auto' that follows the scene
const metaS = useMetaStore()
const gameS = useGameStore()
watch(() => [metaS.ambience, metaS.ambience === 'auto' ? gameS.nodeId : ''], ([a]) => {
  play(a === 'auto' ? autoFor(gameS.nodeId) : a, metaS.volume)
}, { immediate: true })
watch(() => metaS.volume, v => setVolume(v))
onBeforeUnmount(() => play('off'))
const $q = useQuasar()
const { t } = useI18n()
const router = useRouter()
const game = useGameStore()
const drawer = drawerOpen
const isPhone = computed(() => $q.screen.lt.sm)
// phones and tablets: the links live in a tab bar at the bottom, in reach of the thumb
const navInFooter = computed(() => $q.screen.lt.md)
const wide = computed(() => $q.screen.width >= 1440)
const howTo = ref(false)
const route = useRoute()
// phones: at most five items in the bottom bar, each with its label
const isNarrow = computed(() => $q.screen.width < 600)
const PRIMARY = ['story', 'lessons', 'sketchbook', 'studio']
const footTabs = computed(() => isNarrow.value ? tabs.value.filter(t => PRIMARY.includes(t.name)) : tabs.value)
const moreTabs = computed(() => [...tabs.value.filter(t => !PRIMARY.includes(t.name)), { name: 'progress', label: 'progress', icon: 'insights' }])
const moreActive = computed(() => isNarrow.value && moreTabs.value.some(t => t.name === route.name))
const moreCurrent = computed(() => moreTabs.value.find(t => t.name === route.name) || moreTabs.value[0])
const moreOpen = ref(false)

const openLessons = computed(() => Object.values(game.s.lessons).filter(l => !(l.read && l.task && l.quiz)).length)

const tabs = computed(() => [
  { name: 'story', label: 'story', icon: 'auto_stories' },
  { name: 'map', label: 'map', icon: 'map' },
  { name: 'lessons', label: 'lessons', icon: 'school', badge: openLessons.value || null },
  { name: 'course', label: 'course', icon: 'draw' },
  { name: 'sketchbook', label: 'sketchbook', icon: 'brush' },
  { name: 'studio', label: 'studio', icon: 'palette' },
  { name: 'gallery', label: 'gallery', icon: 'collections' }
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
.hdr {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  min-height: 60px;
  padding: 0 10px;
  color: var(--header-text);
  &.compact { grid-template-columns: minmax(0, 1fr) auto; }
  &.phone { min-height: 56px; padding: 0 6px; }
}
.hdr.phone {
  /* finger-sized buttons on phones */
  :deep(.q-btn--round) { min-width: 42px; min-height: 42px; }
  :deep(.lang-compact) { min-height: 42px; }
}
.foot-row { display: flex; align-items: stretch; }
.foot-row > .phone-tabs { flex: 4 1 0; min-width: 0; }
.brand-link { min-height: 42px; }
.more-tab {
  flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  min-height: 58px; padding: 0 2px; border: 0; background: none; cursor: pointer; position: relative;
  color: rgba(244, 232, 207, .72); font: 600 .72rem var(--sans);
  span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  &.on { color: hsl(calc(var(--ah) + 6), 88%, 70%); }
  &.on::before { content: ''; position: absolute; top: 6px; left: 50%; width: 46px; height: 30px; margin-left: -23px; border-radius: 16px; background: hsla(var(--ah), 70%, 55%, .2); }
  &:focus-visible { outline: 2px solid var(--accent-bright); outline-offset: -4px; border-radius: 12px; }
}
.more-sheet { width: 100%; max-width: 560px; border-radius: 22px 22px 0 0 !important; padding: 8px 14px calc(18px + env(safe-area-inset-bottom)); }
.more-grip { width: 42px; height: 5px; border-radius: 3px; background: var(--line); margin: 2px auto 12px; }
.more-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.more-item {
  display: flex; flex-direction: column; gap: 4px; padding: 14px; border-radius: 16px; min-height: 96px;
  text-decoration: none; color: var(--text); background: var(--surface-2, rgba(127, 127, 127, .08)); border: 1px solid var(--line);
  .q-icon { color: var(--accent-text); }
  &.on { border-color: var(--accent-text); box-shadow: inset 0 0 0 1px var(--accent-text); }
}
.more-label { font-family: var(--serif-display); font-weight: 700; font-size: 1.15rem; line-height: 1.15; }
.more-hint { font: 500 .78rem/1.3 var(--sans); color: var(--text-soft); }
.hdr-left { display: flex; align-items: center; gap: 4px; min-width: 0; }
.hdr-center { display: flex; justify-content: center; min-width: 0; }
.hdr-right { display: flex; align-items: center; justify-content: flex-end; gap: 2px; }
.hdr-avatar {
  display: grid; place-items: center; width: 38px; height: 38px; margin: 0 2px; padding: 0;
  border: 0; border-radius: 50%; background: none; cursor: pointer;
  :deep(.user-avatar) { box-shadow: 0 0 0 2px rgba(255, 236, 205, .55); transition: box-shadow .2s; }
  &:hover :deep(.user-avatar), &:focus-visible :deep(.user-avatar) { box-shadow: 0 0 0 2px var(--accent-bright); }
}
.hdr-bag { color: #ffd27a; }
.brand-link { display: flex; align-items: center; gap: 9px; text-decoration: none; margin: 0 18px 0 4px; min-width: 0; }
.brand {
  font-family: var(--script); font-size: 1.8rem; line-height: 1; white-space: nowrap; color: var(--red-hi);
  text-shadow: 0 0 18px hsla(var(--ah), 68%, 55%, .35);
  transform: rotate(-3deg) translateY(1px);
}
.hdr.phone .brand { font-size: 1.5rem; }
.hdr.phone .brand-link { margin-right: 6px; }
// на телефон до 429px – без надписа (логото на хъба зае мястото му); логото VAW остава
@media (max-width: 429px) { .hdr.phone .brand { display: none; } }
@media (max-height: 500px) and (orientation: landscape) { .hdr { min-height: 48px; } }
.hdr-tabs {
  color: var(--header-text);
  :deep(.q-tab) { min-height: 42px; padding: 0 12px; border-radius: 20px; margin: 0 1px; opacity: .8; transition: background .2s, opacity .2s, color .2s; }
  :deep(.q-tab__label) { font-family: var(--script); font-weight: 400; font-size: 1.32rem; letter-spacing: .01em; }
  :deep(.q-tab__icon) { font-size: 20px; }
  :deep(.q-tab--active) { opacity: 1; color: hsl(calc(var(--ah) + 6), 88%, 70%); background: hsla(var(--ah), 70%, 52%, .2); box-shadow: inset 0 0 0 1px hsla(var(--ah), 80%, 65%, .25); }
  :deep(.q-tab:hover) { opacity: 1; background: hsla(var(--ah), 60%, 60%, .1); }
}
@media (max-width: 599px) {
  .brand { font-size: 1.55rem; }
}
:deep(.q-drawer) {
  /* the coloured column with black ink strokes, like on Vanda's own site; follows the accent hue */
  background:
    url('../assets/textures/ink-scribbles.svg') center top / 640px auto repeat-y,
    radial-gradient(ellipse at 20% 0%, hsla(calc(var(--ah) + 4), 70%, 52%, .35), transparent 60%),
    linear-gradient(180deg, var(--drawer-top, hsl(var(--ah), 52%, 40%)) 0%, var(--drawer-bot, hsl(var(--ah), 54%, 26%)) 100%) !important;
  --text: #fff6ea; --text-soft: #f6dcc8; --heading: #fff6ea; --blue-text: #fff6ea; --ink-soft: #f1d6c2;
  --red: #ffd27a; --red-deep: rgba(255, 236, 205, .6); --orange: #ffd27a;
  --track: rgba(0, 0, 0, .32); --line: rgba(255, 236, 214, .18);
  --surface-2: rgba(0, 0, 0, .22); --glass-border: rgba(255, 230, 210, .22);
  color: var(--text);
  text-shadow: 0 1px 2px rgba(0, 0, 0, .25);
  .text-ink-soft { color: var(--ink-soft) !important; }
  .text-primary { color: #ffd27a !important; }
  .q-linear-progress { color: #ffd27a !important; }
  .q-linear-progress__track { background: rgba(0, 0, 0, .38) !important; opacity: 1 !important; }
  .q-separator { background: rgba(255, 236, 214, .2); }
  .pip { border-color: rgba(255, 236, 205, .7) !important; }
  .pip.on { background: #ffd27a !important; border-color: #ffd27a !important; box-shadow: 0 0 6px rgba(255, 210, 122, .6); }
  .bond-fill { background: linear-gradient(90deg, #f6dcc8, #ffd27a) !important; }
  .item-chip { background: rgba(0, 0, 0, .25) !important; border-color: rgba(255, 236, 214, .25) !important; color: #fff6ea !important; }
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  backdrop-filter: blur(22px) saturate(160%);
  border-right: 1px solid var(--glass-border);
}
</style>

