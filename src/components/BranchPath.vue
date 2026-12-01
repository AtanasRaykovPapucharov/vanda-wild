<!-- Декоративно "разклоняване на историята" – линиите се изрисуват, когато се появят на екрана -->
<template>
  <svg v-reveal class="branch" viewBox="0 0 1000 220" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <linearGradient id="branch-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0">
        <stop offset="0" style="stop-color: var(--indigo)" />
        <stop offset="0.5" style="stop-color: var(--gold)" />
        <stop offset="1" style="stop-color: var(--mint)" />
      </linearGradient>
    </defs>
    <path class="branch__main" d="M10 110 C 140 110, 200 110, 330 110 S 520 110, 660 110 S 860 110, 990 110" />
    <path class="branch__alt b1" d="M330 110 C 400 110, 420 40, 495 40 S 590 110, 660 110" />
    <path class="branch__alt b2" d="M330 110 C 400 110, 420 180, 495 180 S 590 110, 660 110" />
    <path class="branch__alt b3" d="M660 110 C 760 110, 850 60, 990 60" />
    <path class="branch__alt b4" d="M660 110 C 760 110, 850 160, 990 160" />
    <g class="branch__nodes">
      <circle cx="10" cy="110" r="7" />
      <circle cx="330" cy="110" r="9" />
      <circle cx="660" cy="110" r="9" />
      <circle cx="990" cy="110" r="7" />
      <circle cx="990" cy="60" r="5" />
      <circle cx="990" cy="160" r="5" />
    </g>
  </svg>
</template>

<style lang="scss" scoped>
.branch {
  width: 100%;
  height: auto;
  overflow: visible;

  // svg не се движи – само рисува линиите
  &.reveal {
    transform: none;
  }

  path {
    fill: none;
    stroke-linecap: round;
    stroke-dasharray: 1200;
    stroke-dashoffset: 1200;
    transition: stroke-dashoffset 2.2s var(--ease-out);
  }

  &__main {
    stroke: url(#branch-g);
    stroke-width: 3;
  }

  &__alt {
    stroke: var(--line-strong);
    stroke-width: 2;
    stroke-dasharray: 6 8 !important;
  }

  &.is-visible path {
    stroke-dashoffset: 0;
  }

  &.is-visible .branch__alt {
    animation: dash 30s linear infinite;
  }

  &__nodes circle {
    fill: var(--bg);
    stroke: var(--gold);
    stroke-width: 3;
    vector-effect: non-scaling-stroke;
  }
}

@keyframes dash {
  to {
    stroke-dashoffset: -400;
  }
}
</style>
