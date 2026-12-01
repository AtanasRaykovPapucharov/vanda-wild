<!--
  Известие „в процес на разработка“. Показва се при всяко ново посещение
  (затваря се за текущата сесия). Изключва се с QCLI_DEV_NOTICE=false.
-->
<template>
  <transition name="notice">
    <aside v-if="visible" class="dev-notice" role="status" aria-live="polite">
      <div class="dev-notice__stripe" aria-hidden="true" />
      <div class="dev-notice__icon"><q-icon name="sym_r_construction" size="24px" /></div>
      <div class="dev-notice__text">
        <div class="dev-notice__title">{{ $t('devNotice.title') }}</div>
        <div class="dev-notice__body">{{ $t('devNotice.text') }}</div>
        <div class="dev-notice__actions">
          <q-btn unelevated rounded no-caps dense class="btn-gold dev-notice__ok" :label="$t('devNotice.ok')" @click="close" />
          <q-btn flat rounded no-caps dense icon="sym_r_bug_report" class="dev-notice__report" :label="$t('devNotice.report')" to="/bugs" @click="close" />
        </div>
      </div>
      <q-btn flat round dense size="sm" icon="sym_r_close" class="dev-notice__x" :aria-label="$t('devNotice.close')" @click="close" />
      <div class="dev-notice__timer" aria-hidden="true" />
    </aside>
  </transition>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { SessionStorage } from 'quasar'
import { DEV_NOTICE } from '@/config/app.js'

const KEY = 'gbh.devNoticeClosed'
const visible = ref(false)

onMounted(() => {
  if (!DEV_NOTICE || SessionStorage.getItem(KEY)) return
  // малко след зареждането, за да не "скача" заедно с първата анимация
  setTimeout(() => (visible.value = true), 900)
})

function close() {
  visible.value = false
  SessionStorage.set(KEY, true)
}
</script>

<style lang="scss" scoped>
.dev-notice {
  position: fixed;
  z-index: 3000;
  right: 20px;
  bottom: 20px;
  width: min(380px, calc(100vw - 32px));
  display: flex;
  gap: 14px;
  padding: 16px 14px 18px 18px;
  border-radius: var(--radius);
  background: var(--surface-strong);
  border: 1px solid color-mix(in srgb, var(--gold) 45%, transparent);
  box-shadow:
    var(--shadow-lg),
    0 0 0 6px color-mix(in srgb, var(--gold) 8%, transparent);
  backdrop-filter: blur(22px) saturate(1.4);
  -webkit-backdrop-filter: blur(22px) saturate(1.4);
  overflow: hidden;
  color: var(--text);

  @media (max-width: 599px) {
    right: 16px;
    left: 16px;
    bottom: 16px;
    width: auto;
  }

  // жълто-черна лента "в строеж"
  &__stripe {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
    height: 5px;
    background: repeating-linear-gradient(-45deg, #f5c06b 0 10px, #24180a 10px 20px);
    opacity: 0.9;
    animation: stripe-move 1.2s linear infinite;
  }

  &__icon {
    width: 44px;
    height: 44px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 14px;
    color: #24180a;
    background: var(--gold-grad);
    margin-top: 4px;
    animation: wobble 2.8s ease-in-out infinite;
  }

  &__text {
    flex: 1;
    padding-top: 2px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 0.98rem;
    letter-spacing: -0.02em;
    line-height: 1.25;
    padding-right: 18px;
  }

  &__body {
    font-size: 0.88rem;
    color: var(--muted);
    line-height: 1.5;
    margin-top: 6px;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;
  }

  &__ok {
    padding: 2px 14px;
  }

  &__report {
    padding: 2px 10px;
    color: var(--text);
  }

  &__x {
    position: absolute;
    top: 12px;
    right: 10px;
    color: var(--muted);
  }
}

@keyframes stripe-move {
  to {
    background-position: 28px 0;
  }
}

@keyframes wobble {
  0%,
  80%,
  100% {
    transform: rotate(0);
  }
  85% {
    transform: rotate(-10deg);
  }
  90% {
    transform: rotate(8deg);
  }
  95% {
    transform: rotate(-4deg);
  }
}

.notice-enter-active {
  transition:
    transform 0.6s var(--ease-out),
    opacity 0.4s ease;
}
.notice-leave-active {
  transition:
    transform 0.3s ease,
    opacity 0.3s ease;
}
.notice-enter-from {
  transform: translateY(30px) scale(0.96);
  opacity: 0;
}
.notice-leave-to {
  transform: translateY(16px);
  opacity: 0;
}
</style>
