<template>
  <div :style="{ '--font-scale': meta.fontScale }">
    <router-view />
  </div>
</template>

<script setup>
import { watch, onMounted, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { useContent } from 'src/content'
import { useCourseContent } from 'src/content/course'
import { SKILL_ICONS, ITEMS, PERKS } from 'src/content/structure'

const $q = useQuasar()
const router = useRouter()
const { t } = useI18n()
const game = useGameStore()
const meta = useMetaStore()
const content = useContent()
const courseText = useCourseContent()

function toast (e) {
  const c = content.value
  let message = ''
  let icon = 'auto_awesome'
  let color = 'white'
  let textColor = 'dark'
  switch (e.type) {
    case 'xp':
      message = t('toast.xp', { n: e.value, skill: t('skills.' + e.skill) })
      icon = SKILL_ICONS[e.skill]; textColor = 'secondary'
      break
    case 'level':
      message = t('toast.level', { skill: t('skills.' + e.skill), n: e.value })
      icon = 'military_tech'; color = 'secondary'; textColor = 'white'
      break
    case 'perk':
      message = t('toast.perk', { perk: t(`perks.${e.perk}.name`) })
      icon = PERKS.find(p => p.id === e.perk)?.icon || 'star'; color = 'accent'; textColor = 'dark'
      break
    case 'bond':
      message = t('toast.bond', { sign: e.value > 0 ? '+' : '', n: e.value })
      icon = 'favorite'; textColor = 'primary'
      break
    case 'coins':
      message = t('toast.coins', { n: e.value })
      icon = 'toll'; textColor = 'orange-9'
      break
    case 'item':
      message = t('toast.item', { item: t('items.' + e.item) })
      icon = ITEMS[e.item] || 'backpack'; textColor = 'deep-purple-4'
      break
    case 'painting':
      message = t('toast.painting', { title: c.paintings[e.painting]?.title })
      icon = 'image'; color = 'primary'; textColor = 'white'
      break
    case 'lesson':
      message = t('toast.lesson', { title: c.lessons[e.lesson]?.title })
      icon = 'school'; color = 'secondary'; textColor = 'white'
      break
    case 'location':
      message = t('toast.location', { place: c.locations[e.loc]?.name })
      icon = 'place'; textColor = 'secondary'
      break
    case 'module':
      message = t('course.moduleDone', { title: courseText.value.modules[e.module]?.title })
      icon = 'workspace_premium'; color = 'positive'; textColor = 'white'
      break
    case 'ending':
      message = t('toast.ending', { title: t('endings.' + e.ending) })
      icon = 'auto_stories'; color = 'accent'; textColor = 'dark'
      break
  }
  // helpful shortcuts right inside the notification
  const go = (to) => [{ label: t(e.type === 'painting' ? 'toast.view' : 'toast.open'), color: textColor === 'white' ? 'white' : 'primary', noCaps: true, handler: () => router.push(to) }]
  let actions
  if (e.type === 'lesson') actions = go({ name: 'lesson', params: { id: e.lesson } })
  if (e.type === 'painting') actions = go({ name: 'gallery' })
  if (e.type === 'module') actions = go({ name: 'course' })
  if (e.type === 'perk' || e.type === 'level') actions = go({ name: 'progress' })
  if (message) {
    if ($q.dark.isActive && color === 'white') { color = 'dark'; textColor = 'orange-2' }
    show({ message, icon, color, textColor, actions, timeout: actions ? 4200 : ($q.screen.lt.sm ? 2000 : 2800), classes: $q.screen.lt.md ? 'vw-toast vw-toast-phone' : 'vw-toast', position: $q.screen.gt.sm ? 'top-right' : 'bottom', group: false })
  }
}

watch(() => game.events.length, (n) => {
  if (!n) return
  // let one game step finish, then show its events as a compact batch
  clearTimeout(flushTimer)
  flushTimer = setTimeout(flush, 60)
})
let flushTimer = null

function flush () {
  const list = game.events.splice(0)
  if (!list.length) return
  // merge all XP of a step into one line, and all bond changes into one
  const xp = {}
  let bond = 0
  const rest = []
  for (const e of list) {
    if (e.type === 'xp') xp[e.skill] = (xp[e.skill] || 0) + e.value
    else if (e.type === 'bond') bond += e.value
    else rest.push(e)
  }
  const merged = [...rest]
  if (bond) merged.push({ type: 'bond', value: bond })
  const xpKeys = Object.keys(xp)
  if (xpKeys.length) merged.push({ type: 'xpMerged', xp })
  // important first: endings, perks, levels, lessons, paintings…
  const order = ['ending', 'module', 'perk', 'level', 'lesson', 'painting', 'item', 'bond', 'coins', 'xpMerged', 'location']
  merged.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
  merged.slice(0, $q.screen.lt.sm ? 3 : 5).forEach((e, i) => setTimeout(() => e.type === 'xpMerged' ? toastXp(e.xp) : toast(e), i * 180))
}

// phones and tablets: one notification at a time, just above the bottom bar, so they never
// pile up over the text being read; computers keep the small stack in the top right corner
const queue = []
let showing = false
function show (opts) {
  if (!$q.screen.lt.md) { $q.notify(opts); return }
  queue.push(opts)
  if (!showing) next()
}
function next () {
  const o = queue.shift()
  if (!o) { showing = false; return }
  showing = true
  $q.notify({ ...o, timeout: o.actions ? 3400 : 1700, onDismiss: () => setTimeout(next, 120) })
}

function toastXp (xp) {
  const message = Object.entries(xp).map(([k, v]) => t('toast.xp', { n: v, skill: t('skills.' + k) })).join('  ·  ')
  show({ message, icon: 'trending_up', color: $q.dark.isActive ? 'dark' : 'white', textColor: $q.dark.isActive ? 'orange-2' : 'secondary', classes: $q.screen.lt.md ? 'vw-toast vw-toast-phone' : 'vw-toast', timeout: $q.screen.lt.sm ? 2000 : 2600, position: $q.screen.gt.sm ? 'top-right' : 'bottom', group: false })
}
// the opening screen with the brush (index.html): fades out once the first page is drawn
onMounted(() => {
  router.isReady().then(nextTick).then(() => {
    const el = document.getElementById('vw-loader')
    if (!el) return
    clearTimeout(window.__vwSlow)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.classList.add('out')
      setTimeout(() => el.remove(), 600)
    }))
  })
})
</script>
