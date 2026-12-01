<!--
  Админ (само за profiles.is_admin = true): статистика, гласувания, бета-четене,
  предложения за имена, доклади за бъгове и настройки. Базата сама проверява правата (RLS).
-->
<template>
  <q-page class="page-container admin">
    <header class="admin__head">
      <div class="section-kicker rise">{{ $t('admin.kicker') }}</div>
      <div class="row items-center justify-between q-gutter-sm">
        <h1 class="admin__title rise" style="--d: 80ms">{{ $t('admin.title') }}</h1>
        <q-btn unelevated rounded no-caps class="btn-ghost rise" icon="sym_r_edit_note" :label="$t('builder.menu')" to="/studio" />
      </div>
    </header>

    <q-tabs
      v-model="tab"
      dense
      no-caps
      inline-label
      outside-arrows
      mobile-arrows
      align="left"
      active-color="warning"
      indicator-color="warning"
      class="admin__tabs"
    >
      <q-tab v-for="x in TABS" :key="x.name" :name="x.name" :icon="x.icon" :label="$t(`admin.tabs.${x.name}`)" />
    </q-tabs>

    <q-tab-panels v-model="tab" animated keep-alive class="admin__panels">
      <q-tab-panel name="stats"><AdminStats /></q-tab-panel>
      <q-tab-panel name="users"><AdminUsers @profiles="showProfiles" /></q-tab-panel>
      <q-tab-panel name="studio"><AdminStudio /></q-tab-panel>
      <q-tab-panel name="profiles"><AdminProfiles :filter="profilesFilter" /></q-tab-panel>
      <q-tab-panel name="polls"><AdminPolls /></q-tab-panel>
      <q-tab-panel name="beta"><AdminBeta /></q-tab-panel>
      <q-tab-panel name="names"><AdminSuggestions /></q-tab-panel>
      <q-tab-panel name="bugs"><AdminBugs /></q-tab-panel>
      <q-tab-panel name="settings"><AdminSettings /></q-tab-panel>
    </q-tab-panels>
  </q-page>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminStats from '@/components/admin/AdminStats.vue'
import AdminUsers from '@/components/admin/AdminUsers.vue'
import AdminProfiles from '@/components/admin/AdminProfiles.vue'
import AdminStudio from '@/components/admin/AdminStudio.vue'
import AdminPolls from '@/components/admin/AdminPolls.vue'
import AdminBeta from '@/components/admin/AdminBeta.vue'
import AdminSuggestions from '@/components/admin/AdminSuggestions.vue'
import AdminBugs from '@/components/admin/AdminBugs.vue'
import AdminSettings from '@/components/admin/AdminSettings.vue'

const TABS = [
  { name: 'stats', icon: 'sym_r_monitoring' },
  { name: 'users', icon: 'sym_r_group' },
  { name: 'profiles', icon: 'sym_r_face' },
  { name: 'studio', icon: 'sym_r_auto_stories' },
  { name: 'polls', icon: 'sym_r_how_to_vote' },
  { name: 'beta', icon: 'sym_r_rate_review' },
  { name: 'names', icon: 'sym_r_theater_comedy' },
  { name: 'bugs', icon: 'sym_r_bug_report' },
  { name: 'settings', icon: 'sym_r_tune' }
]

const route = useRoute()
const router = useRouter()
const tab = ref(TABS.some((x) => x.name === route.query.tab) ? route.query.tab : 'stats')
watch(tab, (v) => router.replace({ query: v === 'stats' ? {} : { tab: v } }))

// „Профили“ на един потребител: превключва раздела и търси по имейла му
const profilesFilter = ref('')
function showProfiles(email) {
  profilesFilter.value = email
  tab.value = 'profiles'
}
</script>

<style lang="scss" scoped>
.admin {
  padding-top: 40px;
  padding-bottom: 60px;

  &__title {
    font-size: clamp(2.2rem, 5vw, 3.4rem);
    margin: 6px 0 20px;
  }

  &__tabs {
    border-bottom: 1px solid var(--line);
    color: var(--muted);
  }

  &__panels {
    background: transparent;

    :deep(.q-tab-panel) {
      padding: 22px 0 0;
    }
  }
}
</style>
