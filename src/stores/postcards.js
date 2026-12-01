// The postcard bag: paintings from the story, as postcards signed by Vanda
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const KEY = 'vanda-wild:postcards:v1'
function read () {
  try { return JSON.parse(window.localStorage.getItem(KEY) || '[]') } catch (e) { return [] }
}

export const usePostcardStore = defineStore('postcards', () => {
  /** [{ id: painting id, qty, to: dedication name }] */
  const items = ref(read())
  const count = computed(() => items.value.reduce((n, i) => n + i.qty, 0))

  watch(items, v => {
    try { window.localStorage.setItem(KEY, JSON.stringify(v)) } catch (e) { /* ignore */ }
  }, { deep: true })

  function add (id, qty = 1, to = '') {
    const ex = items.value.find(i => i.id === id && i.to === to)
    if (ex) ex.qty = Math.min(20, ex.qty + qty)
    else items.value.push({ id, qty, to })
  }
  function setQty (idx, qty) {
    if (qty <= 0) items.value.splice(idx, 1)
    else items.value[idx].qty = Math.min(20, qty)
  }
  function removeAt (idx) { items.value.splice(idx, 1) }
  function clear () { items.value = [] }
  const has = (id) => items.value.some(i => i.id === id)

  return { items, count, add, setQty, removeAt, clear, has }
})
