<template>
  <div class="skill-bar" :class="{ compact }">
    <div class="row items-center no-wrap">
      <q-icon :name="SKILL_ICONS[skill]" size="18px" class="q-mr-sm icon" />
      <div class="name col">{{ $t('skills.' + skill) }}</div>
      <div class="pips row no-wrap">
        <span v-for="i in MAX_LEVEL" :key="i" class="pip" :class="{ on: i <= level }" />
      </div>
    </div>
    <q-linear-progress :value="frac" rounded size="6px" color="primary" track-color="deep-purple-2" class="q-mt-xs" />
    <div v-if="!compact" class="row justify-between meta">
      <span>{{ $t('hud.level', { n: level }) }}</span>
      <span>{{ level >= MAX_LEVEL ? $t('hud.max') : $t('hud.xp', { xp, next }) }}</span>
    </div>
    <q-tooltip v-if="compact">{{ $t('skillsHint.' + skill) }} · {{ xp }} / {{ next }}</q-tooltip>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore, levelOf } from 'stores/game'
import { SKILL_ICONS, XP_LEVELS, MAX_LEVEL } from 'src/content/structure'

const props = defineProps({ skill: String, compact: Boolean })
const game = useGameStore()
const xp = computed(() => game.s.xp[props.skill] || 0)
const level = computed(() => levelOf(xp.value))
const prev = computed(() => level.value === 0 ? 0 : XP_LEVELS[level.value - 1])
const next = computed(() => XP_LEVELS[Math.min(level.value, MAX_LEVEL - 1)])
const frac = computed(() => level.value >= MAX_LEVEL ? 1 : (xp.value - prev.value) / (next.value - prev.value))
</script>

<style scoped lang="scss">
.skill-bar { margin-bottom: 12px; }
.skill-bar.compact { margin-bottom: 9px; }
.icon { color: var(--accent-text); }
.name { font-family: var(--serif-display); font-weight: 700; font-size: 1.08rem; color: var(--text); }
.pips { gap: 3px; }
.pip {
  width: 10px; height: 10px; border-radius: 50%;
  border: 1.5px solid var(--red-deep);
  background: transparent;
  &.on { background: radial-gradient(circle at 35% 35%, #f06a4a, var(--red) 70%); border-color: var(--red); }
}
.meta { font-size: .72rem; color: var(--text-soft); margin-top: 2px; }
</style>
