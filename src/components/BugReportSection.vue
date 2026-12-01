<!-- Секция „Намери ли бъг?“ – използва се на началната страница и на /bugs -->
<template>
  <div class="bugs" :class="{ 'bugs--guest': guest }">
    <div class="bugs__intro">
      <div class="section-kicker"><q-icon name="sym_r_bug_report" size="18px" />{{ $t('bugs.kicker') }}</div>
      <component :is="headingTag" class="section-title bugs__title">{{ $t('bugs.title') }}</component>
      <p class="section-lead">{{ $t('bugs.lead') }}</p>
    </div>

    <div class="bugs__tips glass">
      <div class="bugs__tips-title">{{ $t('bugs.tipsTitle') }}</div>
      <ul>
        <li v-for="(n, i) in [1, 2, 3]" :key="n">
          <span class="bugs__num">{{ i + 1 }}</span>{{ $t(`bugs.tip${n}`) }}
        </li>
      </ul>
    </div>

    <BugReportForm class="bugs__form" :initial-area="initialArea" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import BugReportForm from './BugReportForm.vue'
import { useAuthStore } from '@/stores/auth.js'
import { isConfigured } from '@/config/app.js'

const auth = useAuthStore()
// гостът вижда „Изисква регистрация“ – на един ред и със същата височина като съветите
const guest = computed(() => !isConfigured || !auth.isLoggedIn)

defineProps({
  initialArea: { type: String, default: '' },
  /** h1 на собствената страница, h2 като секция */
  headingTag: { type: String, default: 'h2' }
})
</script>

<style lang="scss" scoped>
.bugs {
  display: grid;
  grid-template-columns: 1fr minmax(0, 520px);
  grid-template-rows: auto 1fr;
  grid-template-areas:
    'intro form'
    'tips  form';
  column-gap: clamp(28px, 5vw, 64px);
  align-items: start;

  &__intro {
    grid-area: intro;
  }

  &__tips {
    grid-area: tips;
  }

  &__form {
    grid-area: form;
  }

  // гост: блокът „Изисква регистрация“ е срещу съветите, със същата височина
  &--guest {
    grid-template-areas:
      'intro .'
      'tips  form';
    grid-template-rows: auto auto;

    .bugs__tips,
    .bugs__form {
      align-self: stretch;
    }
  }

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
    grid-template-areas:
      'intro'
      'tips'
      'form';
    row-gap: 28px;

    &--guest {
      grid-template-areas:
        'intro'
        'tips'
        'form';
    }
  }

  &__title {
    margin-top: 10px;
  }

  &__tips {
    margin-top: 26px;
    padding: 20px 22px;

    ul {
      list-style: none;
      padding: 0;
      margin: 12px 0 0;
      display: grid;
      gap: 12px;
    }

    li {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--muted);
    }
  }

  &__tips-title {
    font-weight: 800;
  }

  &__num {
    width: 28px;
    height: 28px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 9px;
    font-weight: 800;
    font-size: 0.85rem;
    color: #24180a;
    background: var(--gold-grad);
  }
}
</style>
