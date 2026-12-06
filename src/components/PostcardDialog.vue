<template>
  <!-- one painting as a postcard signed by Vanda: flip it, add a dedication, put it in the bag -->
  <q-dialog :model-value="!!postcardFor" @update:model-value="v => { if (!v) close() }" transition-show="jump-up" transition-hide="fade">
    <q-card v-if="id" class="pc-dialog">
      <q-btn flat round dense icon="close" class="pc-close" :aria-label="$t('common.close')" @click="close" />
      <div class="pc-grid">
        <!-- the card -->
        <div class="pc-stage" @click="flipped = !flipped">
          <div class="pc" :class="{ flipped }">
            <div class="face front">
              <img :src="painting.src" :alt="info.title">
            </div>
            <div class="face back">
              <div class="stamp">
                <img :src="painting.src" alt="">
                <span>{{ $t('postcard.stamp') }}</span>
              </div>
              <div class="postmark">VAW</div>
              <div class="lines"><i /><i /><i /></div>
              <div class="message">
                <div v-if="to.trim()" class="for">{{ $t('postcard.forName', { name: to.trim() }) }}</div>
                <div class="love">{{ $t('postcard.love') }}</div>
                <div class="autograph">Vanda Wild</div>
              </div>
              <div class="printed">{{ quote(info.title) }} · Vanda Wild</div>
            </div>
          </div>
          <div class="pc-flip"><q-icon name="flip" size="16px" /> {{ flipped ? $t('postcard.front') : $t('postcard.backSide') }}</div>
        </div>

        <!-- the details -->
        <div class="pc-side">
          <div class="pc-kicker">{{ $t('postcard.cta') }}</div>
          <div class="display pc-title">{{ quote(info.title) }}</div>
          <p class="pc-lead">{{ $t('postcard.lead') }}</p>
          <div v-if="POSTCARDS.price" class="pc-price">{{ $t('postcard.price', { price: POSTCARDS.price }) }}</div>
          <q-input v-model="to" outlined dense maxlength="40" :label="$t('postcard.to')" :placeholder="$t('postcard.toPh')" class="q-mt-md" @focus="flipped = true">
            <template #prepend><q-icon name="edit" /></template>
          </q-input>
          <div class="row items-center q-mt-md no-wrap">
            <span class="q-mr-md">{{ $t('postcard.qty') }}</span>
            <q-btn round dense flat icon="remove" :disable="qty <= 1" @click="qty--" />
            <span class="qty">{{ qty }}</span>
            <q-btn round dense flat icon="add" :disable="qty >= 20" @click="qty++" />
          </div>
          <div class="column q-gutter-sm q-mt-lg">
            <q-btn v-if="!added" unelevated no-caps color="accent" text-color="dark" icon="local_post_office" :label="$t('postcard.add')" @click="add" />
            <template v-else>
              <q-btn unelevated no-caps color="primary" icon="shopping_bag" :label="$t('postcard.bagN', { n: profile.cartCount })" @click="openBag" />
              <q-btn flat no-caps color="secondary" :label="$t('postcard.keep')" @click="close" />
            </template>
          </div>
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { paintingById } from 'src/content/structure'
import { useContent, useQuote } from 'src/content'
import { useProfileStore } from 'stores/profile'
import { postcardFor, bagOpen } from 'src/composables/ui'
import { POSTCARDS } from 'src/config'

const content = useContent()
const quote = useQuote()
const profile = useProfileStore()
const id = computed(() => postcardFor.value)
const painting = computed(() => paintingById[id.value] || {})
const info = computed(() => content.value.paintings[id.value] || {})
const flipped = ref(false)
const to = ref('')
const qty = ref(1)
const added = ref(false)

watch(id, () => { flipped.value = false; to.value = ''; qty.value = 1; added.value = false })

function add () {
  profile.addToCart(id.value, qty.value, to.value)
  added.value = true
  flipped.value = true
}
function close () { postcardFor.value = null }
function openBag () { postcardFor.value = null; bagOpen.value = true }
</script>

<style scoped lang="scss">
.pc-dialog { width: 760px; max-width: 94vw; padding: 26px; position: relative; }
.pc-close { position: absolute; top: 8px; right: 8px; z-index: 2; }
.pc-grid { display: grid; grid-template-columns: 300px 1fr; gap: 30px; align-items: center; }
.pc-stage { perspective: 1200px; cursor: pointer; text-align: center; }
.pc {
  position: relative; width: 280px; height: 400px; margin: 0 auto;
  transform-style: preserve-3d; transition: transform .8s cubic-bezier(.2, .8, .2, 1);
  transform: rotate(-2deg);
  &.flipped { transform: rotate(1.5deg) rotateY(180deg); }
}
.face {
  position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
  border-radius: 6px; overflow: hidden;
  box-shadow: 0 18px 40px rgba(0, 0, 0, .45), 0 2px 6px rgba(0, 0, 0, .25);
}
.front { background: #fbf6ec; padding: 12px;
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
}
.back {
  transform: rotateY(180deg);
  background:
    repeating-linear-gradient(0deg, rgba(120, 90, 40, .035) 0 2px, transparent 2px 5px),
    #fbf5e8;
  color: #2a1a22; padding: 18px;
}
.stamp {
  position: absolute; top: 16px; right: 16px; width: 64px; padding: 4px 4px 2px;
  background: #fff; outline: 2px dashed #d9cfc0; outline-offset: -1px;
  img { width: 100%; height: 62px; object-fit: cover; display: block; }
  span { display: block; font: 600 .5rem var(--sans); letter-spacing: .08em; text-transform: uppercase; text-align: center; margin-top: 2px; color: #7a2c3a; }
}
.postmark {
  position: absolute; top: 44px; right: 64px; width: 58px; height: 58px; border-radius: 50%;
  border: 2px solid rgba(160, 40, 60, .45); color: rgba(160, 40, 60, .55);
  display: grid; place-items: center; font: 700 .8rem var(--serif-display); transform: rotate(-14deg);
}
.lines { position: absolute; left: 18px; right: 18px; top: 120px; i { display: block; height: 1px; background: #cbbfae; margin-bottom: 26px; } }
.message { position: absolute; left: 22px; right: 22px; bottom: 54px; transform: rotate(-3deg); }
.for { font-family: var(--script); font-size: 1.5rem; color: #7a2c3a; margin-bottom: 6px; }
.love { font-family: var(--hand); font-size: 1.4rem; color: #3a2430; }
.autograph { font-family: var(--script); font-size: 2.7rem; line-height: 1; color: #1f3a8a; margin-left: 30px; }
.printed { position: absolute; left: 18px; right: 18px; bottom: 14px; font: italic .72rem var(--serif-body); color: #6b5a60; border-top: 1px solid #e2d8c9; padding-top: 6px; }
.pc-flip { margin-top: 14px; font-size: .82rem; color: var(--text-soft); display: inline-flex; align-items: center; gap: 6px; }
.pc-kicker { font-family: var(--script); font-size: 1.4rem; color: var(--gold-text); }
.pc-title { font-size: 1.9rem; font-weight: 700; line-height: 1.1; margin: 2px 0 8px; }
.pc-lead { color: var(--text-soft); margin: 0; }
.pc-price { margin-top: 8px; font-weight: 700; }
.qty { min-width: 32px; text-align: center; font-weight: 700; font-size: 1.1rem; }
@media (max-width: 640px) {
  .pc-dialog { padding: 18px; }
  .pc-grid { grid-template-columns: 1fr; gap: 18px; }
  .pc { width: 220px; height: 314px; }
  .autograph { font-size: 1.9rem; white-space: nowrap; margin-left: 12px; }
  .lines { top: 100px; i { margin-bottom: 18px; } }
}
@media (max-height: 520px) and (orientation: landscape) {
  .pc-dialog { padding: 14px 18px; }
  .pc-grid { grid-template-columns: 200px 1fr; gap: 18px; }
  .pc { width: 180px; height: 258px; }
  .autograph { font-size: 1.7rem; margin-left: 8px; }
  .lines { top: 84px; i { margin-bottom: 14px; } }
  .pc-title { font-size: 1.4rem; }
}
@media (prefers-reduced-motion: reduce) { .pc { transition: none; } }
</style>
