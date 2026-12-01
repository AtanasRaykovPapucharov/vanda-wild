import { ref } from 'vue'

// Общо състояние: диалогът е един (в MainLayout), отваря се отвсякъде.
const isOpen = ref(false)
let acceptHandler = null
const canAccept = ref(false)

export function useTermsDialog() {
  /** open({ onAccept }) – ако има onAccept, диалогът показва бутон "Приемам" */
  function open({ onAccept } = {}) {
    acceptHandler = onAccept ?? null
    canAccept.value = Boolean(onAccept)
    isOpen.value = true
  }

  function accept() {
    acceptHandler?.()
    isOpen.value = false
  }

  return { isOpen, canAccept, open, accept }
}
