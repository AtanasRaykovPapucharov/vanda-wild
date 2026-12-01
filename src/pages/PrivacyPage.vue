<template>
  <q-page class="page-container q-py-xl" style="max-width: 780px">
    <h1 class="rise" style="font-size: clamp(2rem, 4vw, 2.8rem)">{{ $t('privacy.title') }}</h1>
    <div class="glass q-pa-lg rise" style="--d: 80ms">
      <TermsContent doc="privacy" />
    </div>
  </q-page>
</template>

<script setup>
import TermsContent from '@/components/TermsContent.vue'
</script>
