<template>
  <!-- the settings button and its menu, shared by the cover and the game -->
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
              <button v-for="h in HUES" :key="h.id" type="button" class="hue-dot" :class="{ on: meta.hue === h.nh && meta.accentHue === h.ah }"
                :style="{ background: `linear-gradient(135deg, hsl(${h.nh}, 40%, 24%) 0 48%, hsl(${h.ah}, 58%, 48%) 52% 100%)` }"
                :aria-label="$t('settings.hue_' + h.id)" @click.stop="pickHue(h)">
                <q-tooltip>{{ $t('settings.hue_' + h.id) }}</q-tooltip>
              </button>
            </div>
            <div class="hue-lbl q-mt-sm">{{ $t('settings.hueBg') }}</div>
            <q-slider v-model="meta.hue" :min="0" :max="359" :step="1" dense color="primary" class="hue-slider" @click.stop />
            <div class="hue-lbl">{{ $t('settings.hueAccent') }}</div>
            <q-slider v-model="meta.accentHue" :min="0" :max="359" :step="1" dense color="primary" class="hue-slider" @click.stop />
          </q-item-section>
        </q-item>
        <q-separator spaced />
        <q-item>
          <q-item-section avatar><q-icon name="graphic_eq" /></q-item-section>
          <q-item-section>
            <q-item-label>{{ $t('sound.title') }}</q-item-label>
            <q-item-label caption>{{ $t('sound.hint') }}</q-item-label>
            <div class="amb-row q-mt-sm">
              <button v-for="a in AMBIENCES" :key="a" type="button" class="amb" :class="{ on: meta.ambience === a }" :aria-pressed="meta.ambience === a" @click.stop="meta.ambience = a">
                <q-icon :name="AMB_ICONS[a]" size="18px" />
                <span>{{ $t('sound.' + a) }}</span>
              </button>
            </div>
            <q-slider v-if="meta.ambience !== 'off'" v-model="meta.volume" :min="0" :max="1" :step="0.05" dense color="primary" class="q-mt-sm" :aria-label="$t('sound.volume')" @click.stop />
          </q-item-section>
        </q-item>
        <q-item v-if="speechOk">
          <q-item-section avatar><q-icon name="record_voice_over" /></q-item-section>
          <q-item-section>
            <q-item-label>{{ $t('sound.rate') }}</q-item-label>
            <q-slider v-model="meta.speechRate" :min="0.7" :max="1.3" :step="0.05" dense color="primary" label :label-value="Math.round(meta.speechRate * 100) + '%'" @click.stop />
          </q-item-section>
        </q-item>
        <q-separator spaced />
        <q-item v-if="!installed && (installEvent || ios)" clickable v-close-popup @click="install">
          <q-item-section avatar><q-icon name="install_mobile" /></q-item-section>
          <q-item-section>
            <q-item-label>{{ $t('install.title') }}</q-item-label>
            <q-item-label caption>{{ $t('install.hint') }}</q-item-label>
          </q-item-section>
        </q-item>
        <BackupItems />
        <q-separator spaced />
        <q-item clickable v-close-popup @click="$emit('howto')">
          <q-item-section avatar><q-icon name="help_outline" /></q-item-section>
          <q-item-section>{{ $t('title.howTo') }}</q-item-section>
        </q-item>
        <q-item v-if="SHOW_DEDICATION" clickable v-close-popup :to="{ name: 'dedication' }">
          <q-item-section avatar><q-icon name="cake" color="primary" /></q-item-section>
          <q-item-section>{{ $t('nav.dedication') }}</q-item-section>
        </q-item>
        <q-item v-if="home" clickable v-close-popup to="/">
          <q-item-section avatar><q-icon name="auto_stories" /></q-item-section>
          <q-item-section>{{ $t('nav.home') }}</q-item-section>
        </q-item>
        <q-separator v-if="home" spaced />
        <q-item v-if="home" clickable v-close-popup @click="$emit('reset')">
          <q-item-section avatar><q-icon name="restart_alt" color="negative" /></q-item-section>
          <q-item-section>{{ $t('settings.reset') }}</q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>

<script setup>
import { useMetaStore } from 'stores/meta'
import { SHOW_DEDICATION } from 'src/config'
import BackupItems from 'components/BackupItems.vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { installEvent, installed, isIos, promptInstall } from 'src/composables/install'
import { AMBIENCES } from 'src/composables/ambience'
import { supported as speechOk } from 'src/composables/speech'
const AMB_ICONS = { off: 'volume_off', auto: 'auto_awesome', rain: 'water_drop', night: 'nights_stay', fire: 'local_fire_department' }

defineProps({ home: Boolean })
defineEmits(['howto', 'reset'])
const meta = useMetaStore()
const $q = useQuasar()
const { t } = useI18n()
const ios = isIos()
function install () {
  if (installEvent.value) promptInstall()
  else $q.dialog({ title: t('install.title'), message: t('install.ios'), html: false, ok: t('common.ok') })
}
const HUES = [
  { id: 'seasons', nh: 275, ah: 14 }, { id: 'terracotta', nh: 14, ah: 14 }, { id: 'crimson', nh: 352, ah: 356 },
  { id: 'raspberry', nh: 330, ah: 336 }, { id: 'plum', nh: 300, ah: 308 }, { id: 'violet', nh: 275, ah: 280 },
  { id: 'indigo', nh: 250, ah: 248 }, { id: 'night', nh: 225, ah: 218 }, { id: 'ocean', nh: 205, ah: 198 },
  { id: 'teal', nh: 180, ah: 176 }, { id: 'forest', nh: 140, ah: 138 }, { id: 'olive', nh: 75, ah: 62 },
  { id: 'amber', nh: 30, ah: 30 }
]
function pickHue (h) { meta.hue = h.nh; meta.accentHue = h.ah }
</script>

<style scoped lang="scss">
.hue-row { display: grid; grid-template-columns: repeat(7, 26px); gap: 9px; }
.hue-lbl { font-size: .74rem; opacity: .8; margin-top: 4px; }
.hue-dot { width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--glass-border); cursor: pointer; transition: transform .15s; }
.hue-dot.on { transform: scale(1.18); border-color: var(--red); box-shadow: 0 0 0 2px hsla(var(--ah), 62%, 50%, .25); }
.hue-slider :deep(.q-slider__track) { background: linear-gradient(90deg, hsl(0, 55%, 45%), hsl(60, 55%, 45%), hsl(120, 55%, 45%), hsl(180, 55%, 45%), hsl(240, 55%, 45%), hsl(300, 55%, 45%), hsl(359, 55%, 45%)) !important; }
.settings-menu :deep(.q-item__label--header) { font-family: var(--script); font-weight: 400; font-size: 1.35rem; color: var(--gold-text); }
.amb-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
.amb {
  display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 2px; border-radius: 10px;
  border: 1px solid var(--line); background: transparent; color: var(--text); cursor: pointer; font: 600 .62rem var(--sans);
  &.on { border-color: var(--accent-text); background: hsla(var(--ah), 70%, 55%, .16); color: var(--accent-text); }
}
</style>
