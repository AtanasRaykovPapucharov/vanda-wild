<template>
  <!-- save everything to a file / bring it back from a file -->
  <q-item clickable v-close-popup @click="save">
    <q-item-section avatar><q-icon name="download" /></q-item-section>
    <q-item-section>
      <q-item-label>{{ $t('backup.save') }}</q-item-label>
      <q-item-label caption>{{ $t('backup.saveHint') }}</q-item-label>
    </q-item-section>
  </q-item>
  <q-item clickable @click="pick">
    <q-item-section avatar><q-icon name="upload" /></q-item-section>
    <q-item-section>
      <q-item-label>{{ $t('backup.restore') }}</q-item-label>
      <q-item-label caption>{{ $t('backup.restoreHint') }}</q-item-label>
    </q-item-section>
    <input ref="input" type="file" accept="application/json,.json" hidden @change="load">
  </q-item>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { downloadBackup, readBackup, restoreBackup } from 'src/utils/backup'

const $q = useQuasar()
const { t, locale } = useI18n()
const input = ref(null)

function save () {
  downloadBackup()
  $q.notify({ message: t('backup.saved'), icon: 'download_done', color: 'primary' })
}
function pick () { input.value?.click() }
async function load (e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  try {
    const b = await readBackup(file)
    const when = new Date(b.date).toLocaleString(locale.value)
    $q.dialog({ title: t('backup.restore'), message: t('backup.confirm', { date: when }), cancel: t('common.cancel'), ok: t('backup.restoreOk'), persistent: true })
      .onOk(() => restoreBackup(b))
  } catch (err) {
    $q.notify({ message: t('backup.bad'), color: 'negative', icon: 'error_outline' })
  }
}
</script>
