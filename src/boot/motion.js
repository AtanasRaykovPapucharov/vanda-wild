import { defineBoot } from '#q-app'

// Анимации "с мярка": появяване при скрол и лек 3D наклон на кориците.
// И двете се изключват при prefers-reduced-motion.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

let observer = null
function getObserver() {
  if (observer) return observer
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible')
          observer.unobserve(e.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  )
  return observer
}

const reveal = {
  mounted(el, binding) {
    el.classList.add('reveal')
    if (binding.value != null) el.style.setProperty('--d', `${Number(binding.value) * 80}ms`)
    if (reduced()) {
      el.classList.add('is-visible')
      return
    }
    getObserver().observe(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  }
}

const tilt = {
  mounted(el, binding) {
    if (reduced() || !canHover()) return
    const max = Number(binding.value) || 8
    el.classList.add('tilt')
    let frame = 0
    const onMove = (ev) => {
      const r = el.getBoundingClientRect()
      const x = (ev.clientX - r.left) / r.width
      const y = (ev.clientY - r.top) / r.height
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${(x - 0.5) * max * 2}deg`)
        el.style.setProperty('--rx', `${(0.5 - y) * max * 2}deg`)
        el.style.setProperty('--mx', `${x * 100}%`)
        el.style.setProperty('--my', `${y * 100}%`)
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(frame)
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el._tiltCleanup = () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  },
  unmounted(el) {
    el._tiltCleanup?.()
  }
}

export default defineBoot(({ app }) => {
  app.directive('reveal', reveal)
  app.directive('tilt', tilt)
})
