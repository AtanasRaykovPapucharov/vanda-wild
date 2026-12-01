import { ref } from 'vue'
// tiny shared UI state (drawer with Jasmine's HUD)
export const drawerOpen = ref(false)

// the sketchbook canvas survives navigation between pages
export const sketchDraft = { dataUrl: null, paper: null }

// postcards with Vanda's autograph: which painting is being looked at as a postcard, and the bag
export const postcardFor = ref(null)
export const bagOpen = ref(false)
export const profileOpen = ref(false)
