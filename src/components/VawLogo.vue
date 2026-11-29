<template>
  <!--
    VAW monogram
    · a red ensō (the one-breath brush circle from Vanda's ink lesson)
    · a black disk, like a drop of ink
    · V A W in high-contrast serif strokes, the A's crossbar is a red brush stroke
  -->
  <svg :width="size" :height="size" viewBox="0 0 96 96" class="vaw" role="img" aria-label="VAW · Vanda Wild">
    <defs>
      <radialGradient :id="id('disk')" cx=".42" cy=".36" r=".75">
        <stop offset="0" stop-color="#2e1f1c" />
        <stop offset=".7" stop-color="#140d0c" />
        <stop offset="1" stop-color="#0a0606" />
      </radialGradient>
      <linearGradient :id="id('fire')" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" style="stop-color: var(--red-deep, #9c3a20)" />
        <stop offset=".55" style="stop-color: var(--red, #cf5230)" />
        <stop offset="1" style="stop-color: var(--orange, #e8873a)" />
      </linearGradient>
    </defs>

    <circle cx="48" cy="48" r="46.5" :fill="url('disk')" />

    <!-- glass sheen on the ink drop -->
    <ellipse cx="40" cy="26" rx="26" ry="13" fill="#ffffff" opacity=".07" />
    <!-- closed ensō: one thick stroke + two dry-brush whispers -->
    <g fill="none" stroke-linecap="round" transform="rotate(-62 48 48)">
      <circle cx="48" cy="48" r="38.5" :stroke="url('fire')" stroke-width="5.6" />
      <circle cx="48" cy="48" r="35.6" :stroke="url('fire')" stroke-width="1.3" stroke-dasharray="150 74" stroke-dashoffset="-18" opacity=".55" />
      <circle cx="48" cy="48" r="41.4" :stroke="url('fire')" stroke-width="1" stroke-dasharray="96 164" stroke-dashoffset="-40" opacity=".45" />
    </g>

    <!-- letters -->
    <g transform="translate(48 48) scale(.8) translate(-50.4 -45)" fill="none" stroke="#fff4ec" stroke-linecap="butt" stroke-linejoin="miter">
      <!-- V -->
      <path d="M17 32 L27.4 64" stroke-width="5.6" />
      <path d="M26.6 64 L37 32" stroke-width="2.1" />
      <path d="M12.6 32 H21.8 M32.6 32 H41.4" stroke-width="1.9" />
      <!-- A -->
      <path d="M38 64 L48.2 26" stroke-width="2.1" />
      <path d="M47.6 26 L58.4 64" stroke-width="5.6" />
      <path d="M34.6 64 H41.6 M54 64 H62.6" stroke-width="1.9" />
      <!-- W -->
      <path d="M58.6 32 L65.6 64" stroke-width="5.6" />
      <path d="M64.9 64 L71.2 40" stroke-width="2.1" />
      <path d="M70.6 40 L77.6 64" stroke-width="5.6" />
      <path d="M76.9 64 L84.2 32" stroke-width="2.1" />
      <path d="M54.6 32 H62.6 M80.4 32 H88.2" stroke-width="1.9" />
    </g>
    <!-- the A's crossbar: a red brush stroke -->
    <path d="M40.4 52.8 Q 46.2 50.6 52.4 52" :stroke="url('fire')" stroke-width="2.6" stroke-linecap="round" fill="none" />
  </svg>
</template>

<script setup>
defineProps({ size: { type: Number, default: 40 } })
const uid = 'vaw' + Math.random().toString(36).slice(2, 7)
const id = (k) => `${uid}-${k}`
const url = (k) => `url(#${uid}-${k})`
</script>

<style scoped>
.vaw { display: block; flex: none; filter: drop-shadow(0 2px 5px rgba(120, 20, 10, .28)); }
</style>
