<template>
  <q-dialog :model-value="modelValue" persistent transition-show="scale" transition-hide="fade" @update:model-value="v => $emit('update:modelValue', v)">
    <q-card class="dice-card paper-card" :class="povClass">
      <q-card-section class="text-center q-pb-none">
        <div class="display dice-title">{{ $t('dice.title') }}</div>
        <div class="text-ink-soft q-mt-xs">{{ checkLabel }}</div>
        <div v-if="!rolled" class="chance-line q-mt-sm">
          {{ $t('dice.chance') }}: <b>{{ chance }}%</b>
          <q-linear-progress :value="chance / 100" rounded size="8px" :color="chance >= 70 ? 'positive' : chance >= 40 ? 'accent' : 'primary'" track-color="deep-purple-1" class="q-mt-xs" />
        </div>
      </q-card-section>

      <q-card-section>
        <div class="row justify-center q-gutter-lg q-my-md dice-row">
          <div v-for="(d, i) in faces" :key="i" class="die" :class="{ rolling, ['die-' + i]: true }">
            <span v-for="p in PIPS[d]" :key="p" class="pip" :class="'p' + p" />
          </div>
        </div>

        <div class="sum row justify-center items-end q-gutter-md">
          <div class="stat"><div class="lbl">🎲</div><div class="val">{{ rolled ? faces[0] + faces[1] : '-' }}</div></div>
          <div class="op">+</div>
          <div class="stat"><div class="lbl">{{ $t('dice.bonus') }}</div><div class="val">{{ bonus.total }}</div></div>
          <div class="op">=</div>
          <div class="stat total" :class="{ ok: rolled && success, ko: rolled && !success }"><div class="lbl">{{ $t('dice.total') }}</div><div class="val">{{ rolled ? total : '-' }}</div></div>
          <div class="op">vs</div>
          <div class="stat"><div class="lbl">{{ $t('dice.target') }}</div><div class="val">{{ choice?.dice?.target }}</div></div>
        </div>

        <div class="bonus-parts text-center q-mt-sm">
          <q-chip v-for="(p, i) in bonus.parts" :key="i" dense outline color="deep-purple-4" size="sm">
            +{{ p.value }} · {{ p.key === 'perk' ? $t(`perks.${p.perk}.name`) : $t('dice.' + p.key) }}
          </q-chip>
        </div>

        <transition name="fade-slide">
          <div v-if="rolled && !rolling" class="verdict text-center q-mt-md">
            <div class="display" :class="success ? 'text-positive' : 'text-negative'">
              {{ success ? $t('dice.success') : $t('dice.fail') }}
            </div>
            <div v-if="!success" class="text-caption text-ink-soft q-mt-xs">{{ $t('dice.failNote') }}</div>
          </div>
        </transition>
      </q-card-section>

      <q-card-actions align="center" class="q-pb-lg q-gutter-sm">
        <q-btn v-if="!rolled" class="btn-paint" color="primary" unelevated size="lg" icon="casino" :label="$t('dice.roll')" :loading="rolling" @click="roll" />
        <template v-else-if="!rolling">
          <q-btn v-if="!success && game.s.coins > 0" class="btn-paint" outline color="orange-9" icon="toll" :label="$t('dice.reroll')" @click="reroll" />
          <q-btn class="btn-paint" color="primary" unelevated icon-right="arrow_forward" :label="$t('dice.accept')" @click="accept" />
        </template>
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from 'stores/game'

const props = defineProps({ modelValue: Boolean, choice: Object, pov: String })
const emit = defineEmits(['update:modelValue', 'resolved'])
const { t } = useI18n()
const game = useGameStore()

const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }
const faces = ref([6, 6])
const rolling = ref(false)
const rolled = ref(false)

const bonus = computed(() => props.choice?.dice ? game.diceBonus(props.choice.dice) : { total: 0, parts: [] })
const total = computed(() => faces.value[0] + faces.value[1] + bonus.value.total)
const chance = computed(() => props.choice?.dice ? game.chanceFor(props.choice.dice) : 0)
const success = computed(() => total.value >= (props.choice?.dice?.target || 99))
const povClass = computed(() => 'pov-' + (props.choice?.dice?.who === 'vanda' ? 'v' : (props.pov || 'j')))
const checkLabel = computed(() => {
  const d = props.choice?.dice
  if (!d) return ''
  return d.who === 'vanda'
    ? t('story.checkVanda', { target: d.target })
    : t('story.check', { skill: t('skills.' + d.skill), target: d.target })
})

watch(() => props.modelValue, (v) => {
  if (v) { rolled.value = false; rolling.value = false; faces.value = [6, 6] }
})

function roll () {
  rolling.value = true
  rolled.value = true
  const final = game.roll2d6()
  let n = 0
  const iv = setInterval(() => {
    faces.value = game.roll2d6()
    if (++n > 12) {
      clearInterval(iv)
      faces.value = final
      rolling.value = false
    }
  }, 75)
}

function reroll () {
  if (game.spendCoin()) roll()
}

function accept () {
  const ok = success.value
  emit('update:modelValue', false)
  emit('resolved', ok)
}
</script>

<style scoped lang="scss">
.dice-card { width: 440px; max-width: 94vw; border-top: 6px solid var(--accent); }
.dice-title { font-size: 2rem; color: var(--accent); }
.chance-line { max-width: 240px; margin-left: auto; margin-right: auto; font-size: .9rem; }
.dice-row { min-height: 90px; }
.die {
  width: 74px; height: 74px; border-radius: 14px;
  background: linear-gradient(145deg, #fffaf0, #eadbc0);
  box-shadow: 0 6px 14px rgba(40, 20, 18, .25), inset 0 -3px 0 rgba(0, 0, 0, .08), inset 0 0 0 2px var(--accent);
  display: grid; grid-template: repeat(3, 1fr) / repeat(3, 1fr);
  padding: 10px; position: relative;
  transition: transform .2s;
  &.rolling.die-0 { animation: tumble .3s linear infinite; }
  &.rolling.die-1 { animation: tumble .26s linear infinite reverse; }
}
.pip {
  width: 13px; height: 13px; border-radius: 50%; place-self: center;
  background: radial-gradient(circle at 35% 35%, var(--red-hi), var(--accent) 70%);
}
.p1 { grid-area: 1 / 1; }
.p2 { grid-area: 1 / 2; }
.p3 { grid-area: 1 / 3; }
.p4 { grid-area: 2 / 1; }
.p5 { grid-area: 2 / 2; }
.p6 { grid-area: 2 / 3; }
.p7 { grid-area: 3 / 1; }
.p8 { grid-area: 3 / 2; }
.p9 { grid-area: 3 / 3; }
@keyframes tumble {
  0% { transform: rotate(0) translateY(0); }
  25% { transform: rotate(12deg) translateY(-8px); }
  50% { transform: rotate(-8deg) translateY(2px); }
  75% { transform: rotate(6deg) translateY(-5px); }
  100% { transform: rotate(0) translateY(0); }
}
.sum { font-family: var(--serif-display); }
.stat { text-align: center; min-width: 48px; }
.stat .lbl { font-size: .75rem; color: var(--text-soft); font-family: var(--serif-body); }
.stat .val { font-size: 1.9rem; font-weight: 700; line-height: 1.1; }
.stat.total .val { font-size: 2.3rem; }
.stat.ok .val { color: #2e9e6a; }
.stat.ko .val { color: #c62828; }
.op { font-size: 1.3rem; color: var(--text-soft); padding-bottom: 6px; }
.verdict .display { font-size: 2rem; }
</style>
