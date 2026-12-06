<template>
  <q-page class="studio-page">
    <div class="page-wrap">
      <header class="q-mb-lg">
        <div class="script kicker">{{ $t('studio.kicker') }}</div>
        <h1 class="display page-title">{{ $t('studio.title') }}</h1>
        <p class="text-ink-soft lead">{{ $t('studio.lead') }}</p>
      </header>

      <DailyChallenge />

      <div class="tools-grid q-mt-xl">
        <router-link v-for="tl in TOOLS" :key="tl.id" :to="{ name: 'studio-tool', params: { tool: tl.id } }" class="tool-card paper-card">
          <span class="ic"><q-icon :name="tl.icon" size="28px" /></span>
          <span class="col">
            <span class="display tc-title">{{ $t('studio.tools.' + tl.id) }}</span>
            <span class="tc-text">{{ $t('studio.desc.' + tl.id) }}</span>
          </span>
          <q-icon name="arrow_forward" class="go" />
        </router-link>
      </div>
      <p class="text-ink-soft text-center q-mt-lg privacy"><q-icon name="lock" size="15px" /> {{ $t('studio.privacy') }}</p>
    </div>
  </q-page>
</template>

<script setup>
import DailyChallenge from 'components/studio/DailyChallenge.vue'
import { STUDIO_TOOLS as TOOLS } from 'src/content/studioTools'
</script>

<style scoped lang="scss">
.kicker { font-size: 1.5rem; color: var(--gold-text); }
.page-title { font-size: clamp(2.2rem, 5vw, 3.2rem); font-weight: 700; margin: 0; }
.lead { max-width: 640px; font-size: 1.08rem; }
.tools-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
.tool-card { display: flex; align-items: center; gap: 14px; padding: 16px 18px; text-decoration: none; color: var(--text); transition: transform .2s, box-shadow .2s;
  &:hover, &:focus-visible { transform: translateY(-3px); .go { transform: translateX(3px); color: var(--accent-text); } } }
.ic { width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; flex: none; color: #fff6ea;
  background: linear-gradient(160deg, var(--drawer-top), var(--drawer-bot)); box-shadow: inset 0 1px 0 rgba(255, 240, 210, .3); }
.tc-title { display: block; font-size: 1.3rem; font-weight: 700; line-height: 1.1; }
.tc-text { display: block; font-size: .9rem; color: var(--text-soft); margin-top: 3px; }
.go { color: var(--text-soft); transition: transform .2s, color .2s; }
.privacy { font-size: .85rem; }
</style>
