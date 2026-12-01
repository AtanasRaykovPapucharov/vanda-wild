// Общо за админ таблиците: търсене, сортиране и страници на сървъра (RPC)
import { onMounted, ref, watch } from 'vue'
import { supabase } from '@/lib/supabase.js'
import { useErrorText } from '@/composables/useErrorText.js'

export function useAdminTable(rpc, { sortBy = 'created_at', rows = 25 } = {}) {
  const errorText = useErrorText()
  const items = ref([])
  const loading = ref(false)
  const error = ref('')
  const search = ref('')
  const pagination = ref({ sortBy, descending: true, page: 1, rowsPerPage: rows, rowsNumber: 0 })

  async function load(p = pagination.value) {
    loading.value = true
    error.value = ''
    try {
      const per = p.rowsPerPage || 200
      const { data, error: err } = await supabase.rpc(rpc, {
        p_search: search.value.trim() || null,
        p_sort: p.sortBy || sortBy,
        p_desc: p.descending,
        p_limit: per,
        p_offset: (p.page - 1) * per
      })
      if (err) throw err
      items.value = data?.rows ?? []
      pagination.value = { ...p, rowsNumber: data?.total ?? 0 }
    } catch (e) {
      error.value = errorText(e)
    } finally {
      loading.value = false
    }
  }

  /** за q-table @request */
  const onRequest = ({ pagination: p }) => load(p)

  let t = null
  watch(search, () => {
    clearTimeout(t)
    t = setTimeout(() => load({ ...pagination.value, page: 1 }), 350)
  })
  onMounted(() => load())

  /** CSV от редовете на тази страница */
  function csv(columns, filename) {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = [columns.map((c) => esc(c.label)).join(','), ...items.value.map((r) => columns.map((c) => esc(c.csv ? c.csv(r) : r[c.field])).join(','))]
    const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return { items, loading, error, search, pagination, load, onRequest, csv }
}
