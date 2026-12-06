// The picture the studio tools work on: one photo, shared by every tool, kept only in memory
import { ref, shallowRef } from 'vue'

export const studioSrc = ref('')
export const studioImg = shallowRef(null) // a loaded HTMLImageElement
export const studioName = ref('')

export function setStudioImage (src, name = '') {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => { studioSrc.value = src; studioImg.value = img; studioName.value = name; resolve(img) }
    img.onerror = reject
    img.src = src
  })
}

/** a photo from the device, made smaller (longest side 1600 px) so every tool stays quick */
export function fileToImage (file, max = 1600) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error('not-an-image'))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.9))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')) }
    img.src = url
  })
}
