<!-- Текстът на условията / политиката за поверителност (диалогът, /terms и /privacy) -->
<template>
  <div class="terms">
    <div class="terms__note">
      <q-icon name="sym_r_info" size="20px" />
      <span>{{ doc === 'privacy' ? $t('privacy.sample') : $t('terms.sample') }}</span>
    </div>
    <div class="terms__updated text-muted">{{ $t('terms.updated', { date: prefs.formatDate(updated) }) }}</div>

    <section v-for="s in sections" :key="s.title" class="terms__section">
      <h3 class="terms__title">{{ s.title }}</h3>
      <p v-for="(p, i) in s.body" :key="i">{{ p }}</p>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { usePrefsStore } from '@/stores/prefs.js'
import { TERMS, TERMS_UPDATED } from '@/content/terms.js'
import { PRIVACY, PRIVACY_UPDATED } from '@/content/privacy.js'

const props = defineProps({
  /** 'terms' | 'privacy' */
  doc: { type: String, default: 'terms' }
})

const prefs = usePrefsStore()
const source = computed(() => (props.doc === 'privacy' ? PRIVACY : TERMS))
const updated = computed(() => (props.doc === 'privacy' ? PRIVACY_UPDATED : TERMS_UPDATED))
const sections = computed(() => source.value[prefs.locale] ?? source.value.bg)
</script>

<style lang="scss" scoped>
.terms {
  line-height: 1.65;

  &__note {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 12px 14px;
    border-radius: var(--radius-sm);
    font-size: 0.9rem;
    color: var(--text);
    background: color-mix(in srgb, var(--gold) 14%, transparent);
    border: 1px solid color-mix(in srgb, var(--gold) 35%, transparent);

    .q-icon {
      color: var(--gold);
      flex: none;
      margin-top: 1px;
    }
  }

  &__updated {
    font-size: 0.82rem;
    margin: 12px 0 4px;
  }

  &__section {
    margin-top: 20px;

    p {
      color: var(--muted);
      margin: 0 0 10px;
    }
  }

  &__title {
    font-size: 1.02rem;
    margin: 0 0 8px;
    color: var(--text);
  }
}
</style>
