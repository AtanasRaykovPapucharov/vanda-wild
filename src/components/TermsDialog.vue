<template>
  <q-dialog v-model="isOpen" :maximized="$q.screen.lt.sm" transition-show="jump-up" transition-hide="fade">
    <q-card class="terms-dialog">
      <header class="terms-dialog__head">
        <div class="terms-dialog__icon"><q-icon name="sym_r_gavel" size="22px" /></div>
        <h2 class="terms-dialog__title">{{ $t('terms.title') }}</h2>
        <q-btn v-close-popup flat round dense icon="sym_r_close" :aria-label="$t('terms.close')" />
      </header>

      <q-scroll-area class="terms-dialog__body" :thumb-style="{ width: '5px', borderRadius: '4px', opacity: 0.4 }">
        <div class="q-pa-lg">
          <TermsContent />
        </div>
      </q-scroll-area>

      <footer class="terms-dialog__foot">
        <router-link v-close-popup to="/terms" class="terms-dialog__page text-muted">{{ $t('terms.openPage') }}</router-link>
        <q-space />
        <q-btn v-if="!canAccept" v-close-popup unelevated rounded no-caps class="btn-ghost" :label="$t('terms.close')" />
        <template v-else>
          <q-btn v-close-popup flat rounded no-caps :label="$t('terms.close')" />
          <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_check" :label="$t('terms.accept')" @click="accept" />
        </template>
      </footer>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { useQuasar } from 'quasar'
import { useTermsDialog } from '@/composables/useTermsDialog.js'
import TermsContent from './TermsContent.vue'

const $q = useQuasar()
const { isOpen, canAccept, accept } = useTermsDialog()
</script>

<style lang="scss" scoped>
.terms-dialog {
  width: 100%;
  max-width: 720px;
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  border-radius: var(--radius) !important;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-lg);
  background: var(--surface-strong);
  backdrop-filter: blur(24px);
  color: var(--text);

  &__head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 16px 14px 22px;
    border-bottom: 1px solid var(--line);
  }

  &__icon {
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    color: #24180a;
    background: var(--gold-grad);
    flex: none;
  }

  &__title {
    flex: 1;
    margin: 0;
    font-size: 1.25rem;
  }

  &__body {
    // фиксирана височина: q-scroll-area няма собствена височина
    flex: 1 1 auto;
    height: min(62vh, 600px);
  }

  &__foot {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 14px 16px 14px 22px;
    border-top: 1px solid var(--line);
  }

  &__page {
    font-size: 0.85rem;
    text-decoration: none;

    &:hover {
      color: var(--text);
      text-decoration: underline;
    }
  }
}

// на телефон – цял екран
.q-dialog__inner--maximized .terms-dialog {
  max-width: none;
  max-height: none;
  height: 100%;
  border-radius: 0 !important;

  .terms-dialog__body {
    height: auto;
    flex: 1 1 0;
    min-height: 0;
  }
}
</style>
