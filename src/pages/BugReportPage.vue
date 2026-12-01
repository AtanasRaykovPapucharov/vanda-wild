<template>
  <q-page class="page-container bug-page">
    <BugReportSection heading-tag="h1" :initial-area="initialArea" class="rise" />
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BugReportSection from '@/components/BugReportSection.vue'

const route = useRoute()
// /bugs?area=tefter → формата идва с избрана книга
const initialArea = computed(() => (typeof route.query.area === 'string' ? route.query.area : ''))
</script>

<style scoped>
.bug-page {
  padding-top: 48px;
  padding-bottom: 48px;
}
</style>
