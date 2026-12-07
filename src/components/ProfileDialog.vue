<template>
  <!-- the reader's profile: avatar, name and delivery details for postcards, and the orders sent -->
  <q-dialog v-model="profileOpen" transition-show="jump-up" transition-hide="fade">
    <q-card class="profile-dialog">
      <q-card-section class="row items-center no-wrap q-pb-none">
        <div class="display pf-title col">{{ $t('profile.title') }}</div>
        <q-btn flat round dense icon="close" :aria-label="$t('common.close')" v-close-popup />
      </q-card-section>

      <q-card-section class="pf-head">
        <button type="button" class="pf-avatar" :aria-label="$t('profile.editAvatar')" @click="builder = true">
          <UserAvatar :size="96" :alt="$t('profile.avatar')" />
          <span class="pf-edit"><q-icon name="edit" size="16px" /></span>
        </button>
        <div class="col">
          <div class="pf-hello">{{ profile.name.trim() ? $t('profile.hello', { name: profile.name.trim() }) : $t('profile.helloNone') }}</div>
          <div class="pf-actions">
            <q-btn flat dense no-caps color="primary" icon="face" :label="$t('profile.editAvatar')" @click="builder = true" />
            <!-- computers and tablets: right of "change avatar" -->
            <q-btn v-if="!$q.screen.lt.sm" flat dense no-caps color="primary" icon="insights" :label="$t('nav.progress')" @click="openProgress" />
          </div>
        </div>
      </q-card-section>

      <!-- phones: a full-width card between the avatar and the delivery details -->
      <q-card-section v-if="$q.screen.lt.sm" class="q-pt-none">
        <button type="button" class="pf-progress" @click="openProgress">
          <q-icon name="insights" size="24px" />
          <span class="col">
            <span class="pf-progress-title">{{ $t('nav.progress') }}</span>
            <span class="pf-progress-hint">{{ $t('nav.hint_progress') }}</span>
          </span>
          <q-icon name="chevron_right" size="22px" />
        </button>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="pf-section">{{ $t('profile.delivery') }}</div>
        <div class="pf-hint">{{ $t('profile.deliveryHint') }}</div>
        <div class="pf-fields">
          <q-input v-model="profile.name" outlined dense maxlength="40" :label="$t('profile.name')" autocomplete="name" />
          <q-input v-model="profile.email" outlined dense maxlength="80" type="email" :label="$t('profile.email')" autocomplete="email" />
          <q-input v-model="profile.phone" outlined dense maxlength="30" type="tel" :label="$t('profile.phone')" autocomplete="tel" />
          <q-input v-model="profile.address" outlined dense autogrow maxlength="300" :label="$t('profile.address')" autocomplete="street-address" class="pf-wide" />
        </div>
        <div class="pf-privacy"><q-icon name="lock" size="14px" /> {{ $t('profile.privacy') }}</div>
      </q-card-section>

      <q-card-section v-if="profile.orders.length" class="q-pt-none">
        <div class="pf-section">{{ $t('profile.orders') }}</div>
        <div v-for="(o, i) in profile.orders" :key="o.date" class="pf-order">
          <div class="col">
            <div class="pf-date">{{ fmtDate(o.date) }}</div>
            <div class="pf-items">{{ o.items.map(it => it.qty + ' × ' + title(it.id)).join(', ') }}</div>
          </div>
          <q-btn flat dense no-caps color="primary" icon="replay" :label="$t('profile.reorder')" @click="profile.reorder(i); bagOpen = true; profileOpen = false" />
        </div>
      </q-card-section>

      <q-card-actions class="q-px-md q-pb-md">
        <q-btn flat dense no-caps color="negative" icon="delete_outline" :label="$t('profile.forget')" @click="forget" />
        <q-space />
        <q-btn unelevated no-caps color="primary" :label="$t('common.ok')" v-close-popup />
      </q-card-actions>
    </q-card>
    <AvatarBuilder v-model="builder" />
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useProfileStore } from 'stores/profile'
import { useContent } from 'src/content'
import { profileOpen, bagOpen } from 'src/composables/ui'
import UserAvatar from 'components/avatar/UserAvatar.vue'
import AvatarBuilder from 'components/avatar/AvatarBuilder.vue'

const { t, locale } = useI18n()
const router = useRouter()
function openProgress () {
  profileOpen.value = false
  router.push({ name: 'progress' })
}
const $q = useQuasar()
const profile = useProfileStore()
const content = useContent()
const builder = ref(false)
const title = (id) => content.value.paintings[id]?.title || id
const fmtDate = (d) => new Date(d).toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric' })

function forget () {
  $q.dialog({ title: t('profile.forget'), message: t('profile.forgetConfirm'), cancel: t('common.cancel'), ok: t('common.yes'), persistent: true })
    .onOk(() => profile.forget())
}
</script>

<style scoped lang="scss">
.profile-dialog { width: 560px; max-width: 94vw; }
.pf-title { font-size: 1.7rem; font-weight: 700; }
.pf-head { display: flex; align-items: center; gap: 18px; }
.pf-actions { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 4px; }
.pf-progress {
  width: 100%; display: flex; align-items: center; gap: 12px; padding: 12px 14px; min-height: 60px; text-align: left; cursor: pointer;
  border-radius: 14px; border: 1px solid var(--line); background: hsla(var(--ah), 70%, 55%, .1); color: var(--text);
  .q-icon { color: var(--accent-text); }
  .col { display: flex; flex-direction: column; min-width: 0; }
  &:focus-visible { outline: 2px solid var(--accent-text); outline-offset: 2px; }
}
.pf-progress-title { font-family: var(--serif-display); font-weight: 700; font-size: 1.15rem; line-height: 1.2; }
.pf-progress-hint { font: 500 .78rem/1.3 var(--sans); color: var(--text-soft); }
.pf-avatar {
  position: relative; padding: 0; border: 0; background: none; cursor: pointer; border-radius: 50%;
  box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--accent-text);
}
.pf-edit {
  position: absolute; right: -2px; bottom: -2px; width: 30px; height: 30px; border-radius: 50%;
  display: grid; place-items: center; background: var(--q-primary); color: #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, .3);
}
.pf-hello { font-family: var(--script); font-size: 1.8rem; line-height: 1.1; color: var(--accent-text); }
.pf-section { font: 700 .78rem var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--text-soft); margin: 6px 0 2px; }
.pf-hint { font-size: .9rem; color: var(--text-soft); margin-bottom: 10px; }
.pf-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pf-wide { grid-column: 1 / -1; }
.pf-fields > :first-child { grid-column: 1 / -1; }
.pf-privacy { margin-top: 10px; font-size: .82rem; color: var(--text-soft); display: flex; align-items: center; gap: 6px; }
.pf-order { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-top: 1px dashed var(--line); }
.pf-date { font-weight: 700; }
.pf-items { font-size: .88rem; color: var(--text-soft); }
@media (max-width: 520px) { .pf-fields { grid-template-columns: 1fr; } }
</style>
