import { ref } from 'vue'
// tiny shared UI state (drawer with Jasmine's HUD)
export const drawerOpen = ref(false)

// the sketchbook canvas survives navigation between pages
export const sketchDraft = { dataUrl: null, paper: null }
