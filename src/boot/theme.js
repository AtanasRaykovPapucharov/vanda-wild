import { defineBoot } from '#q-app/wrappers'
import { Dark } from 'quasar'
import { watch } from 'vue'
import { useMetaStore } from 'src/stores/meta'

// Light / dark / follow-the-system theme, remembered between visits
export default defineBoot(({ store }) => {
  const meta = useMetaStore(store)
  const apply = (t) => Dark.set(t === 'auto' ? 'auto' : t === 'dark')
  apply(meta.theme)
  watch(() => meta.theme, apply)
})
