<!-- Сертификат за завършена научна книга – публичен линк, оформен за печат (A4 хоризонтално) -->
<template>
  <div class="cert-page">
    <div class="toolbar no-print">
      <router-link to="/account?tab=collection" class="toolbar__back">
        <q-icon name="sym_r_arrow_back" />{{ $t('certificate.back') }}
      </router-link>
      <div class="row q-gutter-sm">
        <LangSwitch />
        <q-btn v-if="cert" unelevated rounded no-caps class="btn-gold" icon="sym_r_print" :label="$t('certificate.print')" @click="print" />
      </div>
    </div>

    <div v-if="loading" class="state"><q-spinner-dots size="40px" color="warning" /></div>
    <div v-else-if="!cert" class="state text-muted">
      <q-icon name="sym_r_search_off" size="40px" />
      {{ $t('certificate.notFound') }}
    </div>

    <article v-else class="cert" :style="{ '--c': cert.accent_color || '#f5c06b' }">
      <div class="cert__frame">
        <header class="cert__head">
          <img src="/logo.svg" alt="" class="cert__logo" />
          <span>Game Book Hub</span>
        </header>

        <div class="cert__kicker">{{ $t('certificate.kicker') }}</div>
        <h1 class="cert__title">{{ $t('certificate.title') }}</h1>
        <p class="cert__lead">{{ $t('certificate.certifies') }}</p>
        <div class="cert__name">{{ cert.name }}</div>
        <p class="cert__lead">{{ $t('certificate.completed') }}</p>
        <div class="cert__book">„{{ title }}“</div>
        <div v-if="cert.score !== null && cert.score !== undefined" class="cert__score">
          {{ $t('certificate.score', { n: cert.score }) }}
        </div>

        <footer class="cert__foot">
          <div>
            <div class="cert__line">{{ prefs.formatDate(cert.completed_at) }}</div>
            <div class="cert__label">{{ $t('certificate.date') }}</div>
          </div>
          <div class="cert__seal" aria-hidden="true">
            <q-icon name="sym_r_school" size="40px" />
          </div>
          <div>
            <div class="cert__line cert__id">{{ shortId }}</div>
            <div class="cert__label">{{ $t('certificate.id') }}</div>
          </div>
        </footer>
      </div>
    </article>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { rpc } from '@/lib/supabase.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { isConfigured } from '@/config/app.js'
import LangSwitch from '@/components/LangSwitch.vue'

const route = useRoute()
const prefs = usePrefsStore()
const { t } = useI18n()

const cert = ref(null)
const loading = ref(true)

const title = computed(() => (prefs.locale === 'en' && cert.value?.title_en) || cert.value?.title || '')
const shortId = computed(() => String(cert.value?.id ?? '').slice(0, 8).toUpperCase())

watchEffect(() => {
  document.title = cert.value ? `${t('certificate.title')} – ${cert.value.name}` : t('certificate.title')
})

onMounted(async () => {
  const id = String(route.params.id)
  if (!isConfigured || !/^[0-9a-f-]{36}$/i.test(id)) {
    loading.value = false
    return
  }
  try {
    cert.value = await rpc('get_certificate', { p_id: id })
  } catch {
    cert.value = null
  } finally {
    loading.value = false
  }
})

const print = () => window.print()
</script>

<style lang="scss" scoped>
.cert-page {
  min-height: 100svh;
  padding: 20px;
  background: var(--bg);
  color: var(--text);
}

.toolbar {
  max-width: 1000px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  &__back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: inherit;
    text-decoration: none;
    font-weight: 700;
  }
}

.state {
  min-height: 50vh;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 10px;
}

.cert {
  max-width: 1000px;
  margin: 0 auto;
  aspect-ratio: 297 / 210;
  padding: 18px;
  border-radius: 8px;
  color: #2a2116;
  background:
    radial-gradient(120% 90% at 50% 0%, #fffaf0, #f5ead3 70%, #eadbb9),
    #f7efdc;
  box-shadow: 0 40px 80px -40px rgba(0, 0, 0, 0.6);
  font-family: var(--font-body, inherit);

  &__frame {
    height: 100%;
    border: 2px solid color-mix(in srgb, var(--c) 70%, #7a5a20);
    outline: 1px solid color-mix(in srgb, var(--c) 50%, #7a5a20);
    outline-offset: -10px;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 4% 8%;
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: var(--font-display);
    font-weight: 700;
    letter-spacing: 0.02em;
    font-size: clamp(0.8rem, 1.6vw, 1rem);
  }

  &__logo {
    width: clamp(28px, 4vw, 40px);
    height: auto;
  }

  &__kicker {
    margin-top: 3%;
    font-size: clamp(0.65rem, 1.3vw, 0.85rem);
    font-weight: 800;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: #7a5a20;
  }

  &__title {
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 5vw, 3.2rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.05;
    margin: 0.3em 0 0.4em;
  }

  &__lead {
    margin: 0;
    font-family: var(--font-accent, serif);
    font-style: italic;
    font-size: clamp(0.85rem, 1.8vw, 1.15rem);
    color: #5c4a2e;
  }

  &__name {
    font-family: var(--font-accent, serif);
    font-style: italic;
    font-size: clamp(1.8rem, 5.4vw, 3.4rem);
    line-height: 1.15;
    margin: 0.15em 0 0.25em;
    padding: 0 0.6em 0.1em;
    border-bottom: 1.5px solid color-mix(in srgb, var(--c) 60%, #7a5a20);
  }

  &__book {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: clamp(1rem, 2.6vw, 1.6rem);
    margin-top: 0.4em;
  }

  &__score {
    margin-top: 0.6em;
    font-weight: 800;
    font-size: clamp(0.8rem, 1.6vw, 1rem);
    padding: 0.3em 1em;
    border-radius: 999px;
    background: color-mix(in srgb, var(--c) 28%, transparent);
  }

  &__foot {
    margin-top: auto;
    width: 100%;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: end;
    gap: 20px;
  }

  &__line {
    border-top: 1px solid #a08a62;
    padding-top: 6px;
    font-weight: 700;
    font-size: clamp(0.75rem, 1.5vw, 0.95rem);
  }

  &__id {
    font-family: ui-monospace, monospace;
    letter-spacing: 0.1em;
  }

  &__label {
    font-size: clamp(0.6rem, 1.2vw, 0.75rem);
    color: #7a6646;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    margin-top: 2px;
  }

  &__seal {
    width: clamp(64px, 10vw, 100px);
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: #3a2a0c;
    background: radial-gradient(circle at 35% 30%, #ffe7a8, var(--c) 60%, color-mix(in srgb, var(--c) 70%, #6b4a10));
    box-shadow:
      0 0 0 5px color-mix(in srgb, var(--c) 35%, transparent),
      0 10px 20px -10px rgba(0, 0, 0, 0.5);
  }
}

@media print {
  @page {
    size: A4 landscape;
    margin: 0;
  }

  .cert-page {
    padding: 0;
    background: #fff;
  }

  .cert {
    max-width: none;
    width: 100vw;
    height: 100vh;
    aspect-ratio: auto;
    border-radius: 0;
    box-shadow: none;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
</style>
