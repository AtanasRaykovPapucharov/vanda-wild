<template>
  <q-layout view="hHh Lpr fFf">
    <AuroraBg />
    <q-header class="app-header">
      <div class="hdr" :class="{ phone: isPhone }">
        <!-- left: HUD + brand -->
        <div class="hdr-left">
          <q-btn flat round dense icon="menu" :aria-label="$t('hud.open')" @click="drawer = !drawer">
            <q-tooltip>{{ $t('hud.open') }}</q-tooltip>
          </q-btn>
          <router-link to="/" class="brand-link" :aria-label="$t('nav.home')">
            <VawLogo :size="isPhone ? 34 : 40" />
            <span class="brand hand">Vanda Wild</span>
          </router-link>
        </div>

        <!-- center: the links -->
        <nav v-if="!isPhone" class="hdr-center" :aria-label="$t('nav.story')">
          <q-tabs dense no-caps inline-label shrink class="hdr-tabs" active-color="accent" indicator-color="transparent" outside-arrows mobile-arrows>
            <q-route-tab v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }" :icon="tab.icon" :label="wide ? $t('nav.' + tab.label) : undefined" exact>
              <q-tooltip v-if="!wide">{{ $t('nav.' + tab.label) }}</q-tooltip>
              <q-badge v-if="tab.badge" floating color="primary" text-color="white" rounded>{{ tab.badge }}</q-badge>
            </q-route-tab>
          </q-tabs>
        </nav>

        <!-- right: theme, languages, settings -->
        <div class="hdr-right">
          <ThemeToggle />
          <LangToggle dark :compact="isPhone" />
          <q-btn flat round dense icon="tune" :aria-label="$t('settings.title')">
            <q-tooltip>{{ $t('settings.title') }}</q-tooltip>
            <q-menu anchor="bottom right" self="top right" :offset="[0, 8]">
              <q-list style="min-width: 290px" class="settings-menu">
                <q-item-label header>{{ $t('settings.title') }}</q-item-label>
                <q-item>
                  <q-item-section avatar><q-icon name="format_size" /></q-item-section>
                  <q-item-section>{{ $t('settings.font') }}</q-item-section>
                  <q-item-section side>
                    <div class="row no-wrap items-center">
                      <q-btn dense flat round icon="text_decrease" @click.stop="meta.bumpFont(-0.05)" />
                      <span class="text-caption">{{ Math.round(meta.fontScale * 100) }}%</span>
                      <q-btn dense flat round icon="text_increase" @click.stop="meta.bumpFont(0.05)" />
                    </div>
                  </q-item-section>
                </q-item>
                <q-item clickable @click="meta.cycleTheme()">
                  <q-item-section avatar><q-icon :name="meta.theme === 'dark' ? 'light_mode' : 'dark_mode'" /></q-item-section>
                  <q-item-section>{{ $t('settings.theme') }}</q-item-section>
                  <q-item-section side>{{ $t('settings.theme_' + meta.theme) }}</q-item-section>
                </q-item>
                <q-item>
                  <q-item-section avatar><q-icon name="palette" /></q-item-section>
                  <q-item-section>
                    <q-item-label>{{ $t('settings.hue') }}</q-item-label>
                    <q-item-label caption>{{ $t('settings.hueHint') }}</q-item-label>
                    <div class="hue-row q-mt-sm">
                      <button v-for="h in HUES" :key="h.id" type="button" class="hue-dot" :class="{ on: Math.abs(meta.hue - h.v) < 3 }"
                        :style="{ background: `linear-gradient(135deg, hsl(${h.v}, 45%, 70%), hsl(${h.v}, 45%, 22%))` }" :title="$t('settings.hue_' + h.id)" @click.stop="meta.hue = h.v" />
                    </div>
                    <q-slider v-model="meta.hue" :min="200" :max="350" :step="1" dense color="primary" class="q-mt-xs hue-slider" @click.stop />
                  </q-item-section>
                </q-item>
                <q-separator spaced />
                <q-item clickable v-close-popup @click="howTo = true">
                  <q-item-section avatar><q-icon name="help_outline" /></q-item-section>
                  <q-item-section>{{ $t('title.howTo') }}</q-item-section>
                </q-item>
                <q-item v-if="SHOW_DEDICATION" clickable v-close-popup :to="{ name: 'dedication' }">
                  <q-item-section avatar><q-icon name="cake" color="primary" /></q-item-section>
                  <q-item-section>{{ $t('nav.dedication') }}</q-item-section>
                </q-item>
                <q-item clickable v-close-popup to="/">
                  <q-item-section avatar><q-icon name="auto_stories" /></q-item-section>
                  <q-item-section>{{ $t('nav.home') }}</q-item-section>
                </q-item>
                <q-separator spaced />
                <q-item clickable v-close-popup @click="confirmNew">
                  <q-item-section avatar><q-icon name="restart_alt" color="negative" /></q-item-section>
                  <q-item-section>{{ $t('settings.reset') }}</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </div>
    </q-header>

    <q-drawer v-model="drawer" show-if-above :width="300" :breakpoint="1023" class="hud-drawer">
      <HudPanel />
    </q-drawer>

    <!-- phones: navigation lives in the footer -->
    <q-footer v-if="isPhone" class="app-footer">
      <q-tabs dense no-caps align="justify" active-color="primary" indicator-color="transparent" class="phone-tabs">
        <q-route-tab v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }" :icon="tab.icon" :label="$t('nav.' + tab.label)" exact>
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
      <q-page-scroller position="bottom-right" :scroll-offset="500" :offset="[16, 16]">
        <q-btn fab-mini icon="keyboard_arrow_up" color="primary" :aria-label="$t('settings.top')" />
      </q-page-scroller>
      <HowToDialog v-model="howTo" />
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
import VawLogo from 'components/VawLogo.vue'
import { SHOW_DEDICATION } from 'src/config'
import AuroraBg from 'components/AuroraBg.vue'
import HowToDialog from 'components/HowToDialog.vue'
import { drawerOpen } from 'src/composables/ui'

const $q = useQuasar()
const { t } = useI18n()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const drawer = drawerOpen
const isPhone = computed(() => $q.screen.lt.sm)
const wide = computed(() => $q.screen.width >= 1440)
const howTo = ref(false)
const HUES = [{ id: 'violet', v: 275 }, { id: 'plum', v: 300 }, { id: 'indigo', v: 250 }, { id: 'raspberry', v: 330 }, { id: 'night', v: 225 }]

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
.hdr {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  min-height: 60px;
  padding: 0 10px;
  color: var(--header-text);
  &.phone { grid-template-columns: 1fr auto; min-height: 56px; padding: 0 6px; }
}
.hdr-left { display: flex; align-items: center; gap: 4px; min-width: 0; }
.hdr-center { display: flex; justify-content: center; min-width: 0; }
.hdr-right { display: flex; align-items: center; justify-content: flex-end; gap: 2px; }
.brand-link { display: flex; align-items: center; gap: 9px; text-decoration: none; margin: 0 18px 0 4px; min-width: 0; }
.brand {
  font-family: var(--script); font-size: 1.8rem; line-height: 1; white-space: nowrap; color: #d9603e;
  text-shadow: 0 0 18px rgba(217, 96, 62, .35);
  transform: rotate(-3deg) translateY(1px);
}
.hdr-tabs {
  color: var(--header-text);
  :deep(.q-tab) { min-height: 42px; padding: 0 12px; border-radius: 20px; margin: 0 1px; opacity: .8; transition: background .2s, opacity .2s, color .2s; }
  :deep(.q-tab__label) { font-family: var(--script); font-weight: 400; font-size: 1.32rem; letter-spacing: .01em; }
  :deep(.q-tab__icon) { font-size: 20px; }
  :deep(.q-tab--active) { opacity: 1; background: rgba(227, 168, 60, .14); }
  :deep(.q-tab:hover) { opacity: 1; background: rgba(244, 232, 207, .08); }
}
.hue-row { display: flex; gap: 8px; }
.hue-dot { width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--glass-border); cursor: pointer; transition: transform .15s; }
.hue-dot.on { transform: scale(1.18); border-color: var(--red); box-shadow: 0 0 0 2px rgba(207, 82, 48, .25); }
.hue-slider :deep(.q-slider__track) { background: linear-gradient(90deg, hsl(200, 45%, 45%), hsl(250, 45%, 45%), hsl(300, 45%, 45%), hsl(350, 45%, 45%)) !important; }
.settings-menu :deep(.q-item__label--header) { font-family: var(--script); font-weight: 400; font-size: 1.35rem; color: var(--gold); }
@media (max-width: 599px) {
  .brand { font-size: 1.55rem; }
}
:deep(.q-drawer) {
  /* the terracotta column with black ink strokes, like on Vanda's own site */
  background: url('../assets/textures/ink-scribbles.svg') center top / 640px auto repeat-y, radial-gradient(ellipse at 30% 0%, #d8684a, transparent 60%), var(--drawer) !important;
  --text: #fff3e4; --text-soft: #ffdcc6; --heading: #fff3e4; --blue-text: #fff3e4;
  --red: #1a0b06; --red-deep: #1a0b06; --track: rgba(26, 11, 6, .3); --line: rgba(26, 11, 6, .28);
  --surface-2: rgba(255, 240, 225, .14); --glass-border: rgba(255, 230, 210, .28);
  color: var(--text);
  .q-linear-progress { color: #fff1dc !important; }
  .q-separator { background: rgba(26, 11, 6, .3); }
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  backdrop-filter: blur(22px) saturate(160%);
  border-right: 1px solid var(--glass-border);
}
</style>

