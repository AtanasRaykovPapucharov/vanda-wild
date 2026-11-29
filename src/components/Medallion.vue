<template>
  <div class="medallion" :class="'m-' + who" :style="{ width: size + 'px', height: size + 'px', fontSize: size * 0.46 + 'px' }" :title="$t('pov.' + who)">
    <svg viewBox="0 0 100 100" class="ring" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="3 4" opacity=".6" />
    </svg>
    <span class="letter">{{ $t('pov.' + who).charAt(0) }}</span>
  </div>
</template>

<script setup>
defineProps({ who: { type: String, default: 'j' }, size: { type: Number, default: 44 } })
</script>

<style scoped lang="scss">
.medallion {
  position: relative;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  box-shadow: 0 2px 6px rgba(0, 0, 0, .18), inset 0 0 0 2px rgba(255, 255, 255, .25);
}
.m-j { background: radial-gradient(circle at 35% 30%, hsl(var(--nh), 35%, 52%), hsl(var(--nh), 40%, 16%) 75%); color: #fff; }
.m-v { background: radial-gradient(circle at 35% 30%, #f08a4b, #a83c22 75%); color: #fff; }
.ring { position: absolute; inset: 0; width: 100%; height: 100%; }
.letter { font-family: var(--serif-display); font-weight: 700; line-height: 1; transform: translateY(-2%); }
</style>
