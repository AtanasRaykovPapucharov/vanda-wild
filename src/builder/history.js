// Отмени / Върни (Ctrl+Z / Ctrl+Shift+Z) – снимки на цялата книга, записани след кратка пауза
import { computed, ref, watch } from 'vue'

/**
 * storyRef – ref към книгата; при undo/redo стойността се заменя с копие от историята
 * onRestore(story) – след връщане (напр. да се махне избор на изтрита част)
 */
export function useHistory(storyRef, { max = 60, wait = 600, onRestore = () => {} } = {}) {
  const stack = ref([])
  const index = ref(-1)
  const pending = ref(false)
  let timer = null

  const snap = () => JSON.stringify(storyRef.value)

  function reset() {
    clearTimeout(timer)
    stack.value = storyRef.value ? [snap()] : []
    index.value = stack.value.length - 1
  }

  /** записва текущото състояние, ако е различно от последното */
  function record() {
    clearTimeout(timer)
    pending.value = false
    if (!storyRef.value) return
    const s = snap()
    if (s === stack.value[index.value]) return
    const next = stack.value.slice(0, index.value + 1)
    next.push(s)
    while (next.length > max) next.shift()
    stack.value = next
    index.value = next.length - 1
  }

  watch(
    storyRef,
    () => {
      if (!storyRef.value) return
      if (index.value < 0) return reset()
      clearTimeout(timer)
      pending.value = snap() !== stack.value[index.value]
      timer = setTimeout(record, wait)
    },
    { deep: true }
  )

  function go(to) {
    if (to < 0 || to >= stack.value.length) return false
    index.value = to
    storyRef.value = JSON.parse(stack.value[to])
    onRestore(storyRef.value)
    return true
  }

  const canUndo = computed(() => index.value > 0 || pending.value)
  const canRedo = computed(() => index.value < stack.value.length - 1)
  // първо се записва недовършената промяна, за да не се загуби
  const undo = () => (record(), go(index.value - 1))
  const redo = () => (record(), go(index.value + 1))

  return { undo, redo, canUndo, canRedo, reset, record }
}
