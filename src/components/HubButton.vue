<template>
  <a class="hub-btn" :class="{ compact }" :href="href" rel="noopener" :aria-label="$t('nav.hub') + ' · ' + $t('nav.hubSub')" :title="$t('nav.hubSub')">
    <svg class="hub-back" viewBox="0 0 10 16" aria-hidden="true"><path d="M7.5 2.5 2.5 8l5 5.5" /></svg>
    <!-- the Game Book Hub logo: a path that splits over an open book -->
    <svg class="hub-logo" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="gbh-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#4f46e5" />
          <stop offset=".55" stop-color="#6d3bd8" />
          <stop offset="1" stop-color="#8b2fc9" />
        </linearGradient>
        <linearGradient id="gbh-book" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe7a3" />
          <stop offset="1" stop-color="#f0a83a" />
        </linearGradient>
        <radialGradient id="gbh-glow" cx=".5" cy=".72" r=".42">
          <stop offset="0" stop-color="#ffd27a" stop-opacity=".55" />
          <stop offset="1" stop-color="#ffd27a" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#gbh-bg)" />
      <rect width="40" height="40" rx="10" fill="url(#gbh-glow)" />
      <!-- the choice: one way up, splitting in two -->
      <g fill="none" stroke="#fdf3d8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 27V18M20 18 13 10.5M20 18l7-8" />
        <path d="M23.2 9.6 27.4 9.4 27.2 13.6" />
      </g>
      <circle cx="12.3" cy="9.8" r="2.3" fill="#5eead4" />
      <!-- the open book -->
      <path d="M6 25.5c4.5-1.4 9.3-1 14 1.6 4.7-2.6 9.5-3 14-1.6v6.3c-4.5-1.2-9.3-.8-14 1.8-4.7-2.6-9.5-3-14-1.8z" fill="url(#gbh-book)" />
      <path d="M20 27.1v6.5" stroke="#c9852a" stroke-width="1" />
    </svg>
    <span v-if="!compact" class="hub-name">Game Book</span>
    <span class="hub-badge">HUB</span>
  </a>
</template>

<script setup>
// The way back to Game Book Hub, in the hub's own colours and logo.
// Signed in through the hub: straight to the reader's library; otherwise the hub's front page.
import { gbh } from 'src/gbh.js'
import { HUB_URL } from 'src/config'

// compact (narrow phones): the logo and the HUB badge only
defineProps({ compact: { type: Boolean, default: false } })

// the hub may name its own address when the reader signed in (boot/gbh.js has run by now)
const fromHub = gbh.hubUrl?.('/')
const base = fromHub ? fromHub.replace(/\/+$/, '') : HUB_URL
const href = gbh.connected ? base + '/library' : base + '/'
</script>

<style scoped lang="scss">
.hub-btn {
  display: inline-flex; align-items: center; gap: 10px;
  height: 52px; padding: 0 12px 0 14px; border-radius: 999px;
  text-decoration: none; color: #fff;
  background: #100e24;
  border: 1px solid rgba(214, 168, 92, .6);
  box-shadow: 0 6px 20px rgba(0, 0, 0, .35);
  text-shadow: none;
  transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease;
  &:hover { transform: translateY(-1px); border-color: #e9bf6e; box-shadow: 0 8px 24px rgba(0, 0, 0, .4), 0 0 0 3px rgba(233, 191, 110, .12); }
  &:focus-visible { outline: 2px solid #ffd27a; outline-offset: 3px; }
}
.hub-back { width: 9px; height: 15px; flex: none; fill: none; stroke: #e0b062; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; transition: transform .2s ease; }
.hub-btn:hover .hub-back { transform: translateX(-2px); }
.hub-logo { width: 32px; height: 32px; flex: none; filter: drop-shadow(0 2px 4px rgba(0, 0, 0, .35)); }
.hub-name { font-family: Montserrat, system-ui, sans-serif; font-weight: 700; font-size: 1rem; letter-spacing: -.005em; white-space: nowrap; }
.hub-badge {
  font-family: Montserrat, system-ui, sans-serif; font-weight: 800; font-size: .68rem; letter-spacing: .18em;
  padding: 4px 6px 4px 8px; border-radius: 7px; color: #1a1206;
  background: linear-gradient(180deg, #ffe39a, #e8b04f);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .45);
}
.compact { height: 44px; gap: 8px; padding: 0 9px 0 11px; }
.compact .hub-logo { width: 28px; height: 28px; }
</style>
