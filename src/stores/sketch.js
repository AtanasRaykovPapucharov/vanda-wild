// Jasmine's (and the player's) sketchbook, drawings made in the app or photos of paper drawings
import { defineStore } from 'pinia'
import { ref } from 'vue'

const KEY = 'vanda-wild:sketches:v1'
export const MAX_SKETCHES = 24

function read () {
  try { return JSON.parse(window.localStorage.getItem(KEY) || '[]') } catch (e) { return [] }
}

export const useSketchStore = defineStore('sketch', () => {
  const sketches = ref(read())

  function persist () {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(sketches.value))
      return true
    } catch (e) {
      return false
    }
  }

  /** returns 'ok' | 'full' | 'quota' */
  function add ({ dataUrl, lesson = null, course = null, kind = 'drawing' }) {
    if (sketches.value.length >= MAX_SKETCHES) return 'full'
    const item = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), dataUrl, lesson, course, kind, date: new Date().toISOString() }
    sketches.value.unshift(item)
    if (!persist()) {
      sketches.value.shift()
      return 'quota'
    }
    return 'ok'
  }

  function removeSketch (id) {
    sketches.value = sketches.value.filter(s => s.id !== id)
    persist()
  }

  function clearAll () {
    sketches.value = []
    persist()
  }

  return { sketches, add, removeSketch, clearAll }
})
