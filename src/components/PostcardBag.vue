<template>
  <!-- the postcard bag: the chosen cards, the delivery details, then one e-mail to Vanda -->
  <q-dialog v-model="bagOpen" transition-show="jump-up" transition-hide="fade" @show="step = 'bag'">
    <q-card class="bag-dialog">
      <q-card-section class="row items-center no-wrap q-pb-sm">
        <q-icon name="local_post_office" size="28px" class="bag-icon q-mr-sm" />
        <div class="display bag-title col">{{ $t('postcard.bag') }}</div>
        <q-btn flat round dense icon="close" :aria-label="$t('common.close')" v-close-popup />
      </q-card-section>

      <!-- 1 · the cards -->
      <template v-if="step === 'bag'">
        <q-card-section v-if="!profile.cart.length" class="text-ink-soft">
          {{ $t('postcard.empty') }}
          <div class="q-mt-md"><q-btn unelevated no-caps color="primary" icon="collections" :label="$t('postcard.toGallery')" :to="{ name: 'gallery', query: { view: 'cards' } }" v-close-popup /></div>
        </q-card-section>

        <q-list v-else class="q-px-sm">
          <q-item v-for="(it, i) in profile.cart" :key="it.id + it.to" class="bag-item">
            <q-item-section avatar>
              <div class="thumb"><img :src="paintingById[it.id]?.src" alt=""></div>
            </q-item-section>
            <q-item-section>
              <q-item-label class="display it-title">{{ quote(title(it.id)) }}</q-item-label>
              <q-item-label v-if="it.to" caption class="it-to">{{ $t('postcard.forName', { name: it.to }) }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <div class="row items-center no-wrap">
                <q-btn round dense flat size="sm" :icon="it.qty > 1 ? 'remove' : 'delete_outline'" :aria-label="$t('postcard.remove')" @click="profile.setQty(i, it.qty - 1)" />
                <span class="qty">{{ it.qty }}</span>
                <q-btn round dense flat size="sm" icon="add" @click="profile.setQty(i, it.qty + 1)" />
              </div>
            </q-item-section>
          </q-item>
        </q-list>

        <q-card-section v-if="profile.cart.length" class="q-pt-md">
          <div class="row items-center q-mb-sm">
            <span class="text-ink-soft">{{ $t('postcard.total', { n: profile.cartCount }) }}</span>
            <q-space />
            <span v-if="POSTCARDS.price" class="text-weight-bold">{{ $t('postcard.price', { price: POSTCARDS.price }) }}</span>
          </div>
          <q-btn unelevated no-caps color="accent" text-color="dark" class="full-width big-btn" :icon-right="POSTCARDS.shopUrl ? 'open_in_new' : 'arrow_forward'"
            :label="POSTCARDS.shopUrl ? $t('postcard.order') : $t('postcard.next')" @click="POSTCARDS.shopUrl ? openShop() : (step = 'delivery')" />
        </q-card-section>
      </template>

      <!-- 2 · where to send them (kept in the profile) -->
      <template v-else-if="step === 'delivery'">
        <q-card-section class="q-pt-none">
          <div class="row items-center no-wrap q-mb-md">
            <UserAvatar :size="44" class="q-mr-sm" />
            <div class="text-ink-soft">{{ $t('postcard.deliveryLead') }}</div>
          </div>
          <div class="dv-fields">
            <q-input v-model="profile.name" outlined dense maxlength="40" :label="$t('profile.name') + ' *'" autocomplete="name" />
            <q-input v-model="profile.email" outlined dense maxlength="80" type="email" :label="$t('profile.email')" autocomplete="email" />
            <q-input v-model="profile.phone" outlined dense maxlength="30" type="tel" :label="$t('profile.phone')" autocomplete="tel" />
            <q-input v-model="profile.address" outlined dense autogrow maxlength="300" :label="$t('profile.address') + ' *'" autocomplete="street-address" class="dv-wide" />
          </div>
          <div class="text-caption text-ink-soft q-mt-sm"><q-icon name="lock" size="14px" /> {{ $t('profile.privacy') }}</div>
        </q-card-section>
        <q-card-actions class="q-px-md q-pb-md">
          <q-btn flat no-caps icon="arrow_back" :label="$t('postcard.back')" @click="step = 'bag'" />
          <q-space />
          <q-btn unelevated no-caps color="accent" text-color="dark" icon="send" :disable="!profile.hasDelivery" :label="$t('postcard.order')" @click="send" />
        </q-card-actions>
      </template>

      <!-- 3 · did the e-mail go out? -->
      <template v-else>
        <q-card-section class="text-center q-pt-none">
          <q-icon name="forward_to_inbox" size="54px" class="bag-icon" />
          <div class="display sent-title q-mt-sm">{{ $t('postcard.sentQ') }}</div>
          <p class="text-ink-soft q-mt-sm">{{ $t('postcard.sentHint') }}</p>
        </q-card-section>
        <q-card-actions class="q-px-md q-pb-md">
          <q-btn flat no-caps icon="refresh" :label="$t('postcard.sendAgain')" @click="send" />
          <q-space />
          <q-btn unelevated no-caps color="primary" icon="check" :label="$t('postcard.sentYes')" @click="done" />
        </q-card-actions>
      </template>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { paintingById } from 'src/content/structure'
import { useContent, useQuote } from 'src/content'
import { useProfileStore } from 'stores/profile'
import { bagOpen } from 'src/composables/ui'
import { POSTCARDS } from 'src/config'
import UserAvatar from 'components/avatar/UserAvatar.vue'

const { t } = useI18n()
const $q = useQuasar()
const content = useContent()
const quote = useQuote()
const profile = useProfileStore()
const step = ref('bag')
const title = (id) => content.value.paintings[id]?.title || id

function openShop () { window.open(POSTCARDS.shopUrl, '_blank', 'noopener') }

function send () {
  const lines = profile.cart.map(it => '• ' + t('postcard.mailLine', { qty: it.qty, title: title(it.id) }) + (it.to ? ' (' + t('postcard.mailTo', { to: it.to }) + ')' : ''))
  const who = [profile.name, profile.address, profile.phone, profile.email].map(v => v.trim()).filter(Boolean)
  const body = [t('postcard.mailIntro'), '', ...lines, '', t('postcard.mailOutro'), ...who, ''].join('\n')
  window.location.href = 'mailto:' + encodeURIComponent(POSTCARDS.orderEmail || '') +
    '?subject=' + encodeURIComponent(t('postcard.mailSubject')) + '&body=' + encodeURIComponent(body)
  step.value = 'sent'
}

function done () {
  profile.placeOrder()
  bagOpen.value = false
  $q.notify({ message: t('postcard.thanks'), icon: 'favorite', color: 'primary' })
}
</script>

<style scoped lang="scss">
.bag-dialog { width: 540px; max-width: 94vw; }
.bag-icon { color: var(--gold-text); }
.bag-title { font-size: 1.6rem; font-weight: 700; }
.thumb { width: 46px; height: 62px; padding: 3px; background: #fbf6ec; box-shadow: 0 3px 8px rgba(0, 0, 0, .3); transform: rotate(-3deg);
  img { width: 100%; height: 100%; object-fit: cover; display: block; } }
.it-title { font-size: 1.1rem; font-weight: 700; }
.it-to { font-family: var(--script); font-size: 1.05rem; color: var(--accent-text); }
.qty { min-width: 24px; text-align: center; font-weight: 700; }
.bag-item + .bag-item { border-top: 1px dashed var(--line); }
.big-btn { padding: 8px 0; font-size: 1.05rem; }
.dv-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.dv-fields > :first-child, .dv-wide { grid-column: 1 / -1; }
.sent-title { font-size: 1.5rem; font-weight: 700; }
@media (max-width: 520px) { .dv-fields { grid-template-columns: 1fr; } }
</style>
